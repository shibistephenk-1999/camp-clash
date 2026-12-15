/* Camp Clash map - "Rustbelt Junkyard": a scrapyard under an overcast dusk sky, sodium floodlights coming on.
   Deterministic layout: rand() only. Math.random is used only inside canvas texture drawing.
   Callouts (x east, z south). Two crushed-car walls (x=-10.5 / x=9.5) split the yard into three lanes:
     Office (-18,-23)       portacabin, walk-through E-W (doors both ends), windows facing the west lane
     Perch (1.5,-24)        container + stacked 10ft box; climb the crates at (4.2,-24.6); roof at 2.6 m
     Tyre Hill (-8.5,-19.5) tyre heap splitting the north street
     Orange Box (17,-20.5)  walk-through container E-W, generator behind it (22.5,-22.6)
     West lane: Blue Box (-18,-3) walk-through N-S, Hump (-17,8.5) climbable 2-stack, tyre piles
     Yard: Crane (4.5,-10) with swinging magnet + car, Hulk (-4.5,-6.5), barriers, Crusher (0,12)
     East lane: Twin Stack (24.2,-3), Green Box (14.5,4.5) walk-through N-S, Ramp stack (19,-11)
     South street: Red Box (-0.5,22) walk-through E-W, Tyre Mountain (-15,21), Scrap Heap (22,22.5)
     Car arches span the gaps in both car walls.
*/
(window.MAPS=window.MAPS||{}).junk={name:'Junkyard',desc:'Tight lanes between crushed-car stacks',build:function(K){
const {THREE,scene,mats,M,tex,speck,put,addCol,F,rand,onFrame}=K;
const PI=Math.PI,R=(a,b)=>a+rand()*(b-a),rr=(a,b)=>a+Math.random()*(b-a),DS=THREE.DoubleSide;
const rgba=(r,g,b,a)=>`rgba(${r|0},${g|0},${b|0},${a})`;
function blob(g,s,x,y,rx,ry,a){for(const ox of [-s,0,s])for(const oy of [-s,0,s]){g.beginPath();g.ellipse(x+ox,y+oy,rx,ry,a||0,0,7);g.fill()}}
function streaks(g,x0,x1,y0,n,col,maxL){for(let i=0;i<n;i++){const x=rr(x0,x1),l=rr(maxL*.2,maxL),gr=g.createLinearGradient(0,y0,0,y0+l);gr.addColorStop(0,col+'.55)');gr.addColorStop(1,col+'0)');g.fillStyle=gr;g.fillRect(x,y0,rr(2,6),l)}}

/* ============================ TEXTURES ============================ */
const groundT=tex(512,(g,s)=>{g.fillStyle='#55504a';g.fillRect(0,0,s,s);
 for(let i=0;i<80;i++){g.fillStyle=rgba(rr(25,75),rr(22,62),rr(18,52),rr(.1,.28));blob(g,s,rr(0,s),rr(0,s),rr(12,60),rr(8,40),rr(0,3))}
 speck(g,s,16000,['#38342e','#6b6458','#7e7565','#47413a','#8b7e68','#2a2724','#6e5139'],1,4);speck(g,s,1400,['#a59d8c','#1a1816','#7c4b2a'],2,5)},34,34);
const stainT=tex(128,(g,s)=>{for(let i=0;i<16;i++){const r=rr(10,30),x=s/2+rr(-28,28),y=s/2+rr(-28,28),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.6,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}});
const trackT=tex(128,(g,s)=>{for(const x0 of [6,88])for(let y=0;y<s;y+=6){g.fillStyle=rgba(22,19,16,rr(.3,.55));g.fillRect(x0+rr(-1,1),y,34,4)}});
const rustT=tex(256,(g,s)=>{g.fillStyle='#6a3e25';g.fillRect(0,0,s,s);
 for(let i=0;i<90;i++){g.fillStyle=['#8c4a22','#4a2c1c','#a1602c','#3b2b22','#5c4a3a'][i%5];g.globalAlpha=rr(.2,.55);blob(g,s,rr(0,s),rr(0,s),rr(4,30),rr(3,20),rr(0,3))}g.globalAlpha=1;
 streaks(g,0,s,0,40,'rgba(50,25,12,',60);speck(g,s,3000,['#2d1d14','#b5703a','#7a4428','#523629'],1,3)});
const yelT=tex(256,(g,s)=>{g.fillStyle='#bf8f2c';g.fillRect(0,0,s,s);speck(g,s,2500,['#a87a22','#d4a43c','#b38628'],1,4);
 for(let i=0;i<40;i++){g.fillStyle=i%3?'#5a3a22':'#4a4642';g.globalAlpha=rr(.4,.8);blob(g,s,rr(0,s),rr(0,s),rr(2,12),rr(1,6),rr(0,3))}g.globalAlpha=1;
 g.strokeStyle='rgba(60,45,30,.35)';for(let i=0;i<30;i++){g.lineWidth=rr(.5,1.5);const x=rr(0,s),y=rr(0,s);g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-30,30),y+rr(-8,8));g.stroke()}
 streaks(g,0,s,0,20,'rgba(90,50,25,',70)});
const hazT=tex(128,(g,s)=>{g.fillStyle='#d1a22e';g.fillRect(0,0,s,s);g.fillStyle='#1c1a18';for(let k=-3;k<3;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64+32,0);g.lineTo(k*64+32+s,s);g.lineTo(k*64+s,s);g.closePath();g.fill()}speck(g,s,700,['#6a4a2a','#3a342c','#e0b850'],1,4)});
const concT=tex(256,(g,s)=>{g.fillStyle='#86827a';g.fillRect(0,0,s,s);for(let i=0;i<50;i++){g.fillStyle=rgba(rr(60,140),rr(58,132),rr(52,120),rr(.08,.2));blob(g,s,rr(0,s),rr(0,s),rr(10,50),rr(8,30))}
 speck(g,s,4000,['#5f5b55','#a19c92','#6f6a63'],1,3);g.strokeStyle='rgba(40,38,34,.5)';g.lineWidth=1;for(let i=0;i<6;i++){let x=rr(0,s),y=rr(0,s);g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=rr(-14,14);y+=rr(4,14);g.lineTo(x,y)}g.stroke()}});
const panelT=tex(256,(g,s)=>{g.fillStyle='#b4b09c';g.fillRect(0,0,s,s);for(let x=0;x<s;x+=32){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,0,4,s);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+4,0,2,s)}
 streaks(g,0,s,0,24,'rgba(120,64,30,',140);const gr=g.createLinearGradient(0,s*.7,0,s);gr.addColorStop(0,'rgba(60,50,35,0)');gr.addColorStop(1,'rgba(60,50,35,.6)');g.fillStyle=gr;g.fillRect(0,0,s,s);speck(g,s,1500,['#8c8774','#d0cbb5','#6b5a48'],1,3)});
const tyreT=tex(64,(g,s)=>{g.fillStyle='#1f1e1d';g.fillRect(0,0,s,s);for(let x=0;x<s;x+=8){g.fillStyle='#111';g.fillRect(x,0,3,s)}g.fillStyle='rgba(120,110,95,.16)';g.fillRect(0,0,s,10);g.fillRect(0,s-10,s,10);speck(g,s,200,['#3a3632','#0c0c0c'],1,2)},10,1);
const drumT=tex(128,(g,s)=>{g.fillStyle='#d8d6d0';g.fillRect(0,0,s,s);[s*.33,s*.66].forEach(y=>{g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y-3,s,3);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(0,y,s,2)});
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,s,5);g.fillRect(0,s-5,s,5);streaks(g,0,s,0,14,'rgba(110,55,20,',60);
 g.fillStyle='rgba(240,235,220,.8)';g.fillRect(40,46,48,24);g.fillStyle='rgba(30,30,30,.7)';g.fillRect(46,51,36,4);g.fillRect(46,59,26,3);speck(g,s,600,['#6a4a2a','#3a342c','#ffffff'],1,3)});
