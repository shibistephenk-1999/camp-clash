"""Camp Clash server: serves the game files and relays private-room traffic.

Players normally connect peer-to-peer (WebRTC). When a friend's network blocks that
(mobile data, strict routers, school/office Wi-Fi), the game falls back to this relay:
the host and every guest open a WebSocket to /relay and the server forwards messages
between them. Run locally with:  python server.py   (then open http://localhost:8080)
"""
import json
import os
import secrets
from pathlib import Path

from aiohttp import WSMsgType, web

ROOT = Path(__file__).resolve().parent
ALLOWED = {".html", ".js", ".css", ".png", ".jpg", ".svg", ".ico", ".json", ".webp"}
MAX_MSG = 64 * 1024
MAX_GUESTS = 12

rooms = {}  # code -> {"host": ws, "guests": {gid: ws}}


async def send(ws, obj):
    if ws is not None and not ws.closed:
        try:
            await ws.send_str(json.dumps(obj, separators=(",", ":")))
        except (ConnectionResetError, RuntimeError):
            pass


async def relay(request):
    ws = web.WebSocketResponse(heartbeat=20, max_msg_size=MAX_MSG)
    await ws.prepare(request)
    role = code = gid = None
    try:
        async for msg in ws:
            if msg.type != WSMsgType.TEXT:
                continue
            try:
                d = json.loads(msg.data)
            except ValueError:
                continue
            if not isinstance(d, dict):
                continue
            op = d.get("op")
            if role is None and op == "host":
                c = str(d.get("code", ""))[:8].upper()
                if not c.isalnum() or len(c) < 4:
                    await send(ws, {"op": "err", "e": "badcode"})
                    continue
                old = rooms.get(c)
                if old and not old["host"].closed:
                    await send(ws, {"op": "err", "e": "taken"})
                    continue
                role, code = "host", c
                rooms[c] = {"host": ws, "guests": {}}
                await send(ws, {"op": "hosted", "code": c})
            elif role is None and op == "join":
                c = str(d.get("code", ""))[:8].upper()
                room = rooms.get(c)
                if not room or room["host"].closed:
                    await send(ws, {"op": "err", "e": "notfound"})
                    continue
                if len(room["guests"]) >= MAX_GUESTS:
                    await send(ws, {"op": "err", "e": "full"})
                    continue
                role, code, gid = "guest", c, "r" + secrets.token_hex(4)
                room["guests"][gid] = ws
                await send(room["host"], {"op": "conn", "id": gid})
                await send(ws, {"op": "joined", "id": gid})
            elif role == "host" and op == "to":
                room = rooms.get(code)
                if room:
                    await send(room["guests"].get(str(d.get("id"))), {"op": "m", "m": d.get("m")})
            elif role == "host" and op == "kick":
                room = rooms.get(code)
                g = room and room["guests"].get(str(d.get("id")))
                if g is not None:
                    await g.close()
            elif role == "guest" and op == "m":
                room = rooms.get(code)
                if room:
                    await send(room["host"], {"op": "from", "id": gid, "m": d.get("m")})
            elif op == "ping":
                await send(ws, {"op": "pong"})
    finally:
        room = rooms.get(code) if code else None
        if room:
            if role == "host" and room["host"] is ws:
                del rooms[code]
                for g in list(room["guests"].values()):
                    await send(g, {"op": "hostgone"})
                    await g.close()
            elif role == "guest":
                room["guests"].pop(gid, None)
                await send(room["host"], {"op": "close", "id": gid})
    return ws


async def health(request):
    return web.json_response({"ok": True, "rooms": len(rooms)},
                             headers={"Access-Control-Allow-Origin": "*"})


async def static(request):
    rel = request.match_info.get("path") or "index.html"
    p = (ROOT / rel).resolve()
    if ROOT not in p.parents and p != ROOT:
        raise web.HTTPNotFound()
    if p.is_dir():
        p = p / "index.html"
    if p.suffix.lower() not in ALLOWED or not p.is_file() or any(part.startswith(".") for part in p.relative_to(ROOT).parts):
        raise web.HTTPNotFound()
    return web.FileResponse(p, headers={"Cache-Control": "no-cache"})


def make_app():
    app = web.Application()
    app.router.add_get("/relay", relay)
    app.router.add_get("/health", health)
    app.router.add_get("/", static)
    app.router.add_get("/{path:.*}", static)
    return app


if __name__ == "__main__":
    web.run_app(make_app(), host="0.0.0.0", port=int(os.environ.get("PORT", "8080")))