const fenceT=tex(64,(g,s)=>{g.strokeStyle='#a5a8a0';g.lineWidth=2.5;for(const o of [-s,-s/2,0,s/2,s]){g.beginPath();g.moveTo(o,0);g.lineTo(o+s,s);g.stroke();g.beginPath();g.moveTo(o+s,0);g.lineTo(o,s);g.stroke()}});
fenceT.repeat.set(146,7.7);
const weedT=tex(128,(g,s)=>{for(let i=0;i<30;i++){const x=s/2+rr(-30,30),h=rr(.35,.95)*s,b=rr(-26,26);g.strokeStyle=`hsl(${rr(35,70)|0},${rr(15,35)|0}%,${rr(28,48)|0}%)`;g.lineWidth=rr(1.5,3.5);g.beginPath();g.moveTo(x,s);g.quadraticCurveTo(x+b*.3,s-h*.6,x+b,s-h);g.stroke()}});
const glowT=tex(64,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.22,'rgba(255,200,120,.55)');gr.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
const beamT=tex(64,(g,s)=>{const gr=g.createLinearGradient(0,0,0,s);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
function signT(l1,l2,bg,fg,asp){return tex(512,(g,s)=>{g.fillStyle=bg;g.fillRect(0,0,s,s);speck(g,s,3000,['#2a2420','#7a4a2a','#d8d0c0'],1,4);streaks(g,0,s,0,16,'rgba(110,55,25,',200);
 g.save();g.translate(s/2,s/2);g.scale(1,asp);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const h=s/asp;
 g.font=`bold ${Math.round(h*(l2?.42:.6))}px Impact,Oswald,sans-serif`;g.fillText(l1,0,l2?-h*.15:0,s*.9);
 if(l2){g.font=`bold ${Math.round(h*.2)}px Oswald,sans-serif`;g.fillText(l2,0,h*.28,s*.9)}g.restore();g.strokeStyle=fg;g.lineWidth=12;g.strokeRect(14,14,s-28,s-28)})}
// crushed-car atlas: 8 paint rows x [side | end | roof]
const CARC=['#8e3b30','#2f5878','#5d7a48','#c09a3c','#cfc9b6','#3b3e44','#6e4a84','#b65e2c'];
const carT=tex(512,(g,s)=>{CARC.forEach((c,r)=>{const y=r*64;g.save();g.beginPath();g.rect(0,y,s,64);g.clip();g.fillStyle=c;g.fillRect(0,y,s,64);
 const gr=g.createLinearGradient(0,y,0,y+64);gr.addColorStop(0,'rgba(255,248,230,.2)');gr.addColorStop(1,'rgba(0,0,0,.32)');g.fillStyle=gr;g.fillRect(0,y,s,64);
 g.fillStyle='#1b2329';g.beginPath();g.moveTo(48,y+30);g.lineTo(80,y+11);g.lineTo(204,y+11);g.lineTo(240,y+30);g.closePath();g.fill();
 g.strokeStyle='rgba(190,210,220,.3)';g.lineWidth=1;for(let i=0;i<12;i++){const x=rr(64,224);g.beginPath();g.moveTo(x,y+12);g.lineTo(x+rr(-16,16),y+29);g.stroke()}
 g.fillStyle=c;g.fillRect(138,y+10,8,21);g.fillStyle='rgba(225,225,215,.45)';g.fillRect(16,y+35,256,2);
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;[92,142,196].forEach(x=>{g.beginPath();g.moveTo(x,y+30);g.lineTo(x+rr(-3,3),y+58);g.stroke()});
 [58,226].forEach(x=>{g.fillStyle='#111';g.beginPath();g.ellipse(x,y+64,28,20,0,PI,0);g.fill();g.fillStyle='#2a2a2a';g.beginPath();g.ellipse(x,y+64,21,12,0,PI,0);g.fill();g.fillStyle='#77746e';g.beginPath();g.ellipse(x,y+64,9,6,0,PI,0);g.fill()});
 g.fillStyle='#15181a';g.fillRect(316,y+26,60,14);g.fillStyle='rgba(235,228,200,.8)';g.fillRect(290,y+23,22,12);g.fillRect(380,y+23,22,12);g.fillStyle='#262626';g.fillRect(282,y+45,128,9);
 g.fillStyle='rgba(0,0,0,.2)';g.fillRect(410,y,102,64);
 for(let i=0;i<28;i++){const x=rr(0,s),yy=y+rr(4,60),l=rr(10,40),a=rr(-1,1);g.strokeStyle=i%2?'rgba(255,255,255,.18)':'rgba(0,0,0,.35)';g.lineWidth=rr(1,2.5);g.beginPath();g.moveTo(x,yy);g.lineTo(x+Math.cos(a)*l,yy+Math.sin(a)*l*.5);g.stroke()}
 for(let i=0;i<18;i++){g.fillStyle=rgba(rr(90,130),rr(45,65),rr(20,35),rr(.35,.7));g.beginPath();g.ellipse(rr(0,s),y+rr(i<10?40:0,64),rr(3,16),rr(2,8),rr(0,3),0,7);g.fill()}
 speck(g,s,1500,['#1a1714','#7c4a2a','#d8d2c4'],1,2);g.restore()})});
// container atlas: 4 liveries x [long side | door end]
const CON=[['#86372a','KORVAX LINES','KVXU 418207 3'],['#2b5574','MERIDIAN','MRDU 220931 6'],['#3c6847','HALDEN & SONS','HLDU 771045 2'],['#bb6528','TRANSPAC','TPCU 503388 1']];
const conT=tex(1024,(g,s)=>{CON.forEach(([c,nm,code],r)=>{const y=r*256;g.save();g.beginPath();g.rect(0,y,s,256);g.clip();g.fillStyle=c;g.fillRect(0,y,s,256);
 for(let x=0;x<s;x+=24){const gr=g.createLinearGradient(x,0,x+24,0);gr.addColorStop(0,'rgba(0,0,0,.3)');gr.addColorStop(.35,'rgba(255,255,255,.12)');gr.addColorStop(.65,'rgba(255,255,255,.03)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(x,y,24,256)}
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,y,s,12);g.fillRect(0,y+244,s,12);g.fillRect(0,y,14,256);g.fillRect(754,y,14,256);g.fillRect(768,y,12,256);g.fillRect(1012,y,12,256);
 g.fillStyle='rgba(236,230,214,.85)';g.textAlign='center';g.textBaseline='middle';g.font='bold 70px Impact,Oswald,sans-serif';g.fillText(nm,384,y+104,640);
 g.font='bold 22px monospace';g.textAlign='right';g.fillText(code,736,y+36);g.textAlign='left';g.fillText('MAX GR 30480 KG',34,y+206);g.fillText('TARE   2230 KG',34,y+228);
 g.fillStyle='rgba(0,0,0,.5)';g.fillRect(894,y,4,256);
 [806,852,940,986].forEach(x=>{g.fillStyle='#9a9a94';g.fillRect(x-3,y+14,6,230);g.fillStyle='#55554f';g.fillRect(x-7,y+120,14,22);g.fillRect(x-6,y+30,12,8);g.fillRect(x-6,y+222,12,8)});
 g.fillStyle='rgba(236,230,214,.8)';g.font='bold 16px monospace';g.textAlign='center';g.fillText(code,963,y+190,110);
 streaks(g,0,s,y+12,50,'rgba(110,55,25,',150);
 for(let i=0;i<30;i++){g.fillStyle=rgba(rr(80,120),rr(40,60),20,rr(.2,.5));g.beginPath();g.ellipse(rr(0,s),y+rr(200,256),rr(8,40),rr(4,14),0,0,7);g.fill()}
 speck(g,s,5000,['#1a1714','#7c4a2a','#d8d2c4'],1,3);g.restore()})});

/* ============================ MATERIALS ============================ */
const mGround=M({map:groundT,roughness:1}),mCar=M({map:carT,roughness:.6,metalness:.35}),mCon=M({map:conT,roughness:.72,metalness:.3});
const mRust=M({map:rustT,roughness:.88,metalness:.3}),mYel=M({map:yelT,roughness:.6,metalness:.3}),mHaz=M({map:hazT,roughness:.7,metalness:.2});
const mConc=M({map:concT,roughness:.95}),mPanel=M({map:panelT,roughness:.8,metalness:.1}),mSteel=M({color:0x2e3134,roughness:.5,metalness:.6});
const mChrome=M({color:0xc0c4c8,roughness:.22,metalness:.9}),mTyre=M({map:tyreT,roughness:.95}),mDrum=M({map:drumT,roughness:.55,metalness:.35});
const mFence=M({map:fenceT,alphaTest:.4,side:DS,roughness:.6,metalness:.4}),mWood=mats.wood,mCrate=mats.crate,mDark=mats.dark;
const mGlass=M({color:0x1c2830,roughness:.08,metalness:.7,transparent:true,opacity:.55});
const mLamp=new THREE.MeshBasicMaterial({color:0xfff0c8}),mLampF=new THREE.MeshBasicMaterial({color:0xfff0c8}),mWarm=new THREE.MeshBasicMaterial({color:0xf0b868});
const mRed=new THREE.MeshBasicMaterial({color:0xff3a22}),mGrn=new THREE.MeshBasicMaterial({color:0x40e070});
const mBeam=new THREE.MeshBasicMaterial({map:beamT,color:0xffc98a,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,side:DS});
const dec=(map,color,o)=>M(Object.assign({map,color,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},o));
const mOil=dec(stainT,0x14110e,{roughness:.3,metalness:.3,opacity:.92}),mPud=dec(stainT,0x3d4852,{roughness:.04,metalness:.25,opacity:.88}),mTrack=dec(trackT,0xffffff,{roughness:1,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const mWeed=M({map:weedT,alphaTest:.45,side:DS,roughness:1}),mFar=M({color:0x2a292b,roughness:1}),mFarWin=new THREE.MeshBasicMaterial({color:0x8a6c46}),mInv=new THREE.MeshBasicMaterial({visible:false});

/* ============================ BUILDER (merge per material, 4 quadrant cells for solids) ============================ */
const G={},_o=new THREE.Object3D(),cols=[];
function col(x,z,w,d,y0,y1){cols.push([x-w/2,x+w/2,z-d/2,z+d/2,y0,y1]);addCol(x,z,w,d,y0,y1)}
function part(geo,mat,x,y,z,o={}){const D=o.D||G,solid=o.solid!==false,cast=o.cast!==false,k=mat.uuid+(solid?'S'+(x<0?'w':'e')+(z<0?'n':'s'):'n')+(cast?'c':'x');
 _o.position.set(x,y,z);_o.rotation.set(o.rx||0,o.ry||0,o.rz||0,o.order||'XYZ');_o.scale.set(o.sx||1,o.sy||1,o.sz||1);_o.updateMatrix();
 (D[k]||(D[k]={mat,solid,cast,list:[]})).list.push({geo,m:_o.matrix.clone(),uw:o.uw})}
function mergeList(list){let nv=0,ni=0;for(const p of list){const g=p.geo;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);let vo=0,io=0;
 const v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();
 for(const p of list){const g=p.geo,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;nm.getNormalMatrix(p.m);const uw=p.uw?(Array.isArray(p.uw)?p.uw:[p.uw,p.uw]):null;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(p.m);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();const j=vo+i;
   pos[j*3]=v.x;pos[j*3+1]=v.y;pos[j*3+2]=v.z;nor[j*3]=n.x;nor[j*3+1]=n.y;nor[j*3+2]=n.z;
   if(uw){const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);let a,b;if(ay>=ax&&ay>=az){a=v.x;b=v.z}else if(ax>=az){a=v.z;b=v.y}else{a=v.x;b=v.y}uv[j*2]=a/uw[0];uv[j*2+1]=b/uw[1]}
   else if(U){uv[j*2]=U.getX(i);uv[j*2+1]=U.getY(i)}}
  if(g.index){for(let k=0;k<g.index.count;k++)idx[io+k]=g.index.getX(k)+vo;io+=g.index.count}else{for(let k=0;k<P.count;k++)idx[io+k]=vo+k;io+=P.count}vo+=P.count}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeBoundingBox();geo.computeBoundingSphere();return geo}
function flush(){for(const k in G){const gr=G[k];put(mergeList(gr.list),gr.mat,0,0,0,{solid:gr.solid,cast:gr.cast})}}

const BOX=new THREE.BoxGeometry(1,1,1),PLANE=new THREE.PlaneGeometry(1,1),CY={},cylG=n=>CY[n]||(CY[n]=new THREE.CylinderGeometry(1,1,1,n));
const CONE=new THREE.ConeGeometry(1,1,8),TYRE=new THREE.TorusGeometry(.33,.125,6,14),DRUM=new THREE.CylinderGeometry(.29,.29,.88,14),BEAMG=new THREE.CylinderGeometry(.16,2.3,1,14,1,true);
function uvBox(r){const g=new THREE.BoxGeometry(1,1,1),uv=g.attributes.uv;for(let f=0;f<6;f++)for(let i=0;i<4;i++){const j=f*4+i,q=r[f];uv.setXY(j,q[0]+uv.getX(j)*(q[2]-q[0]),q[1]+uv.getY(j)*(q[3]-q[1]))}return g}
function blk(w,h,d,x,y,z,mat,o={}){part(BOX,mat,x,y+h/2,z,Object.assign({uw:1.6},o,{sx:w,sy:h,sz:d}));if(o.col!==false&&o.solid!==false)col(x,z,w,d,y,y+h)}
function vis(w,h,d,x,y,z,mat,o={}){blk(w,h,d,x,y,z,mat,Object.assign({col:false,solid:false,cast:false},o))}
function cyl(r,h,x,y,z,mat,o={}){part(cylG(o.n||10),mat,x,y,z,Object.assign({},o,{sx:r,sy:h,sz:r}))}
function beam(x0,y0,z0,x1,y1,z1,r,mat,o={}){const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L));const e=new THREE.Euler().setFromQuaternion(q,'XYZ');
 part(o.g||(o.sq?BOX:cylG(o.n||6)),mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Object.assign({},o,{rx:e.x,ry:e.y,rz:e.z,order:'XYZ',sx:r*(o.sq?2:1),sy:L,sz:r*(o.sq?2:1)}))}
function proxy(x,y,z,w,h,d){part(BOX,mInv,x,y+h/2,z,{sx:w,sy:h,sz:d,cast:false})}
function decal(mat,x,z,sx,sz,a){part(PLANE,mat,x,.008,z,{rx:-PI/2,rz:a||0,sx,sy:sz,solid:false,cast:false})}
const glows=[],fglows=[],reds=[];

/* ---------- crushed cars ---------- */
const carG=[],hulkG=[];for(let r=0;r<8;r++){const a=1/512,v0=1-(r+1)/8+a,v1=1-r/8-a,S=[a,v0,.55,v1],E=[.55+a,v0,.8,v1],T=[.8+a,v0,1-a,v1],H=[a,v0,.55,v0+(v1-v0)*.5];carG.push(uvBox([E,E,T,T,S,S]));hulkG.push(uvBox([E,E,T,T,H,H]))}
function car(x,y,z,ax,h,L,W,r,o={}){part(carG[r],mCar,x,y+h/2,z,{sx:L,sy:h,sz:W,ry:(ax?0:PI/2)+(o.sk!=null?o.sk:R(-.07,.07)),rz:o.rz!=null?o.rz:R(-.025,.025),order:'YXZ',solid:o.solid,cast:o.cast})}
function stack(x,z,ax,n,o={}){const L=o.L||R(3.95,4.25),W=R(1.74,1.86);let y=0,last=-1;
 for(let i=0;i<n;i++){const h=o.u?R(1,1.08):(n>2?R(.97,1.1):R(.95,1.07));let r;do r=rand()*8|0;while(r===last);last=r;
  car(x+R(-.1,.1),y,z+R(-.1,.1),ax,h,L*R(.96,1.01),W*R(.95,1.02),r,o);y+=h}
 if(o.col!==false&&o.solid!==false)col(x,z,ax?L+.06:2,ax?2:L+.06,0,y);return y}
// wall of 3-high stacks along z, returns stack tops
function wall(x,z0,z1){const n=Math.max(1,Math.round((z1-z0)/4.15)),L=(z1-z0)/n,t=[];for(let i=0;i<n;i++)t.push(stack(x,z0+L*(i+.5),false,3,{L:L-.06,u:1}));return t}
// a crushed car bridging a gap between two wall segments
function arch(x,z0,tA,z1,tB){const zc=(z0+z1)/2,y=(tA+tB)/2;car(x,y-.04,zc,false,1,z1-z0+1.1,1.8,rand()*8|0,{sk:R(-.05,.05),rz:Math.atan2(tA-tB,z1-z0+1)});col(x,zc,2,z1-z0,Math.min(tA,tB),Math.max(tA,tB)+1)}

/* ---------- containers ---------- */
const conG=[],doorG=[];for(let r=0;r<4;r++){const a=1/1024,v0=1-(r+1)/4+a,v1=1-r/4-a,S=[a,v0,.75-a,v1],E=[.75+a,v0,1-a,v1],D=[.75+a,v0,.875,v1];conG.push(uvBox([E,E,E,E,S,S]));doorG.push(uvBox([D,D,D,D,D,D]))}
const CW=2.44,CH=2.59;
function container(x,z,ax,r,o={}){const y=o.y||0,L=o.L||6.06,w=ax?L:CW,d=ax?CW:L,ry=ax?0:PI/2;
 if(!o.open){part(conG[r],mCon,x,y+CH/2,z,{sx:L,sy:CH,sz:CW,ry});col(x,z,w,d,y,y+CH)}
 else{for(const s of [-1,1]){const wx=ax?x:x+s*(CW/2-.03),wz=ax?z+s*(CW/2-.03):z;part(conG[r],mCon,wx,y+CH/2,wz,{sx:L,sy:CH,sz:.06,ry});col(wx,wz,ax?L:.1,ax?.1:L,y,y+CH)}
  part(conG[r],mCon,x,y+CH-.04,z,{sx:L,sy:.08,sz:CW,ry});col(x,z,w,d,y+CH-.08,y+CH);
  blk(ax?L-.1:CW-.14,.12,ax?CW-.14:L-.1,x,y,z,mWood,{uw:1.2});
  for(const e of [-1,1]){const ex=ax?x+e*(L/2-.06):x,ez=ax?z:z+e*(L/2-.06);vis(ax?.12:CW,.2,ax?CW:.12,ex,y+CH-.24,ez,mSteel,{cast:true});
   for(const s of [-1,1]){const wing=o.wing&&o.wing[0]===e&&o.wing[1]===s;let cx,cz,al;
    if(ax){al=true;cx=wing?x+e*(L/2+.6):x+e*(L/2-.62);cz=z+s*(wing?CW/2-.03:CW/2+.05)}else{al=false;cz=wing?z+e*(L/2+.6):z+e*(L/2-.62);cx=x+s*(wing?CW/2-.03:CW/2+.05)}
    part(doorG[r],mCon,cx,y+1.3,cz,{sx:1.2,sy:2.45,sz:.05,ry:al?0:PI/2});col(cx,cz,al?1.2:.1,al?.1:1.2,y,y+2.5)}}}
 vis(w-.06,.025,d-.06,x,y+CH,z,mRust,{uw:1.6});
 for(const a of [-1,1])for(const b of [-1,1])for(const yy of [y+.09,y+CH-.09])vis(.2,.18,.2,x+a*(w/2-.08),yy-.09,z+b*(d/2-.08),mSteel)}

/* ---------- tyres, drums (instanced, invisible proxies stop bullets) ---------- */
const TY=[],DR=[];
function tyre(x,y,z,rx,ry,rz){TY.push([x,y,z,rx||0,ry||0,rz||0])}
function tyreStack(x,z,n,y0=0){let y=y0;for(let i=0;i<n;i++){tyre(x+R(-.06,.06),y+.125,z+R(-.06,.06),PI/2+R(-.06,.06),0,R(-.06,.06));y+=.235}col(x,z,.92,.92,y0,y);proxy(x,y0,z,.9,y-y0,.9)}
function tyreHeap(x,z,r,h){const n=Math.round(r*r*h*5);for(let i=0;i<n;i++){const t=i/n,rad=r*(1-t*.85)*Math.sqrt(rand()),a=rand()*PI*2;tyre(x+Math.cos(a)*rad,t*h*.9+.15,z+Math.sin(a)*rad,R(0,PI),rand()*PI,R(-.6,.6))}
 col(x,z,r*1.7,r*1.7,0,h*.55);col(x,z,r*.95,r*.95,0,h);proxy(x,0,z,r*1.7,h*.55,r*1.7);proxy(x,0,z,r*.95,h,r*.95);part(CONE,mTyre,x,h*.35,z,{sx:r*.8,sy:h*.7,sz:r*.8,cast:false})}
const DC=[0x23466e,0x7a2a20,0x9a7a2a,0x3a3029,0x2e5034,0x6a6e72];
function drum(x,z,o={}){const c=o.c!=null?o.c:DC[rand()*DC.length|0],y=o.y||0;
 if(o.lie){DR.push([x,.29,z,PI/2,o.ax?PI/2:0,c]);col(x,z,o.ax?.9:.6,o.ax?.6:.9,0,.58);proxy(x,0,z,o.ax?.88:.58,.58,o.ax?.58:.88)}
 else{DR.push([x,y+.44,z,R(-.03,.03),rand()*6,c]);col(x,z,.6,.6,y,y+.88);proxy(x,y,z,.58,.88,.58)}}
function drums(x,z,n){const P=[[0,0],[.62,0],[0,.62],[.62,.62],[1.24,.3],[-.62,.3]];for(let i=0;i<n;i++)drum(x+P[i][0]+R(-.04,.04),z+P[i][1]+R(-.04,.04))}
function crate(x,z,n,s=1.1,y0=0){for(let i=0;i<n;i++)part(BOX,mCrate,x+(i?R(-.05,.05):0),y0+i*s+s/2,z+(i?R(-.05,.05):0),{sx:s,sy:s,sz:s,ry:i?R(-.08,.08):0});col(x,z,s,s,y0,y0+n*s)}
function pallets(x,z,n){for(let i=0;i<n;i++){vis(1.2,.04,1,x,i*.15+.11,z,mWood,{uw:1,cast:true});for(const d of [-.45,0,.45])vis(1.2,.1,.12,x,i*.15+.01,z+d,mWood,{uw:1,cast:true})}col(x,z,1.2,1,0,n*.15)}
function jersey(x,z,L,ax){const s=new THREE.Shape();[[-.4,0],[.4,0],[.4,.08],[.17,.3],[.12,.95],[-.12,.95],[-.17,.3],[-.4,.08]].forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));
 const g=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});g.translate(0,0,-L/2);part(g,mConc,x,0,z,{ry:ax?PI/2:0,uw:1.2});
 for(const e of [-1,1])vis(ax?.3:.26,.18,ax?.26:.3,ax?x+e*(L/2-.25):x,.62,ax?z:z+e*(L/2-.25),mHaz,{uw:.5});col(x,z,ax?L:.8,ax?.8:L,0,.95)}
function scrapHeap(x,z,w,d,h){part(CONE,mRust,x,h*.38,z,{sx:w*.5,sy:h*.8,sz:d*.5,uw:1.2});
 for(let i=0;i<55;i++){const t=rand(),f=1-t*.8;part(BOX,rand()<.7?mRust:mSteel,x+R(-w/2,w/2)*f,t*h*.8+.15,z+R(-d/2,d/2)*f,{sx:R(.3,1.6),sy:R(.05,.5),sz:R(.3,1.2),rx:R(-.8,.8),ry:rand()*3,rz:R(-.8,.8),uw:1})}
 for(let i=0;i<6;i++)part(cylG(8),mRust,x+R(-w/3,w/3),R(.3,h*.6),z+R(-d/3,d/3),{sx:R(.08,.2),sy:R(1.5,3),sz:R(.08,.2),rx:R(-1.4,1.4),rz:R(-1.4,1.4),uw:1});
 col(x,z,w*.9,d*.9,0,h*.55);col(x,z,w*.5,d*.5,0,h)}

/* ---------- floodlights ---------- */
const tO=new THREE.Object3D();
function at(px,py,pz,pitch,yaw,lx,ly,lz){tO.position.set(px,py,pz);tO.rotation.set(pitch,yaw,0,'YXZ');tO.updateMatrix();return new THREE.Vector3(lx,ly,lz).applyMatrix4(tO.matrix)}
function flood(x,z,tx,tz,H,o={}){cyl(.1,H,x,H/2,z,mSteel,{n:8});cyl(.2,.3,x,.15,z,mConc,{n:8});col(x,z,.3,.3,0,H);
 const yaw=Math.atan2(tx-x,tz-z),pitch=o.p||.55,cy=Math.cos(yaw),sy=Math.sin(yaw);vis(1.3,.08,.08,x,H-.05,z,mSteel,{ry:yaw,cast:true});
 const dir=new THREE.Vector3(sy*Math.cos(pitch),-Math.sin(pitch),cy*Math.cos(pitch));let lp=null;
 for(const s of [-1,1]){const hx=x+cy*.45*s,hy=H+.12,hz=z-sy*.45*s;part(BOX,mSteel,hx,hy,hz,{sx:.5,sy:.38,sz:.24,rx:pitch,ry:yaw,order:'YXZ',solid:false});
  const f=at(hx,hy,hz,pitch,yaw,0,0,.125);part(BOX,o.flick?mLampF:mLamp,f.x,f.y,f.z,{sx:.42,sy:.3,sz:.02,rx:pitch,ry:yaw,order:'YXZ',solid:false,cast:false});(o.flick?fglows:glows).push(f.x,f.y,f.z);
  const e=f.clone().addScaledVector(dir,9);beam(e.x,e.y,e.z,f.x,f.y,f.z,1,mBeam,{g:BEAMG,solid:false,cast:false});lp=f}
 vis(.35,.5,.22,x,1.3,z+(z>0?-.16:.16),mSteel,{cast:true});
 if(o.light){const L=new THREE.PointLight(0xffc27e,o.light,30,1.5);L.position.copy(lp).addScaledVector(dir,1.5);L.position.x-=cy*.45;L.position.z+=sy*.45;scene.add(L);return L}}

/* ============================ GROUND ============================ */
put(new THREE.PlaneGeometry(260,260),mGround,0,0,0,{rx:-PI/2,cast:false});
for(let i=0;i<30;i++){const s=R(.8,2.6);decal(mOil,R(-24,24),R(-24,24),s,s*R(.6,1),rand()*3)}
[[-1,-8,4,2.4],[3,-1,3,2],[-6,9.5,3.5,2.2],[-16,-14,3,2],[16,-8,3.2,2.4],[-13.5,-17.5,2.6,1.6],[12,11,2.8,1.8],[4,19.5,3.4,2],[-19,13.5,2.4,1.6],[14,-24,2.6,1.6],[-6.5,-23.5,2.4,1.5]].forEach(([x,z,a,b])=>decal(mPud,x,z,a,b,rand()*3));
function track(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),g=new THREE.PlaneGeometry(2.3,L),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*L/1.4);part(g,mTrack,(x0+x1)/2,.005,(z0+z1)/2,{rx:-PI/2,rz:Math.atan2(x1-x0,z1-z0),solid:false,cast:false})}
track(-.5,-18,-1,9);track(-15.5,-18,-13.5,13);track(12,-12,12.5,13);track(-20,-18.5,20,-17.2);track(-12,19.3,17,19.6);track(-1,9,6,2.5);

/* ============================ FENCE (boundary) ============================ */
[[0,-F],[0,F],[-F,0],[F,0]].forEach(([x,z])=>col(x,z,x?.4:53,x?53:.4,0,5));
{const FV=25.65,fg=new THREE.PlaneGeometry(51.3,2.7),FP=[];
 [[0,-FV,0],[0,FV,PI],[-FV,0,PI/2],[FV,0,-PI/2]].forEach(([x,z,ry])=>part(fg,mFence,x,1.4,z,{ry,solid:false,cast:false}));
 class Helix extends THREE.Curve{constructor(a,b){super();this.a=a;this.b=b}getPoint(t,v=new THREE.Vector3()){const a=this.a,b=this.b,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),ang=t*L/.3*PI*2,c=Math.cos(ang)*.26;return v.set(a.x+dx*t-dz/L*c,a.y+Math.sin(ang)*.26,a.z+dz*t+dx/L*c)}}
 const C=[[-FV,-FV],[FV,-FV],[FV,FV],[-FV,FV]];
 for(let i=0;i<4;i++){const [ax,az]=C[i],[bx,bz]=C[(i+1)%4];
  for(let k=0;k<16;k++){const t=k/16;FP.push([ax+(bx-ax)*t,1.55,az+(bz-az)*t,0,0,0])}
  for(const y of [.1,2.75,2.95,3.08])beam(ax,y,az,bx,y,bz,y<3?.03:.007,mSteel,{n:y<3?6:3,solid:false,cast:false});
  part(new THREE.TubeGeometry(new Helix(new THREE.Vector3(ax,3.32,az),new THREE.Vector3(bx,3.32,bz)),1400,.008,3),mSteel,0,0,0,{solid:false,cast:false})}
 const pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.05,3.1,6),mSteel,FP.length),o=new THREE.Object3D();FP.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.updateMatrix();pm.setMatrixAt(i,o.matrix)});pm.castShadow=true;scene.add(pm);
 // signs on the fence
 const sg=new THREE.PlaneGeometry(1.4,.7);
 put(sg,M({map:signT('PRIVATE PROPERTY','NO TRESPASSING - DOGS ON PATROL','#c9c2ae','#8c1d16',2)}),-12,1.6,25.6,{ry:PI,solid:false,cast:false});
 put(sg,M({map:signT('KEEP OUT','SALVAGE YARD - CCTV IN OPERATION','#c9a22c','#1c1a18',2)}),25.6,1.6,14,{ry:-PI/2,solid:false,cast:false});}

/* ============================ CAR WALLS ============================ */
{const a=wall(-10.5,-14.2,-5.6),b=wall(-10.5,-1.9,5.9),c=wall(-10.5,9.5,14.2);arch(-10.5,-5.6,a[a.length-1],-1.9,b[0]);arch(-10.5,5.9,b[b.length-1],9.5,c[0]);
 const d=wall(9.5,-14.2,-9.8),e=wall(9.5,-6.2,2.2),f=wall(9.5,5.8,14.2);arch(9.5,-9.8,d[d.length-1],-6.2,e[0]);arch(9.5,2.2,e[e.length-1],5.8,f[0]);
 stack(-12,-15.2,true,3,{u:1});stack(-12,15.2,true,3,{u:1});stack(11,-15.2,true,3,{u:1});stack(11,15.2,true,3,{u:1});}
// south-street stacks + lane blockers
stack(-7.6,17,true,3,{L:4.2});stack(6.8,17,true,3,{L:4.2});stack(15,16.5,true,3,{L:4.2});
stack(-24.45,-12,false,3,{L:4.2});stack(-21.3,-9.5,true,3,{L:4.2});stack(-24.45,21,false,3,{L:4.2});stack(-21.5,20.5,false,2);
stack(23.3,-15,true,3,{L:4.2});stack(24.45,9,false,3,{L:4.2});
stack(-17,8.5,true,2);stack(19,-11,true,2);stack(8,-19.6,true,2);stack(11.5,-24.4,true,2);stack(-1,1,true,2);
// a lone crushed car on its side
part(carG[6],mCar,6.9,.9,8.5,{sx:4,sy:.95,sz:1.8,rx:PI/2,ry:PI/2+.08,order:'YXZ'});col(6.9,8.5,1,4.1,0,1.85);

/* ============================ CONTAINERS ============================ */
container(-18,-3,false,1,{open:1,wing:[1,1]});          // Blue Box (west lane)
container(17,-20.5,true,3,{open:1,wing:[-1,1]});        // Orange Box (NE)
container(14.5,4.5,false,2,{open:1,wing:[-1,-1]});      // Green Box (east lane)
container(-.5,22,true,0,{open:1});                      // Red Box (south)
container(24.2,-3,false,3);container(24.2,-3,false,0,{y:CH});   // Twin Stack
// Perch: container + 10ft box on top, stair crates at the east end
container(0,-24.1,true,1);container(-1.5,-24.1,true,2,{y:CH,L:3});
crate(3.62,-24.6,2,.85*1.0+.0);crate(4.82,-24.6,1,.85);
tyreStack(2.4,-23.35,3,CH);blk(1.6,.85,.08,.9,CH,-22.95,mRust,{uw:1});cyl(.03,.85,.12,CH+.42,-22.95,mSteel,{n:4,solid:false});cyl(.03,.85,1.68,CH+.42,-22.95,mSteel,{n:4,solid:false});

/* ============================ OFFICE (portacabin, NW) ============================ */
{const x0=-21.75,x1=-14.25,cx=-18,zf=-21.4,H=2.7,T=.12,pw={uw:[2.4,2.8]};
 const W=(w,h,d,x,y,z,c)=>blk(w,h,d,x,y,z,mPanel,Object.assign({col:c!==false},pw));
 blk(7.5,.2,3.9,cx,0,-23.35,mSteel);vis(7.26,.012,2.72,cx,.2,-22.94,mWood,{uw:1.2});
 W(7.5,H,T,cx,0,-25.24,false);W(7.26,H-.2,T,cx,.2,-24.3,false);col(cx,-24.77,7.5,1.06,0,H);
 [[x0,-20],[-18.6,-17.4],[-16,x1]].forEach(([a,b])=>W(b-a,H,T,(a+b)/2,0,zf-T/2));
 [-19.3,-16.7].forEach(xw=>{W(1.4,1,T,xw,0,zf-T/2);W(1.4,.7,T,xw,2,zf-T/2);
  vis(1.5,.06,.22,xw,.97,zf-.06,mSteel);vis(1.5,.06,.22,xw,1.97,zf-.06,mSteel);[-1,1].forEach(s=>vis(.06,1,.2,xw+s*.72,1,zf-.06,mSteel));vis(.04,1,.04,xw,1,zf-.06,mSteel);
  part(BOX,mGlass,xw-.4,1.72,zf-.06,{sx:.6,sy:.5,sz:.01,rz:.3,solid:false,cast:false})});
 [x0+T/2,x1-T/2].forEach(x=>{W(T,H,1.35,x,0,-24.625);W(T,H,.55,x,0,-21.675);W(T,.45,2,x,2.25,-22.95);vis(.2,.08,2.1,x,2.2,-22.95,mSteel);vis(.6,.05,2,x+(x<cx?-.3:.3),.06,-22.95,mSteel,{uw:.5})});
 blk(7.9,.14,4.3,cx,H,-23.35,mPanel,pw);vis(7.8,.03,4.2,cx,H+.14,-23.35,mRust,{uw:1.6,cast:true});
 // interior: counter under the windows, cabinets, lamp, poster
 blk(4.2,.7,.5,cx,.2,-21.77,mWood,{uw:1});vis(4.3,.04,.56,cx,.9,-21.77,mDark);
 [[-21.3,1.3],[-20.7,1.3],[-15,1.1]].forEach(([x,h])=>blk(.55,h,.3,x,.2,-24.09,mSteel,{uw:1}));
 vis(.9,.05,.16,cx,H-.1,-22.9,mWarm);glows.push(cx,H-.2,-22.9);
 put(new THREE.PlaneGeometry(.7,.5),M({map:signT('SAFETY FIRST','0 DAYS WITHOUT INCIDENT','#e6dfcc','#8a1c14',1.4)}),-17.2,1.55,-24.23,{solid:false,cast:false});
 put(new THREE.PlaneGeometry(1.6,.32),M({map:signT('SITE OFFICE',null,'#d8d2bf','#2a2622',5)}),cx,2.32,zf+.02,{solid:false,cast:false});
 // rooftop billboard + AC unit
 [-1.7,1.7].forEach(d=>cyl(.06,1.5,cx+d,H+.85,-23.9,mSteel,{n:6,solid:false}));blk(4.2,1.15,.12,cx,H+.55,-23.95,mRust,{col:false,uw:1.4});
 put(new THREE.PlaneGeometry(4,1.05),M({map:signT('RUSTBELT SALVAGE','AUTO PARTS  -  SCRAP METAL  -  CRUSHING','#2d4a6a','#e8e0c8',3.8)}),cx,H+1.12,-23.88,{solid:false,cast:false});
 vis(1,.6,.7,-15.4,H+.14,-22.4,mSteel,{cast:true});
 [[-22.4,-24.9],[-22.7,-24.6]].forEach(([x,z])=>{cyl(.15,1.3,x,.65,z,mGrn===null?mDark:mRust,{n:8});col(x,z,.3,.3,0,1.3)});}

/* ============================ CRANE (yard) + swinging magnet ============================ */
{const cx=4.5,cz=-10,h=.9;blk(3,.35,3,cx,0,cz,mConc,{uw:1.2});vis(3.04,.12,3.04,cx,.2,cz,mHaz,{uw:.6});col(cx,cz,1.95,1.95,0,17);
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])blk(.16,14.4,.16,cx+a*h,.35,cz+b*h,mYel,{col:false,uw:.8});
 for(let k=0;k<9;k++){const y=.35+k*1.6,y1=y+1.6;[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c,d],i)=>{beam(cx+a*h,y1,cz+b*h,cx+c*h,y1,cz+d*h,.04,mYel,{sq:1,solid:false});
  const f=(k+i)%2;beam(cx+(f?a:c)*h,y,cz+(f?b:d)*h,cx+(f?c:a)*h,y1,cz+(f?d:b)*h,.03,mYel,{sq:1,solid:false})})}
 for(let y=.6;y<14.5;y+=.35)vis(.4,.03,.03,cx+.55,y,cz,mSteel);
 blk(2.4,.45,2.4,cx,14.75,cz,mYel,{col:false});blk(1.5,1.5,1.5,cx+.2,13.25,cz+1.95,mYel,{col:false});vis(1.52,.55,1.52,cx+.2,14,cz+1.95,mGlass);
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>beam(cx+a*1.1,15.2,cz+b*1.1,cx,19,cz,.05,mYel,{sq:1,solid:false}));
 const J0=cx-1.2,J1=-7.5,y0=15.2,y1=16.3;
 [[-.55,y0],[.55,y0],[0,y1]].forEach(([dz,y])=>beam(J0,y,cz+dz,J1,y,cz+dz,.06,mYel,{sq:1,solid:false}));
 for(let x=J0,i=0;x>J1+.1;x-=1.5,i++){const xn=Math.max(J1,x-1.5);[-.55,.55].forEach(dz=>beam(i%2?x:xn,y0,cz+dz,i%2?xn:x,y1,cz,.03,mYel,{sq:1,solid:false}));beam(x,y0,cz-.55,x,y0,cz+.55,.03,mYel,{sq:1,solid:false})}
 [[-.55],[.55]].forEach(([dz])=>beam(cx+1.2,y0,cz+dz,11.5,y0,cz+dz,.06,mYel,{sq:1,solid:false}));vis(5.8,.05,1.1,8.6,y0+.04,cz,mSteel,{cast:true});
 blk(1.8,1.4,1.3,10.5,y0-.5,cz,mConc,{col:false,uw:1.2});
 beam(cx,19,cz,J1,y1,cz,.02,mSteel,{n:4,solid:false,cast:false});beam(cx,19,cz,-1,y1,cz,.02,mSteel,{n:4,solid:false,cast:false});beam(cx,19,cz,11.5,y0+.2,cz,.02,mSteel,{n:4,solid:false,cast:false});
 const sg=new THREE.PlaneGeometry(3.6,.8),sm=M({map:signT('RUSTBELT','SALVAGE & CRUSHING CO.','#1f3550','#f0e6c8',4.5),side:DS});put(sg,sm,8,y0+.6,cz-.67,{ry:PI,solid:false,cast:false});put(sg,sm,8,y0+.6,cz+.67,{solid:false,cast:false});
 vis(.8,.35,1.2,-2.8,y0-.38,cz,mSteel,{cast:true});
 [[J1,y1+.1,cz],[cx,19.1,cz]].forEach(p=>{vis(.15,.15,.15,p[0],p[1],p[2],mRed);reds.push(p[0],p[1]+.08,p[2])});
 // hanging magnet with a car (merged into a swinging group)
 const D={},piv=new THREE.Group();piv.position.set(-2.8,y0-.5,cz);scene.add(piv);const CL=7.6;
 for(const d of [-.12,.12])part(cylG(4),mSteel,d,-CL/2,0,{sx:.016,sy:CL,sz:.016,D});
 part(BOX,mYel,0,-CL-.2,0,{sx:.45,sy:.5,sz:.3,D,uw:1});
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])beam(0,-CL-.42,0,a*.5,-CL-1.28,b*.5,.02,mSteel,{n:4,D});
 part(cylG(18),mSteel,0,-CL-1.55,0,{sx:.85,sy:.42,sz:.85,D});part(cylG(18),mYel,0,-CL-1.31,0,{sx:.55,sy:.1,sz:.55,D,uw:1});
 part(carG[4],mCar,0,-CL-2.27,0,{sx:4.1,sy:1,sz:1.8,ry:.3,rz:.04,D});
 for(const k in D){const m=new THREE.Mesh(mergeList(D[k].list),D[k].mat);m.castShadow=true;piv.add(m)}
 onFrame(t=>{piv.rotation.z=Math.sin(t*.0007)*.05;piv.rotation.x=Math.sin(t*.00053+1)*.035;piv.rotation.y=Math.sin(t*.00021)*.35});}

/* ============================ CAR CRUSHER (south yard) ============================ */
{blk(7.6,.22,3.6,0,0,12,mConc,{uw:1.2,col:false});
 blk(5,2.23,.25,-1,.22,10.725,mYel,{col:false});blk(5,3.78,.25,-1,.22,13.275,mYel,{col:false});blk(.25,2.23,2.3,-3.375,.22,12,mYel,{col:false});
 col(-1,12,5,2.8,0,2.45);col(-1,13.275,5,.25,0,4);
 vis(5.02,.32,.02,-1,.32,10.59,mHaz,{uw:.6});vis(1.97,.32,.02,2.5,.32,10.59,mHaz,{uw:.6});
 car(-1,.22,12,true,.95,4.3,1.9,1,{sk:.02});car(-1.1,1.17,12.05,true,.75,4.2,1.85,7,{sk:-.03});
 for(const x of [-3.2,1.2]){for(const z of [10.75,13.25])blk(.3,5,.3,x,.22,z,mYel,{uw:1});vis(.04,4,.32,x,.5,10.75,mHaz,{uw:.5,cast:false})}
 for(const x of [-3.2,1.2])blk(.35,.4,2.9,x,5.22,12,mYel,{uw:1,col:false});[10.75,13.25].forEach(z=>blk(4.7,.35,.35,-1,5.22,z,mYel,{uw:1,col:false}));
 blk(4.2,.38,2.3,-1,3.45,12,mSteel);vis(4.24,.1,2.34,-1,3.8,12,mHaz,{uw:.6});
 for(const x of [-2.2,.2]){cyl(.17,1,x,4.72,12,mYel,{n:10});cyl(.07,.4,x,4.03,12,mChrome,{n:8,solid:false})}
 blk(2,2.68,2.8,2.5,.22,12,mYel,{uw:1.4});vis(2.04,.05,2.84,2.5,2.9,12,mRust);
 for(let i=0;i<4;i++)vis(.02,.08,1.8,3.51,1.2+i*.2,12.3,mDark);
 vis(.8,.6,.12,2.2,1.05,10.55,mSteel,{cast:true});[[1.95,mRed],[2.2,mGrn],[2.45,mGrn]].forEach(([x,m])=>vis(.1,.1,.06,x,1.4,10.47,m));glows.push(1.95,1.45,10.4);
 cyl(.09,2.3,3,4.05,13,mRust,{n:8});cyl(.13,.25,3,5.2,13,mSteel,{n:8,solid:false});
 put(new THREE.PlaneGeometry(1.1,.55),M({map:signT('DANGER','CRUSH ZONE - KEEP CLEAR','#d0a52e','#1a1816',2)}),-1,1.55,10.585,{ry:PI,solid:false,cast:false});
 drums(-4.6,13.6,2);}

/* ============================ YARD COVER ============================ */
// Hulk: rusted sedan on blocks
{const x=-4.5,z=-6.5;[[-1.5,-.7],[1.5,-.7],[-1.5,.7],[1.5,.7]].forEach(([a,b])=>vis(.35,.3,.35,x+a,0,z+b,mConc,{cast:true}));
 part(hulkG[2],mCar,x,.7,z,{sx:4.3,sy:.8,sz:1.8,ry:.04});part(BOX,mGlass,x-.2,1.38,z,{sx:2.1,sy:.56,sz:1.56,ry:.04});part(hulkG[2],mCar,x-.2,1.7,z,{sx:2.2,sy:.08,sz:1.62,ry:.04});
 for(const a of [-1,1])for(const b of [-1,1])part(BOX,mDark,x-.2+a*1.02,1.38,z+b*.76,{sx:.08,sy:.56,sz:.06,ry:.04,solid:false});
 part(hulkG[2],mCar,x+.6,.04,z-1.7,{sx:1.1,sy:.06,sz:.9,ry:.5,cast:false});col(x,z,4.4,1.9,0,1.75);}
jersey(1.5,-3,3,true);jersey(5.5,3.5,3,false);jersey(-6.5,6,3,true);jersey(-16.5,15.4? 0:0,0,0);
// dumpster in the north street
{const x=-1.5,z=-16.5;blk(3.6,1.55,1.8,x,.12,z,mYel,{col:false,uw:1.4});vis(3.62,.25,1.82,x,1.2,z,mHaz,{uw:.6});vis(3.4,.02,1.6,x,1.62,z,mDark);
 for(let i=0;i<8;i++)part(BOX,mRust,x+R(-1.4,1.4),1.7,z+R(-.6,.6),{sx:R(.3,1),sy:R(.05,.3),sz:R(.2,.6),rx:R(-.6,.6),ry:rand()*3,rz:R(-.6,.6),uw:1});
 vis(3.4,.12,.15,x,0,z-.7,mSteel,{cast:true});vis(3.4,.12,.15,x,0,z+.7,mSteel,{cast:true});col(x,z,3.6,1.8,0,1.75);}
drums(1.6,6.9,4);drums(6.6,-4.6,3);drum(-6.6,-10.6,{lie:1});crate(1.8,-12.6,2);crate(3.0,-12.9,1,.9);pallets(-6.8,-12.4,6);
tyreHeap(-8.5,-19.5,1.9,2.4);

/* ============================ WEST LANE ============================ */
tyreHeap(-24,-3,1.3,1.4);tyreHeap(-23.3,9.8,1.4,1.6);drums(-13.4,-9.4,4);drum(-13.6,-7.6,{lie:1,ax:1});
pallets(-13.4,4.5,8);crate(-13.2,6.1,1,1);tyreStack(-20.6,3.6,5);tyreStack(-21.4,4.3,3);tyreStack(-13.2,-19.8,6);
drums(-23.9,15.4,3);crate(-19.5,-15.6,2);crate(-18.3,-15.5,1,1.2);

/* ============================ EAST LANE ============================ */
tyreHeap(19.5,7.5,1.3,1.5);tyreStack(23.8,-8.2,8);tyreStack(18.5,22.5,8);drums(12.2,-4.2,3);drums(20.8,13,4);
crate(12.4,-2,2);pallets(21.4,-18.4,5);crate(16.4,11,2);crate(17.6,11.2,1,1.2);
// generator behind the Orange Box
{const x=22.5,z=-22.6;blk(2.2,1.6,1.3,x,.2,z,mYel,{uw:1.2,col:false});vis(2.3,.2,1.4,x,0,z,mSteel,{cast:true});vis(2.24,.25,1.34,x,1.25,z,mHaz,{uw:.6});
 for(let i=0;i<5;i++)vis(.02,.9,.06,x-1.11,.5,z-.5+i*.25,mDark);cyl(.08,1,x+.7,2.3,z+.3,mRust,{n:8,solid:false});col(x,z,2.3,1.4,0,1.8)}

/* ============================ SOUTH STREET ============================ */
tyreHeap(-15,21,2.2,2.6);scrapHeap(22,22.5,4.6,4.6,2.8);
crate(-5.2,24.6,2);crate(5.4,24.6,2);crate(6.6,24.7,1,1);drums(-9.5,23.6,3);drum(10.5,21,{lie:1});

/* ============================ FLOODLIGHTS + LIGHTS ============================ */
const L1=flood(8.1,-14.4,-1,-4,8,{p:.72,light:1.5});
const L2=flood(-9.2,14.4,-1,4,8,{p:.72,light:1.3,flick:1});
flood(-24.9,-24.9,-15,-15,7.5);flood(24.9,-24.9,15,-15,7.5);flood(24.9,24.9,15,15,7.5);flood(-24.9,24.9,-15,15,7.5);flood(-24.9,1,-15,0,7.5);flood(24.9,-7.6,15,-6,7.5);

/* ============================ OUTSIDE THE FENCE (visual only) ============================ */
for(let i=0;i<30;i++){const side=i%4,t=-28+(i>>2)*8.2+R(-1,1),d=R(28,32),x=side<2?t:(side===2?d:-d),z=side<2?(side===0?d:-d):t;stack(x,z,side<2,1+(rand()*3|0),{solid:false,col:false})}
for(let i=0;i<14;i++){const a=i/14*PI*2+R(-.12,.12),r=R(58,95),x=Math.cos(a)*r,z=Math.sin(a)*r,w=R(14,32),d=R(10,20),h=R(6,15),ry=PI/2-a;
 part(BOX,mFar,x,h/2,z,{sx:w,sy:h,sz:d,ry,solid:false,cast:false});
 for(let k=0;k<Math.floor(w/5);k++){const u=-w/2+2.5+k*5;part(cylG(3),mFar,x+Math.cos(ry)*u,h+.8,z-Math.sin(ry)*u,{sx:1.6,sy:d,sz:1.6,rx:PI/2,ry,order:'YXZ',solid:false,cast:false})}
 if(rand()<.6)for(const yy of [h*.35,h*.62])part(BOX,mFarWin,x-Math.cos(a)*(d/2+.05),yy,z-Math.sin(a)*(d/2+.05),{sx:w*.75,sy:.5,sz:.1,ry,solid:false,cast:false})}
[[70,-95,38],[95,-60,30],[-88,-85,44],[-110,40,34]].forEach(([x,z,h])=>{part(cylG(10),mFar,x,h/2,z,{sx:2,sy:h,sz:1.6,solid:false,cast:false});reds.push(x,h+.5,z)});

/* ============================ GROUND CLUTTER: weeds + small scrap ============================ */
{const inCol=(x,z,p)=>cols.some(c=>c[5]>.05&&c[4]<1&&x>c[0]-p&&x<c[1]+p&&z>c[2]-p&&z<c[3]+p);
 const wg=new THREE.PlaneGeometry(.9,.6);wg.translate(0,.3,0);let n=0;
 for(let k=0;k<1600&&n<240;k++){const edge=rand()<.5,x=edge?(rand()<.5?-1:1)*R(23.8,25.3):R(-25,25),z=R(-25,25);const X=edge&&rand()<.5?z:x,Z=edge&&X===z?x:z;
  if(inCol(X,Z,.15))continue;const s=R(.6,1.3),ry=rand()*3;part(wg,mWeed,X,0,Z,{ry,sx:s,sy:s,sz:s,solid:false,cast:false});part(wg,mWeed,X,0,Z,{ry:ry+PI/2,sx:s,sy:s,sz:s,solid:false,cast:false});n++}
 for(let i=0;i<80;i++){const x=R(-25,25),z=R(-25,25);if(inCol(x,z,.1))continue;
  if(rand()<.6)part(BOX,rand()<.7?mRust:mSteel,x,.04,z,{sx:R(.15,.7),sy:R(.02,.08),sz:R(.1,.4),ry:rand()*3,rz:R(-.1,.1),uw:.8,solid:false,cast:false});
  else part(cylG(8),mRust,x,.06,z,{sx:R(.05,.12),sy:R(.4,1.4),sz:R(.05,.12),rz:PI/2,ry:rand()*3,order:'YXZ',uw:.8,solid:false,cast:false})}}

flush();

/* ============================ INSTANCED TYRES + DRUMS ============================ */
{const o=new THREE.Object3D(),c=new THREE.Color();
 const ti=new THREE.InstancedMesh(TYRE,mTyre,TY.length);TY.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(p[3],p[4],p[5],'YXZ');o.updateMatrix();ti.setMatrixAt(i,o.matrix)});
 const di=new THREE.InstancedMesh(DRUM,mDrum,DR.length);DR.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(p[3],p[4],0,'YXZ');o.updateMatrix();di.setMatrixAt(i,o.matrix);di.setColorAt(i,c.setHex(p[5]))});
 [ti,di].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)});}

/* ============================ GLOWS + ANIMATION ============================ */
function glowPts(arr,color,size){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
 const m=new THREE.PointsMaterial({map:glowT,size,sizeAttenuation:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,color});const p=new THREE.Points(g,m);scene.add(p);return m}
glowPts(glows,0xffd49a,1.6);const fgm=glowPts(fglows,0xffd49a,1.6);const rgm=glowPts(reds,0xff4030,2.2);
// failing sodium lamp on the south-west yard pole + blinking aviation lights
let fl=1,nx=0;onFrame((t,dt)=>{if(t>nx){fl=Math.random()<.12?R(0,.3):1;nx=t+(fl<1?R(40,140):R(300,2600))}
 const v=fl*(.94+Math.sin(t*.05)*.06);mLampF.color.setRGB(v,v*.94,v*.78);fgm.opacity=.9*v;if(L2)L2.intensity=1.3*v;
 const b=(t%1600)<180?1:.15;mRed.color.setRGB(b,b*.23,b*.13);rgm.opacity=b});

return {sky:{top:0x39414f,hor:0xb98663},fog:{color:0x6e6660,near:24,far:120},sun:{color:0xffb27c,intensity:1.25,pos:[-36,20,-30]},
 hemi:{sky:0x8f9aac,ground:0x4a3f36,intensity:.8},exposure:1.05,mini:'#3a3530'};
}};
