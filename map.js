/* Camp Clash map — "Pinecrest Hunting Camp" at golden hour. Called once by index.html with helper API K.
   Everything collidable must be deterministic (use rand(), never Math.random) so all multiplayer clients get the same map.
   Math.random is only used inside canvas texture drawing (pure visuals).

   Zones / callouts (x east, z south):
     Fire (0,0)            campfire, log benches, string-light poles
     Lodge (0,-20)         log hunting lodge with porch, 3 doors, windows
     Woodshed (0,-10)      firewood stack under lean-to
     Outhouse (-12,-24)
     Trench (-19,-12)      sandbag trench line, tin-roof dugout, mortar pit (-22,-19)
     Big Pine (-9,-8.5)    huge tree, fallen log
     Ruins (-19.5,0)       broken stone farmhouse with chimney
     Tents (-18,17)        three canvas tents, flagpole (-15,15), clothesline, archery bales (-24.6,8)
     Canoe (-7.5,23)       canoe on sawhorses
     Mess (0,18)           peaked canopy, tables, field stove, lanterns
     Cart (0.6,9.6)        broken supply cart
     Creek (SE)            stream from east fence to south fence, footbridge (16,12)
     Water Tower (20.5,20)
     Truck (19.5,1.5)      old canvas-back army truck, fuel drums
     Blind (12,-12)        hunter's ground blind (walk-through hut)
     Tower (18,-18)        raised lookout platform (stairs from the west), generator (22.5,-11.5)
*/
window.buildMap=function(K){
const {THREE,scene,mats,M,tex,wmat,speck,put,box,addCol,F,rand,onFrame}=K;
const PI=Math.PI,R=(a,b)=>a+rand()*(b-a),rr=(a,b)=>a+Math.random()*(b-a);

/* =====================================================================
   TEXTURES (visual only)
   ===================================================================== */
const masonT=tex(256,(g,s)=>{g.fillStyle='#3e3a33';g.fillRect(0,0,s,s);const rows=8,rh=s/rows;
 for(let r=0;r<rows;r++){let x=-rr(0,60);while(x<s){const w=rr(34,74),l=rr(36,54),hu=rr(28,46),sa=rr(5,14);
  for(const ox of [0,s,-s]){g.fillStyle=`hsl(${hu},${sa}%,${l}%)`;g.fillRect(x+3+ox,r*rh+3,w-5,rh-5);g.fillStyle='rgba(255,240,210,.10)';g.fillRect(x+3+ox,r*rh+3,w-5,3);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+3+ox,r*rh+rh-5,w-5,3)}x+=w}}
 speck(g,s,1800,['#2c2a25','#8a8476','#5d574c'],1,3);
 for(let i=0;i<70;i++){g.fillStyle=`rgba(${70+rr(0,20)},${95+rr(0,25)},${40+rr(0,15)},${rr(.25,.5)})`;g.beginPath();g.arc(rr(0,s),s-rr(0,s*.55)**1.2,rr(3,12),0,7);g.fill()}});
const tinT=tex(128,(g,s)=>{for(let x=0;x<s;x++){const v=Math.sin(x/s*PI*2*8);g.fillStyle=`hsl(75,7%,${38+v*11}%)`;g.fillRect(x,0,1,s)}
 speck(g,s,260,['#5e4630','#4d3a26','#2f2e29'],1,6);g.fillStyle='rgba(60,45,30,.35)';g.fillRect(0,s-10,s,10)});
const paintT=tex(256,(g,s)=>{g.fillStyle='#4a5134';g.fillRect(0,0,s,s);speck(g,s,2600,['#3c432a','#566040','#454c30'],1,4);
 for(let i=0;i<26;i++){g.fillStyle=`rgba(${95+rr(0,25)},${62+rr(0,15)},${35},${rr(.25,.55)})`;g.beginPath();g.arc(rr(0,s),rr(0,s),rr(2,7),0,7);g.fill()}
 const gr=g.createLinearGradient(0,s*.6,0,s);gr.addColorStop(0,'rgba(90,70,45,0)');gr.addColorStop(1,'rgba(90,70,45,.55)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
const barkT=tex(128,(g,s)=>{g.fillStyle='#4f3823';g.fillRect(0,0,s,s);for(let i=0;i<60;i++){g.strokeStyle=`rgba(${rr(20,40)},${rr(14,26)},${rr(8,16)},${rr(.4,.8)})`;g.lineWidth=rr(1,3);const x=rr(0,s);g.beginPath();g.moveTo(x,0);g.lineTo(x+rr(-4,4),s);g.stroke()}speck(g,s,500,['#6b4e33','#2e2014'],1,3)});
const waterT=tex(256,(g,s)=>{g.fillStyle='#2e4640';g.fillRect(0,0,s,s);for(let i=0;i<220;i++){g.strokeStyle=`rgba(${rr(150,210)},${rr(190,225)},${rr(200,230)},${rr(.08,.3)})`;g.lineWidth=rr(1,2.2);const x=rr(0,s),y=rr(0,s),l=rr(10,40);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+rr(-3,3),x+l,y);g.stroke()}speck(g,s,300,['#2a403c','#4b6a62'],1,4)},1,1);
const mudT=tex(128,(g,s)=>{const d=g.createImageData(s,s);for(let y=0;y<s;y++){const e=1-Math.abs(y/(s-1)*2-1);const a=Math.min(1,e*2.2);for(let x=0;x<s;x++){const i=(y*s+x)*4,n=rr(-12,12);d.data[i]=74+n;d.data[i+1]=62+n;d.data[i+2]=44+n;d.data[i+3]=255*a*(0.75+Math.random()*.25)}}g.putImageData(d,0,0);speck(g,s,200,['#8d8270','#3b3226'],1,3)});
const pathT=tex(128,(g,s)=>{const d=g.createImageData(s,s);for(let y=0;y<s;y++){const e=1-Math.abs(y/(s-1)*2-1);for(let x=0;x<s;x++){const i=(y*s+x)*4,n=rr(-14,14),a=Math.max(0,Math.min(1,(e-.12+rr(-.12,.12))*1.8));d.data[i]=118+n;d.data[i+1]=98+n;d.data[i+2]=68+n;d.data[i+3]=a*210}}g.putImageData(d,0,0);speck(g,s,160,['#a8987a','#4a3d2a'],1,3)});
const grassT=tex(128,(g,s)=>{g.clearRect(0,0,s,s);for(let i=0;i<34;i++){const x=s/2+rr(-26,26),h=rr(.45,.98)*s,b=rr(-30,30);g.strokeStyle=`hsl(${rr(55,85)},${rr(22,40)}%,${rr(26,42)}%)`;g.lineWidth=rr(2,4.5);g.beginPath();g.moveTo(x,s);g.quadraticCurveTo(x+b*.3,s-h*.6,x+b,s-h);g.stroke()}});
const smokeT=tex(64,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(.5,'rgba(255,255,255,.3)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
const glowT=tex(64,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,236,190,1)');gr.addColorStop(.25,'rgba(255,200,120,.5)');gr.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
const flagT=tex(256,(g,s)=>{g.fillStyle='#4b5430';g.fillRect(0,0,s,s);speck(g,s,1200,['#414a28','#58623a'],1,3);g.strokeStyle='#c9b98c';g.lineWidth=10;g.strokeRect(10,10,s-20,s-20);
 g.fillStyle='#c9b98c';g.beginPath();g.arc(s/2,s/2+8,46,0,7);g.fill();g.fillStyle='#3a4224';g.beginPath();g.arc(s/2,s/2+8,38,0,7);g.fill();
 g.strokeStyle='#c9b98c';g.lineWidth=7;g.lineCap='round';[[-1],[1]].forEach(([k])=>{g.beginPath();g.moveTo(s/2+k*8,s/2+30);g.lineTo(s/2+k*14,s/2-4);g.lineTo(s/2+k*34,s/2-38);g.moveTo(s/2+k*20,s/2-14);g.lineTo(s/2+k*40,s/2-14);g.moveTo(s/2+k*27,s/2-26);g.lineTo(s/2+k*20,s/2-50);g.stroke()});
 g.fillStyle='#c9b98c';g.font='bold 30px Oswald,sans-serif';g.textAlign='center';g.fillText('PINECREST',s/2,s-32)});
function signT(txt,aspect,fs){return tex(512,(g,s)=>{planksSign(g,s);g.save();g.translate(s/2,s/2);g.scale(1,aspect);g.fillStyle='#e6d8b4';g.font=`bold ${fs}px Oswald,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,4);g.restore()})}
function planksSign(g,s){g.fillStyle='#4a3420';g.fillRect(0,0,s,s);for(let i=0;i<4;i++){g.fillStyle=`hsl(28,${rr(25,38)}%,${rr(20,28)}%)`;g.fillRect(0,i*s/4+1,s,s/4-2)}speck(g,s,400,['#2a1c10','#6a4c30'],1,3)}
const canvasT=tex(256,(g,s)=>{g.fillStyle='#8f8466';g.fillRect(0,0,s,s);speck(g,s,3000,['#7f7558','#9c9172','#857a5c'],1,3);g.strokeStyle='rgba(50,42,28,.45)';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*s/4,0);g.lineTo(i*s/4,s);g.stroke()}g.fillStyle='rgba(60,50,30,.18)';for(let i=0;i<6;i++){g.beginPath();g.arc(rr(0,s),rr(0,s),rr(10,30),0,7);g.fill()}},2,1);
const hayT=tex(128,(g,s)=>{g.fillStyle='#a8925a';g.fillRect(0,0,s,s);for(let i=0;i<500;i++){g.strokeStyle=`hsl(${rr(38,50)},${rr(35,55)}%,${rr(35,65)}%)`;g.lineWidth=1;const x=rr(0,s),y=rr(0,s);g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-10,10),y+rr(-3,3));g.stroke()}});
const targetT=tex(128,(g,s)=>{g.fillStyle='#d8cba6';g.fillRect(0,0,s,s);const c=['#d8cba6','#3b3226','#d8cba6','#6b5a3a','#d8cba6','#2a241b'];for(let i=0;i<6;i++){g.fillStyle=c[i];g.beginPath();g.arc(s/2,s/2,60-i*10,0,7);g.fill()}});
const paperT=tex(128,(g,s)=>{g.fillStyle='#d6cba8';g.fillRect(0,0,s,s);g.strokeStyle='rgba(60,50,30,.6)';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(rr(0,s),rr(0,s));g.bezierCurveTo(rr(0,s),rr(0,s),rr(0,s),rr(0,s),rr(0,s),rr(0,s));g.stroke()}g.fillStyle='rgba(120,90,50,.7)';for(let i=0;i<5;i++)g.fillRect(rr(10,s-10),rr(10,s-10),5,5)});

/* =====================================================================
   MATERIALS
   ===================================================================== */
const mWood=mats.wood,mCrate=mats.crate,mLog=mats.log,mDark=mats.dark,mTent=mats.tent;
const mBag=wmat(mats.bag,1,1),mRoof=wmat(mats.roof,1,1);
const mMason=M({map:masonT}),mTin=M({map:tinT,metalness:.35,roughness:.6,side:THREE.DoubleSide}),mPaint=M({map:paintT,metalness:.25,roughness:.65});
const mBark=M({map:barkT,roughness:.95}),mBark2=M({map:barkT,color:0xc9b8a0,roughness:.95});
const mMetal=M({color:0x3d403a,metalness:.55,roughness:.5}),mRope=M({color:0x9c8c68}),mBone=M({color:0xd9ceb2});
const mPine=M({color:0x1d3318,flatShading:true}),mPine2=M({color:0x284220,flatShading:true}),mLeaf=M({color:0x334a1f,flatShading:true});
const mRock=M({color:0x3f3b35,flatShading:true,roughness:.95}),mRock2=M({color:0x4b463e,flatShading:true,roughness:.95}),mMoss=M({color:0x34431f,flatShading:true});
const mGlass=M({color:0x1b2227,metalness:.6,roughness:.15}),mCoal=M({color:0x1a1410,roughness:1});
const mKhaki=M({map:canvasT,side:THREE.DoubleSide});
const mCanoe=M({color:0x2b4032,roughness:.55}),mBarrel=mats.barrel,mBarrelB=M({color:0x4a4f55,roughness:.5,metalness:.45}),mBarrelT=M({color:0x6a5a40,roughness:.6,metalness:.3});
const mHay=M({map:hayT}),mTarget=M({map:targetT}),mPaper=M({map:paperT}),mFlag=M({map:flagT,side:THREE.DoubleSide,roughness:.9});
const mGrass=M({map:grassT,alphaTest:.45,side:THREE.DoubleSide,roughness:1});
const mWater=M({map:waterT,color:0xa6baae,roughness:.1,metalness:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const mMud=M({map:mudT,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const mPath=M({map:pathT,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const mBulb=new THREE.MeshBasicMaterial({color:0xffd58a});
const mCloth1=M({color:0x7c7a62,side:THREE.DoubleSide}),mCloth2=M({color:0x9a8b6a,side:THREE.DoubleSide}),mCloth3=M({color:0x55603f,side:THREE.DoubleSide});

/* =====================================================================
   BUILDER: parts are merged per material (and per 13 m cell for solid
   parts, so raycasts stay cheap via bounding-box culling).
   ===================================================================== */
const G={},_o=new THREE.Object3D(),cols=[];
function col(x,z,w,d,y0,y1,sl){cols.push([x-w/2,x+w/2,z-d/2,z+d/2,y0,y1]);addCol(x,z,w,d,y0,y1,sl)}
function part(geo,mat,x,y,z,o={}){const solid=o.solid!==false,cast=o.cast!==false;
 const cell=solid?(Math.floor((x+26)/13)+'_'+Math.floor((z+26)/13)):'a',k=mat.uuid+(solid?'S':'n')+(cast?'c':'x')+cell;
 _o.position.set(x,y,z);_o.rotation.set(o.rx||0,o.ry||0,o.rz||0,o.order||'XYZ');_o.scale.set(o.sx||1,o.sy||1,o.sz||1);_o.updateMatrix();
 (G[k]||(G[k]={mat,solid,cast,list:[]})).list.push({geo,m:_o.matrix.clone(),uw:o.uw,us:o.us||1,vs:o.vs||1})}
function mergeList(list){let nv=0,ni=0;for(const p of list){const g=p.geo;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);let vo=0,io=0;
 const v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();
 for(const p of list){const g=p.geo,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;nm.getNormalMatrix(p.m);
  const uw=p.uw?(Array.isArray(p.uw)?p.uw:[p.uw,p.uw]):null;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(p.m);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
   const j=vo+i;pos[j*3]=v.x;pos[j*3+1]=v.y;pos[j*3+2]=v.z;nor[j*3]=n.x;nor[j*3+1]=n.y;nor[j*3+2]=n.z;
   if(uw){const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);let a,b;if(ay>=ax&&ay>=az){a=v.x;b=v.z}else if(ax>=az){a=v.z;b=v.y}else{a=v.x;b=v.y}uv[j*2]=a/uw[0];uv[j*2+1]=b/uw[1]}
   else if(U){uv[j*2]=U.getX(i)*p.us;uv[j*2+1]=U.getY(i)*p.vs}}
  if(g.index){for(let k=0;k<g.index.count;k++)idx[io+k]=g.index.getX(k)+vo;io+=g.index.count}else{for(let k=0;k<P.count;k++)idx[io+k]=vo+k;io+=P.count}
  vo+=P.count}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeBoundingBox();geo.computeBoundingSphere();return geo}
function flush(){for(const k in G){const gr=G[k];const m=put(mergeList(gr.list),gr.mat,0,0,0,{solid:gr.solid,cast:gr.cast});if(!gr.cast)m.castShadow=false}}

const BOX=new THREE.BoxGeometry(1,1,1),CY={};
const cylG=n=>CY[n]||(CY[n]=new THREE.CylinderGeometry(1,1,1,n));
const SPH=new THREE.SphereGeometry(1,8,6),SPH4=new THREE.SphereGeometry(1,6,4);
const ROCKS=[0,1,2,3].map(()=>{const g=new THREE.DodecahedronGeometry(1,0);const p=g.attributes.position;const seen={};for(let i=0;i<p.count;i++){const key=p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);if(!seen[key])seen[key]=[R(.78,1.15),R(.7,1),R(.78,1.15)];const s=seen[key];p.setXYZ(i,p.getX(i)*s[0],p.getY(i)*s[1],p.getZ(i)*s[2])}g.computeVertexNormals();return g});
const BUSH=[0,1,2].map(()=>{const g=new THREE.IcosahedronGeometry(1,1);const p=g.attributes.position;const seen={};for(let i=0;i<p.count;i++){const key=p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);if(!seen[key])seen[key]=R(.8,1.18);p.setXYZ(i,p.getX(i)*seen[key],p.getY(i)*seen[key]*.8,p.getZ(i)*seen[key])}g.computeVertexNormals();return g});
const CONE6=new THREE.ConeGeometry(1,1,7),CONE4=new THREE.ConeGeometry(1,1,4,1);

// y is the bottom for blk; auto collider when solid and not rotated
function blk(w,h,d,x,y,z,mat,o={}){part(BOX,mat,x,y+h/2,z,Object.assign({uw:1.6},o,{sx:w,sy:h,sz:d}));if(o.col!==false&&o.solid!==false&&!o.rx&&!o.ry&&!o.rz)col(x,z,w,d,y,y+h)}
// centre-positioned cylinder
function cyl(r,h,x,y,z,mat,o={}){part(cylG(o.n||10),mat,x,y,z,Object.assign({},o,{sx:r,sy:h,sz:r}))}
function rock(x,y,z,s,o={}){part(ROCKS[o.v!=null?o.v:(rand()*4|0)],o.mat||(rand()<.5?mRock:mRock2),x,y,z,Object.assign({ry:rand()*6,sx:s*(o.ax||1),sy:s*(o.ay||.75),sz:s*(o.az||1)},o))}
// log between two points (visual)
function beam(x0,y0,z0,x1,y1,z1,r,mat,o={}){const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L));const e=new THREE.Euler().setFromQuaternion(q,'XYZ');
 part(cylG(o.n||6),mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Object.assign({},o,{rx:e.x,ry:e.y,rz:e.z,sx:r,sy:L,sz:r}))}
function crate(x,z,stack=1,s=1.3,o={}){for(let i=0;i<stack;i++)part(BOX,mCrate,x+(i?R(-.04,.04):0),i*s+s/2,z+(i?R(-.04,.04):0),{sx:s,sy:s,sz:s,ry:(o.rot!==false&&i)?R(-.06,.06):0});col(x,z,s,s,0,stack*s)}
function barrel(x,z,m,o={}){const mt=m||[mBarrel,mBarrelB,mBarrelT][rand()*3|0];cyl(.45,1.15,x,.575,z,mt,{n:14});[.18,.97].forEach(y=>cyl(.465,.05,x,y,z,mMetal,{n:14,solid:false}));cyl(.38,.02,x,1.16,z,mDark,{n:14,solid:false});if(o.col!==false)col(x,z,.9,.9,0,1.15)}
function bags(x,z,len,alongX,h=1.15){const w=alongX?len:.8,d=alongX?.8:len;
 part(BOX,mBag,x,(h-.18)/2,z,{sx:w,sy:h-.18,sz:d,uw:[2.4,1.2]});
 part(BOX,mBag,x,h-.1,z,{sx:alongX?len-.1:.62,sy:.2,sz:alongX?.62:len-.1,uw:[2.4,1.2]});
 // bulging bag ends on top row
 const n=Math.max(2,Math.round(len/.62));for(let i=0;i<n;i++){const t=(i+.5)/n-.5;const px=alongX?x+t*len:x,pz=alongX?z:z+t*len;part(SPH4,mBag,px,h-.1,pz,{sx:alongX?.3:.36,sy:.12,sz:alongX?.36:.3,uw:[2.4,1.2],solid:false})}
 col(x,z,w,d,0,h)}
// stack of firewood cord, along x or z (end grain visible)
function cord(x,z,len,depth,h,alongX){blk(alongX?len:depth,h,alongX?depth:len,x,0,z,mDark,{solid:true,uw:2});
 const r=.12,nr=Math.floor(h/(r*2)),nc=Math.floor(len/(r*2));
 for(let a=0;a<nr;a++)for(let b=0;b<nc;b++){if(rand()<.08)continue;const u=-len/2+r+b*2*r+(a%2)*r*.6,y=r+a*2*r;if(u>len/2-r)continue;const rad=r*R(.8,1.05);
  if(alongX){cyl(rad,depth+.06,x+u,y,z,rand()<.5?mBark:mBark2,{n:7,rx:PI/2,solid:false,cast:false})}else{cyl(rad,depth+.06,x,y,z+u,rand()<.5?mBark:mBark2,{n:7,rz:PI/2,solid:false,cast:false})}}}
function tree(x,z,s,o={}){cyl(.42*s,6.5*s,x,3.25*s,z,mBark,{n:9,us:2,vs:3});rock(x,0,z,.75*s,{mat:mMoss,ay:.35,solid:false});
 const L=[[3.1,4.2,3.6],[2.5,3.6,5.6],[1.8,3,7.4],[1.1,2.4,9]];L.forEach(([r,h,y],i)=>part(CONE6,i%2?mPine2:mPine,x+R(-.15,.15),y*s,z+R(-.15,.15),{sx:r*s*R(.9,1.1),sy:h*s,sz:r*s*R(.9,1.1),ry:rand()*6,solid:false}));
 col(x,z,.9*s,.9*s,0,8*s)}
function lantern(x,y,z,glow){blk(.22,.04,.22,x,y+.32,z,mDark,{solid:false,col:false,uw:0});blk(.2,.04,.2,x,y,z,mDark,{solid:false,col:false,uw:0});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>cyl(.012,.3,x+a*.09,y+.17,z+b*.09,mDark,{n:4,solid:false,cast:false}));
 cyl(.06,.22,x,y+.15,z,mBulb,{n:8,solid:false,cast:false});cyl(.008,.25,x,y+.48,z,mDark,{n:3,solid:false,cast:false});glows.push(x,y+.16,z)}
const glows=[];

/* =====================================================================
   GROUND, FENCE, FOREST
   ===================================================================== */
put(new THREE.PlaneGeometry(260,260),mats.ground,0,0,0,{rx:-PI/2,cast:false});
// perimeter fence (4 solid boxes, kept from the original) + posts, rails, palisade tips
const fm=wmat(mats.wood,13,1);
[[0,-F,52.8,.4],[0,F,52.8,.4],[-F,0,.4,52.8],[F,0,.4,52.8]].forEach(([x,z,w,d])=>{box(w,2.8,d,x,0,z,fm)});
for(let i=-F;i<=F+.01;i+=3.25){[[i,-F],[i,F],[-F,i],[F,i]].forEach(([x,z])=>{cyl(.2,3.4,x,1.7,z,mBark,{n:7,solid:false});part(CONE6,mBark,x,3.55,z,{sx:.2,sy:.3,sz:.2,solid:false})})}
[[-F,1],[F,1],[-F,0],[F,0]].forEach(([c,ax],i)=>{for(const y of [.6,2.45]){if(ax)cyl(.09,52.4,c+(c>0?-.26:.26),y,0,mLog,{n:6,rx:PI/2,solid:false});else cyl(.09,52.4,0,y,c+(c>0?-.26:.26),mLog,{n:6,rz:PI/2,solid:false})}});
// forest outside the fence (instanced)
{const o=new THREE.Object3D();const n=190;
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.42,4,6),mBark,n),lv1=new THREE.InstancedMesh(new THREE.ConeGeometry(2.7,5,7),mPine,n),lv2=new THREE.InstancedMesh(new THREE.ConeGeometry(2,4.2,7),mPine2,n),lv3=new THREE.InstancedMesh(new THREE.ConeGeometry(1.2,3,7),mPine,n);
 for(let i=0;i<n;i++){let a=rand()*PI*2,r=i<70?R(29.5,40):R(40,95);let x=Math.cos(a)*r,z=Math.sin(a)*r;const s=R(.85,1.8);
  o.rotation.set(0,rand()*6,0);o.scale.set(s,s,s);o.position.set(x,2*s,z);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);
  o.position.y=5.2*s;o.updateMatrix();lv1.setMatrixAt(i,o.matrix);o.position.y=7.6*s;o.updateMatrix();lv2.setMatrixAt(i,o.matrix);o.position.y=9.6*s;o.updateMatrix();lv3.setMatrixAt(i,o.matrix)}
 [trunk,lv1,lv2,lv3].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)});
 const nb=110,bush=new THREE.InstancedMesh(BUSH[0],mLeaf,nb);for(let i=0;i<nb;i++){const side=i%4,t=R(-29,29),d=R(27,30);const x=side===0?t:side===1?t:side===2?d:-d,z=side===0?d:side===1?-d:t;const s=R(.9,2);o.position.set(x,s*.35,z);o.scale.set(s*R(1,1.6),s,s*R(1,1.6));o.rotation.set(0,rand()*6,0);o.updateMatrix();bush.setMatrixAt(i,o.matrix)}
 bush.castShadow=true;bush.receiveShadow=true;scene.add(bush);}

/* =====================================================================
   CREEK + DIRT PATHS (flat ribbons on the ground)
   ===================================================================== */
function ribbon(pts,width,uLen,y,mat,o={}){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],y,p[1])));const N=Math.max(8,Math.round(curve.getLength()/.5));const P=curve.getSpacedPoints(N);
 const pos=[],uv=[],nor=[],idx=[];let acc=0;for(let i=0;i<=N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;if(i)acc+=P[i].distanceTo(P[i-1]);
  const w=width*(o.wob?1+Math.sin(i*.7)*.12+Math.sin(i*.23)*.1:1)/2;pos.push(P[i].x-tz*w,y,P[i].z+tx*w,P[i].x+tz*w,y,P[i].z-tx*w);nor.push(0,1,0,0,1,0);uv.push(acc/uLen,0,acc/uLen,1);
  if(i<N){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=put(g,mat,0,0,0,{solid:false,cast:false});m.castShadow=false;m.renderOrder=o.ro||0;return {curve,P}}
const creekPts=[[31,7.6],[26,9.6],[21.5,11.3],[18.2,12],[13.8,12],[11.2,13.8],[9.6,17.5],[8.8,21.5],[8.4,26],[8.2,31]];
ribbon(creekPts,4.0,3,.012,mMud,{wob:1,ro:1});
const creek=ribbon(creekPts,2.2,4,.02,mWater,{wob:1});
onFrame(t=>{waterT.offset.x=-t*.00012});
function creekDist(x,z){let d=1e9;for(const p of creek.P){const q=(p.x-x)**2+(p.z-z)**2;if(q<d)d=q}return Math.sqrt(d)}
[[[0,-2.6],[.6,-8],[-.4,-12],[0,-15.3]],[[0,2.6],[-.6,8],[-2,12.5],[-.5,15.5]],[[-2.4,2],[-7,6],[-11,11],[-15,14.5],[-17,17]],[[2.2,-2.2],[7,-5.5],[11,-10],[14.5,-14.5]],
 [[-2.6,-.5],[-8,-1],[-13,.3],[-16.5,0]],[[2.7,.4],[9,2.5],[13.5,5],[15.9,9.5],[16,14.5]],[[-2.2,-2],[-6.5,-6],[-11,-10.5],[-15,-10.4],[-20,-10.4]],[[16,14.5],[18.5,17.5],[20.5,20]],[[-5,-16],[-9,-18],[-11,-22.5]]]
 .forEach(p=>ribbon(p,1.9,3,.008,mPath,{wob:1,ro:0}));

/* =====================================================================
   FIRE (centre)
   ===================================================================== */
const fire={};
{for(let i=0;i<13;i++){const a=i/13*PI*2;rock(Math.cos(a)*.95,.1,Math.sin(a)*.95,.27,{solid:false})}
 col(0,0,2.2,2.2,0,.55);
 cyl(.75,.04,0,.02,0,mCoal,{n:12,solid:false,cast:false});
 for(let i=0;i<5;i++){const a=i/5*PI*2+.3;beam(Math.cos(a)*.62,.05,Math.sin(a)*.62,Math.cos(a)*.06,.62,Math.sin(a)*.06,.07,mBark,{n:6,solid:false})}
 // cooking tripod + pot
 [0,1,2].forEach(i=>{const a=i/3*PI*2+.5;beam(Math.cos(a)*1.05,0,Math.sin(a)*1.05,0,1.75,0,.035,mLog,{n:5,solid:false})});
 cyl(.004,.55,0,1.45,0,mDark,{n:3,solid:false,cast:false});cyl(.2,.24,0,1.08,0,mMetal,{n:10,solid:false});
 // seating: two log benches (step-up height) + stumps
 [[0,-2.85,1],[-2.85,.3,0]].forEach(([x,z,ax])=>{if(ax)cyl(.2,2.1,x,.3,z,mBark,{n:8,rz:PI/2,solid:true});else cyl(.2,2.1,x,.3,z,mBark,{n:8,rx:PI/2,solid:true});
  [-.75,.75].forEach(s=>blk(.3,.14,.3,ax?x+s:x,0,ax?z:z+s,mLog,{solid:false,col:false}));col(x,z,ax?2.1:.42,ax?.42:2.1,0,.4)});
 [[2.25,1.95],[1.3,2.65],[2.7,-1.2]].forEach(([x,z])=>{cyl(.27,.4,x,.2,z,mBark,{n:9});cyl(.25,.01,x,.405,z,M({color:0xb39468}),{n:9,solid:false,cast:false});col(x,z,.5,.5,0,.4)});
 const fmat=new THREE.MeshBasicMaterial({color:0xffa548,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false});
 const fcore=new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false});
 const cg=new THREE.ConeGeometry(.25,1,7,1,true);cg.translate(0,.5,0);
 fire.flames=[];for(let i=0;i<6;i++){const f=new THREE.Mesh(cg,i<4?fmat:fcore);const a=i/4*PI*2;f.position.set(i<4?Math.cos(a)*.2:0,.12,i<4?Math.sin(a)*.2:0);if(i>=4)f.scale.set(.6,.7,.6);scene.add(f);fire.flames.push(f)}
 fire.light=new THREE.PointLight(0xff9a40,2.3,15,1.6);fire.light.position.set(0,1.3,0);scene.add(fire.light);
 // smoke column
 const smk=[];for(let i=0;i<10;i++){const sm=new THREE.SpriteMaterial({map:smokeT,color:0x9a948a,transparent:true,opacity:0,depthWrite:false});const sp=new THREE.Sprite(sm);scene.add(sp);smk.push({sp,ph:i/10})}
 // embers
 const EN=36,eg=new THREE.BufferGeometry(),ep=new Float32Array(EN*3),eSeed=[];for(let i=0;i<EN;i++)eSeed.push([Math.random(),Math.random()*6.28,Math.random()*.4+.15]);eg.setAttribute('position',new THREE.BufferAttribute(ep,3));
 const ember=new THREE.Points(eg,new THREE.PointsMaterial({color:0xffb050,size:.07,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));ember.frustumCulled=false;scene.add(ember);
 onFrame(t=>{const fl=1+Math.sin(t*.023)*.12+Math.sin(t*.051)*.08+Math.sin(t*.0137)*.05;fire.light.intensity=2.3*fl;
  fire.flames.forEach((f,i)=>{const k=i<4?1:.65;f.scale.set(k*(.9+.15*Math.sin(t*.013+i)),k*fl*(.75+.4*Math.sin(t*.01+i*2)),k*(.9+.15*Math.cos(t*.011+i)));f.rotation.y=t*.002*(i+1)});
  for(const s of smk){const p=((t*.00011+s.ph)%1);s.sp.position.set(Math.sin(p*5+s.ph*9)*.3+p*1.6,1.5+p*7,Math.cos(p*4+s.ph*7)*.3+p*.8);const sc=.6+p*3.4;s.sp.scale.set(sc,sc,1);s.sp.material.opacity=Math.min(p*5,1)*(1-p)*.42;s.sp.material.rotation=p*2+s.ph*6}
  for(let i=0;i<EN;i++){const e=eSeed[i];const p=(t*.00035*e[2]*2+e[0])%1;ep[i*3]=Math.sin(e[1]+p*6)*(.15+p*.6);ep[i*3+1]=.4+p*3.2;ep[i*3+2]=Math.cos(e[1]+p*5)*(.15+p*.6)}eg.attributes.position.needsUpdate=true;ember.material.opacity=.9});}
// plaza dressing that breaks sightlines across the fire: notice board, windbreak, split rock, firewood cord
{const x=-.8,z=-4.4;[-1.05,1.05].forEach(d=>{cyl(.08,2.3,x+d,1.15,z,mBark,{n:6});col(x+d,z,.16,.16,0,2.3)});blk(2.2,1.3,.08,x,.75,z,mWood,{uw:1.2});part(BOX,mTin,x,2.15,z,{sx:2.5,sy:.04,sz:.5,rx:-.2,uw:[1,1],solid:false});
 [[-.5,1.5,.5,.6],[.25,1.35,.6,.45],[.7,1.65,.35,.4],[-.1,1.05,.45,.3]].forEach(([dx,y,w,h])=>blk(w,h,.01,x+dx,y-h/2,z+.05,mPaper,{solid:false,col:false,uw:0}));}
{const x=1.2,z=4.5;[-1.3,0,1.3].forEach(d=>{cyl(.06,2.1,x+d,1.05,z,mLog,{n:5});});blk(2.7,1.55,.04,x,.3,z,mKhaki,{uw:0,col:false});col(x,z,2.7,.2,.3,1.85);[-1.3,1.3].forEach(d=>col(x+d,z,.14,.14,0,2.1));
 [-1,1].forEach(s=>beam(x+s*1.3,2.0,z,x+s*1.9,0,z+.9,.01,mRope,{n:3,solid:false,cast:false}));}
rock(9.8,-.1,4.2,1.35,{v:3,ay:1.45,ax:1.1});col(9.8,4.2,2.3,2.2,0,1.85);rock(8.6,0,5.4,.45,{solid:false});rock(11.1,0,3.3,.35,{solid:false});
cord(-4.8,-.3,2.2,.8,1.75,false);
crate(5.1,-2.9,2,1.05);crate(6.35,6.35,2,1.1);cord(-16.5,-22.2,3,.8,1.8,true);crate(-6.4,-6.4,2,1.1);barrel(-6.9,-5.0);crate(-1.8,7.1,2,1);crate(-6.6,5.9,2,1.1);crate(-10.6,-11.6,2,1.2);crate(-14.2,-7.8,2,1.15);crate(19.6,-8.3,2,1.2);
rock(12.2,-.1,9.4,1.05,{v:2,ay:1.75});col(12.2,9.4,1.8,1.8,0,1.75);
// NW corner boulder pile (kills the corner perch)
rock(-24.3,-.2,-24.2,1.7,{v:0,ay:1.2,ax:1.1});rock(-22.6,-.1,-24.9,1.0,{v:1,ay:1.1});rock(-24.9,-.1,-22.4,.9,{v:2,ay:1.2});col(-24.2,-24.2,3.2,3.2,0,1.9);col(-22.6,-24.9,1.6,1.6,0,1.0);col(-24.9,-22.4,1.6,1.6,0,1.0);crate(17.2,-6.3,2,1.2);crate(-6.6,14,2,1.1);
// string-light poles around the fire
const poles=[[5.5,-5.5],[-5.5,-5.5],[-5.5,5.5],[5.5,5.5]];
poles.forEach(([x,z])=>{cyl(.1,3.5,x,1.75,z,mBark,{n:7});blk(.5,.08,.08,x,3.25,z,mLog,{solid:false,col:false});col(x,z,.22,.22,0,3.5)});

/* =====================================================================
   LODGE (north)  x -5..5, z -23..-17
   ===================================================================== */
{const cz=-20,H=3,T=.3;
 // log wall segment: horizontal logs, solid core; dir 'x' runs along x at fixed z
 function logWall(ax,c,a0,a1,y0,y1,ext){const L=a1-a0,m=(a0+a1)/2;if(ax==='x')blk(L,y1-y0,.24,m,y0,c,mDark,{uw:2});else blk(.24,y1-y0,L,c,y0,m,mDark,{uw:2});
  for(let y=y0+.15,i=0;y<y1-.05;y+=.3,i++){const e=ext?.35:0,LL=L+e*2,mt=i%2?mBark:mBark2;if(ax==='x')cyl(.165,LL,m,y,c,mt,{n:8,rz:PI/2,us:2,vs:LL/1.6});else cyl(.165,LL,c,y,m,mt,{n:8,rx:PI/2,us:2,vs:LL/1.6})}}
 logWall('x',-22.85,-5,5,0,H,1);
 // west wall with window (z -21.2..-19.6)
 logWall('z',-4.85,-23,-21.2,0,H,1);logWall('z',-4.85,-19.6,-17,0,H,1);logWall('z',-4.85,-21.2,-19.6,0,1,0);logWall('z',-4.85,-21.2,-19.6,2.1,H,0);
 // east wall with 1.8 m door (z -20.9..-19.1)
 logWall('z',4.85,-23,-20.9,0,H,1);logWall('z',4.85,-19.1,-17,0,H,1);logWall('z',4.85,-20.9,-19.1,2.25,H,0);
 // front wall: windows x -4..-2.4 and 2.4..4, door -1..1
 logWall('x',-17.15,-5,-4,0,H,1);logWall('x',-17.15,-2.4,-1,0,H,0);logWall('x',-17.15,1,2.4,0,H,0);logWall('x',-17.15,4,5,0,H,1);
 [[-3.2],[3.2]].forEach(([x])=>{logWall('x',-17.15,x-.8,x+.8,0,1,0);logWall('x',-17.15,x-.8,x+.8,2.1,H,0)});logWall('x',-17.15,-1,1,2.3,H,0);
 // window frames + open shutters
 [[-3.2,-17.15,1],[3.2,-17.15,1],[-4.85,-20.4,0]].forEach(([x,z,ax])=>{const w=ax?1.6:1.6;
  if(ax){blk(w+.2,.08,.42,x,.98,z,mWood,{solid:false,col:false});blk(w+.2,.1,.36,x,2.06,z,mWood,{solid:false,col:false});[-1,1].forEach(s=>blk(.08,1.15,.04,x+s*(w/2+.42),1,z+.24,mWood,{solid:false,col:false,ry:s*.5}))}
  else{blk(.42,.08,w+.2,x,.98,z,mWood,{solid:false,col:false});blk(.36,.1,w+.2,x,2.06,z,mWood,{solid:false,col:false});[-1,1].forEach(s=>blk(.04,1.15,.08,x-.24,1,z+s*(w/2+.42),mWood,{solid:false,col:false,ry:s*.5}))}});
 // door frames
 blk(2.2,.12,.4,0,2.24,-17.15,mWood,{solid:false,col:false});blk(.4,.12,2,4.85,2.2,-20,mWood,{solid:false,col:false});
 // gable roof (ridge along x)
 const rise=1.6,half=3.6,sl=Math.hypot(half,rise),ang=Math.atan2(rise,half);
 [-1,1].forEach(s=>{part(BOX,mRoof,0,H+rise/2+.08,cz+s*half/2,{sx:11.2,sy:.16,sz:sl+.1,rx:s*ang,uw:[1.6,1.6]});part(BOX,mWood,0,H+rise/2,cz+s*half/2,{sx:11,sy:.06,sz:sl,rx:s*ang,uw:2,solid:false})});
 cyl(.16,11.4,0,H+rise+.08,cz,mBark,{n:8,rz:PI/2});
 const sh=new THREE.Shape();sh.moveTo(-3,0);sh.lineTo(3,0);sh.lineTo(0,rise*.83*1.0);sh.closePath();const gg=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});
 [-4.95,4.75].forEach(x=>part(gg,mWood,x,H,cz,{ry:PI/2,uw:1.4}));
 col(0,cz,11.2,7.4,H,H+rise,'x');
 // chimney (stone) at back-left, inside hearth
 blk(1.5,1,1,-3.7,0,-22.2,mMason,{uw:1.2});blk(1,4.2,.8,-3.7,1,-22.45,mMason,{uw:1.2});blk(1.2,.15,1,-3.7,5.2,-22.45,mMason,{solid:false,col:false});
 blk(.8,.55,.1,-3.7,.1,-21.69,mCoal,{solid:false,col:false});
 // porch deck, posts, roof
 blk(11,.25,2,0,0,-16,mWood,{uw:[2,2]});[-5.3,-1.5,1.5,5.3].forEach(x=>{cyl(.1,2.7,x,1.6,-15.15,mBark,{n:7});col(x,-15.15,.2,.2,0,2.95)});
 part(BOX,mTin,0,3.02,-16.05,{sx:11.6,sy:.06,sz:2.6,rx:-.12,uw:[1,1]});col(0,-16.05,11.6,2.6,2.9,3.1);
 cyl(.09,11,0,2.88,-15.15,mLog,{n:6,rz:PI/2});
 // porch railing (low, between posts at the ends)
 [[-3.4,-15.12],[3.4,-15.12]].forEach(([x,z])=>{blk(3.6,.08,.08,x,.95,z,mWood,{solid:false,col:false});blk(3.6,.08,.08,x,.55,z,mWood,{solid:false,col:false});col(x,z,3.6,.12,0,1.0)});
 // interior
 blk(2.2,.12,.9,3.6,.55,-22.25,mWood,{col:false});blk(2.2,.12,.9,3.6,1.45,-22.25,mWood,{col:false});[[2.55,-22.65],[4.65,-22.65],[2.55,-21.85],[4.65,-21.85]].forEach(([x,z])=>blk(.1,1.7,.1,x,0,z,mLog,{col:false}));col(3.6,-22.25,2.2,.9,0,1.7);
 blk(2,.2,.85,3.6,.67,-22.25,mCloth3,{solid:false,col:false});blk(2,.2,.85,3.6,1.57,-22.25,mCloth1,{solid:false,col:false});
 blk(1.6,.08,.9,1.3,.74,-19.9,mWood);[[.6,-20.25],[2,-20.25],[.6,-19.55],[2,-19.55]].forEach(([x,z])=>blk(.08,.74,.08,x,0,z,mLog,{col:false}));col(1.3,-19.9,1.6,.9,0,.82);
 blk(.5,.08,.5,1.3,.82,-19.9,mPaper,{solid:false,col:false,uw:0});lantern(1.6,.82,-19.75);
 crate(-4.05,-18.0,1,1);crate(-4.0,-19.05,1,.8);
 // gun rack + map on back wall, antlers over the front door
 blk(1.4,.06,.08,0.2,1.7,-22.62,mWood,{solid:false,col:false});[-.3,.1,.5].forEach(x=>beam(x,1.0,-22.6,x+.05,2.0,-22.6,.025,mDark,{n:4,solid:false}));
 blk(1.1,.8,.02,-1.6,1.3,-22.66,mPaper,{solid:false,col:false,uw:0});
 blk(.3,.35,.1,0,2.55,-16.9,mWood,{solid:false,col:false});[-1,1].forEach(s=>{beam(s*.08,2.75,-16.85,s*.45,3.05,-16.8,.025,mBone,{solid:false});beam(s*.3,2.93,-16.82,s*.35,3.2,-16.8,.02,mBone,{solid:false});beam(s*.4,3.0,-16.81,s*.6,3.15,-16.8,.02,mBone,{solid:false})});
 // sign
 put(new THREE.PlaneGeometry(2.6,.55),M({map:signT('PINECREST LODGE',4.7,62)}),0,2.62,-14.98,{solid:false,cast:false});
 // porch lantern = the 2nd point light
 lantern(0,2.35,-15.6);const pl=new THREE.PointLight(0xffb468,1.1,9,1.8);pl.position.set(0,2.4,-15.4);scene.add(pl);
 onFrame(t=>{pl.intensity=1.1+Math.sin(t*.017)*.06});
 // side props: firewood west, rain barrel east, bench on porch
 cord(-5.75,-20.6,3,.8,1.2,false);barrel(5.6,-22.3,mBarrelT);blk(1.6,.1,.4,-3.2,.65,-15.6,mWood,{col:false});[[-3.9,-15.6],[-2.5,-15.6]].forEach(([x,z])=>blk(.12,.4,.36,x,.25,z,mWood,{col:false}));
}
// woodshed (north spoke)
{cord(0,-10.3,3.2,1.1,1.7,true);
 [[-1.75,-11],[1.75,-11],[-1.75,-9.1],[1.75,-9.1]].forEach(([x,z],i)=>{cyl(.08,i<2?2.6:2.2,x,i<2?1.3:1.1,z,mBark,{n:6});col(x,z,.16,.16,0,i<2?2.6:2.2)});
 part(BOX,mTin,0,2.45,-10.05,{sx:4,sy:.05,sz:2.6,rx:.17,uw:[1,1]});col(0,-10.05,4,2.6,2.2,2.65);
 cyl(.3,.45,2.75,.225,-8.8,mBark,{n:9});col(2.75,-8.8,.6,.6,0,.45);beam(2.75,.45,-8.8,2.95,1.1,-8.55,.03,mLog,{n:5,solid:false});blk(.06,.18,.22,2.98,1.02,-8.52,mMetal,{solid:false,col:false,uw:0});}
// outhouse (NW of lodge) - door faces south
{const x=-12,z=-24.3;blk(1.5,2.3,.1,x,0,z-.7,mWood,{uw:1});blk(.1,2.3,1.5,x-.7,0,z,mWood,{uw:1});blk(.1,2.3,1.5,x+.7,0,z,mWood,{uw:1});blk(1.5,2.3,.06,x,0,z+.72,mWood,{uw:1,col:false});
 col(x,z,1.5,1.5,0,2.4);part(BOX,mTin,x,2.42,z,{sx:1.8,sy:.06,sz:1.9,rx:-.15,uw:[1,1]});
 put(new THREE.CircleGeometry(.09,10,PI*.25,PI*1.5),mDark,x,1.9,z+.76,{solid:false,cast:false});}
// crate stacks blocking the north fence lane
crate(7.2,-25.0,2);crate(8.5,-25.1,1,1.1);

/* =====================================================================
   TRENCH (north-west) + MORTAR PIT
   ===================================================================== */
bags(-21.3,-8.8,4.6,true,1.2);bags(-18.7,-11.8,7.4,true,1.2);bags(-14.6,-14.6,4.8,false,1.2);bags(-17.8,-17,5.2,false,1.2);
bags(-22,-20.8,3.6,true,1.0);bags(-23.4,-19,2.8,false,1.0);
// dugout tin roof over the first trench lane
[[-22.4,-8.8],[-19.6,-8.8],[-22.4,-11.8],[-19.6,-11.8]].forEach(([x,z])=>cyl(.07,1,x,1.7,z,mLog,{n:6,solid:false}));
part(BOX,mTin,-21,2.2,-10.3,{sx:3.2,sy:.05,sz:3.8,rz:.05,uw:[1,1]});col(-21,-10.3,3.2,3.8,2.15,2.3);
[[-21.8,-10.3],[-20.2,-10.3]].forEach(([x,z])=>beam(x,2.17,z-1.9,x,2.17,z+1.9,.06,mLog,{solid:false}));
lantern(-21,1.75,-10.3);
blk(.7,.45,.45,-20.2,0,-9.43,mPaint,{uw:0});blk(.6,.02,.4,-20.2,.45,-9.43,mMetal,{solid:false,col:false});
// mortar in the pit
{const x=-21.6,z=-18.8;cyl(.4,.12,x,.06,z,mMetal,{n:10,solid:false});beam(x,.1,z,x+.45,1.35,z+.35,.08,mMetal,{n:8,solid:false});beam(x+.2,.1,z-.35,x+.3,.8,z+.15,.025,mMetal,{n:4,solid:false});beam(x+.2,.1,z+.5,x+.3,.8,z+.25,.025,mMetal,{n:4,solid:false});
 crate(-22.5,-17.5,1,.75);crate(-21.75,-17.2,1,.75);}
// czech hedgehogs (visual steel crosses, axis-aligned collider)
[[-12.6,-17.4],[-24.4,-14.2]].forEach(([x,z])=>{for(let i=0;i<3;i++){const e=[[PI/4,0,0],[0,0,PI/4],[0,PI/2,PI/4]][i];part(BOX,mMetal,x,.62,z,{sx:.14,sy:1.5,sz:.14,rx:e[0]+(i===0?0:0),ry:e[1],rz:e[2]+(i===0?0:0)})}part(BOX,mMetal,x,.62,z,{sx:1.5,sy:.14,sz:.14,ry:PI/4});col(x,z,1.1,1.1,0,1.1)});
// big pine + fallen log + rocks
tree(-9,-8.5,1.15);
cyl(.42,4.4,-10.6,.42,-6.1,mBark,{n:9,rz:PI/2,us:2,vs:3});cyl(.4,.02,-12.81,.42,-6.1,M({color:0xa88a60}),{n:9,rz:PI/2,solid:false});col(-10.6,-6.1,4.4,.84,0,.84);
rock(-7.4,0,-9.9,.75,{v:1});col(-7.4,-9.9,1.3,1.3,0,.75);rock(-8.1,0,-10.6,.4,{solid:false});
crate(-12.4,-5,2);bags(-12.6,-2.6,2.4,false);

/* =====================================================================
   RUINS (west) - broken stone farmhouse
   ===================================================================== */
{function ruin(ax,c,a0,a1,h0,h1){const n=Math.max(1,Math.round((a1-a0)/.7)),w=(a1-a0)/n;for(let i=0;i<n;i++){const t=(i+.5)/n,h=Math.max(.5,h0+(h1-h0)*t+R(-.35,.35)),m=a0+w*(i+.5);
  if(ax==='x')blk(w+.01,h,.6,m,0,c,mMason,{uw:1.4});else blk(.6,h,w+.01,c,0,m,mMason,{uw:1.4});
  if(rand()<.35){const y=h+.1,mm=m+R(-.15,.15);if(ax==='x')blk(R(.25,.45),.2,.5,mm,h,c,mMason,{uw:1.4,col:false,solid:false});else blk(.5,.2,R(.25,.45),c,h,mm,mMason,{uw:1.4,col:false,solid:false})}}}
 ruin('z',-23.2,-4,-1.4,2.4,2.8);ruin('z',-23.2,-1.4,.4,1.05,1.15);ruin('z',-23.2,.4,4,2.2,1.4);
 ruin('x',-3.7,-22.9,-19.6,2.9,2.2);ruin('x',-3.7,-17.6,-15.5,1.3,.9);
 ruin('x',3.7,-22.9,-20.9,1.6,1.2);ruin('x',3.7,-18.9,-15.5,2.5,1.8);
 ruin('z',-15.8,-3.4,-1.5,1.0,.8);ruin('z',-15.8,1.3,3.4,2.0,2.4);
 // chimney stack
 blk(1.2,4.8,1.2,-22.4,0,-2.9,mMason,{uw:1.2});blk(1.4,.2,1.4,-22.4,4.8,-2.9,mMason,{solid:false,col:false});
 blk(.7,.6,.15,-22.4,.1,-2.25,mCoal,{solid:false,col:false});
 // rubble heaps (step-up height) + fallen beams + debris
 [[-20.3,1.6,1.7,1.2],[-17.8,-1.9,1.3,1]].forEach(([x,z,w,d])=>{col(x,z,w,d,0,.35);for(let i=0;i<7;i++)rock(x+R(-w/2,w/2)*.8,.05,z+R(-d/2,d/2)*.8,R(.2,.42),{solid:false,mat:mRock2})});
 beam(-21.6,.18,-1.2,-18.4,.15,.9,.14,mBark,{n:7,solid:false});beam(-19.5,.12,2.6,-17,.5,1.6,.12,mBark,{n:7,solid:false});
 for(let i=0;i<16;i++)rock(R(-25,-14.5),0,R(-5,5),R(.12,.3),{solid:false,mat:mRock2});
 // ivy patches
 [[-23.52,-2.4,1],[-23.52,2.1,1],[-20.5,-4.03,0],[-17,4.03,0]].forEach(([x,z,side])=>part(BUSH[1],mLeaf,x,.9,z,{sx:side?.25:1.1,sy:.9,sz:side?1.1:.25,solid:false}));
 crate(-20.8,-.2,1,1.1);
}
// approach cover: west crates + bags, crate in the west fence lane
crate(-8.2,0,2);crate(-8.3,-1.5,1,1.1);bags(-8,2.6,3,false);
crate(-24.9,-6.6,2);crate(-11.5,5.3,2);bags(-13.7,6.4,2.8,true);

/* =====================================================================
   TENTS (south-west) + FLAG + ARCHERY
   ===================================================================== */
{function tent(x,z,alongX,r,mat){const len=4.5,w=r*Math.sqrt(3),h=r*1.5;
  part(cylG(3),mat,x,r/2,z,{sx:r,sy:len,sz:r,rx:-PI/2,ry:alongX?PI/2:0,order:'YXZ',us:2,vs:1});
  // dark door triangle + rolled flaps at front
  const fz=len/2+.01,dx=alongX?fz:0,dz=alongX?0:fz;const tri=new THREE.Shape();tri.moveTo(-.55,0);tri.lineTo(.55,0);tri.lineTo(0,h*.72);tri.closePath();
  part(new THREE.ShapeGeometry(tri),mDark,x+dx,0,z+dz,{ry:alongX?PI/2:0,solid:false,cast:false});
  [-1,1].forEach(s=>cyl(.09,h*.8,x+dx+(alongX?.03:s*.6),h*.4,z+dz+(alongX?s*.6:.03),mat,{n:6,solid:false,rz:alongX?0:s*.35,rx:alongX?-s*.35:0}));
  // ridge poles + guy ropes + stakes
  [-1,1].forEach(s=>{const px=x+(alongX?s*(len/2+.08):0),pz=z+(alongX?0:s*(len/2+.08));cyl(.05,h+.4,px,(h+.4)/2,pz,mLog,{n:5,solid:false});
   const gx=px+(alongX?s*1.1:0),gz=pz+(alongX?0:s*1.1);beam(px,h+.2,pz,gx,0,gz,.012,mRope,{n:3,solid:false,cast:false});cyl(.03,.25,gx,.1,gz,mLog,{n:4,solid:false,cast:false})});
  [-1,1].forEach(s=>[-1,1].forEach(q=>{const sx=x+(alongX?q*len*.35:s*(w/2+.5)),sz=z+(alongX?s*(w/2+.5):q*len*.35);cyl(.025,.22,sx,.1,sz,mLog,{n:4,solid:false,cast:false})}));
  if(alongX)col(x,z,len,w,0,h,'x');else col(x,z,w,len,0,h,'z')}
 tent(-20.5,13.3,false,1.8,mTent);tent(-20.5,20.6,false,1.8,mKhaki);tent(-13.5,21.8,true,1.75,mTent);
 // footlockers + rifle rack
 blk(1,.5,.55,-17.9,0,12.6,mPaint,{uw:0});blk(1,.5,.55,-17.9,0,19.6,mPaint,{uw:0});
 blk(1.8,.08,.3,-15.5,1.1,18.3,mWood,{col:false});[[-16.3],[-14.7]].forEach(([x])=>blk(.08,1.2,.3,x,0,18.3,mWood,{col:false}));[-16,-15.6,-15.2,-14.8].forEach(x=>beam(x,.15,18.25,x+.06,1.25,18.42,.025,mDark,{n:4,solid:false}));col(-15.5,18.3,1.8,.35,0,1.2);
 // clothesline between the tents (above head height)
 cyl(.06,3,-22.4,1.5,17,mLog,{n:5,solid:false});cyl(.06,3,-18.6,1.5,17,mLog,{n:5,solid:false});
 beam(-22.4,2.85,17,-18.6,2.85,17,.01,mRope,{n:3,solid:false,cast:false});
 [[-21.7,mCloth1,.55],[-20.9,mCloth2,.7],[-20,mCloth3,.5],[-19.3,mCloth1,.6]].forEach(([x,m,h])=>put(new THREE.PlaneGeometry(.55,h),m,x,2.83-h/2,17,{solid:false}));
 // archery bales against the west fence
 [[-24.6,7.7],[-24.6,8.9]].forEach(([x,z])=>{blk(1,.65,1.15,x,0,z,mHay,{uw:.8,col:false});blk(1,.65,1.15,x,.65,z,mHay,{uw:.8,col:false})});col(-24.6,8.3,1,2.3,0,1.3);
 put(new THREE.CircleGeometry(.55,20),mTarget,-24.08,1.0,8.3,{ry:PI/2,solid:false,cast:false});
 [[0,.12,.1],[.1,-.05,-.12]].forEach(([dy,dz,a])=>beam(-24.1,1+dy,8.3+dz,-23.4,1+dy+.02,8.3+dz+a,.012,mLog,{n:3,solid:false,cast:false}));
}
// flagpole with waving flag
{const x=-15,z=15.2;for(let i=0;i<8;i++){const a=i/8*PI*2;rock(x+Math.cos(a)*.5,.05,z+Math.sin(a)*.5,.28,{solid:false})}blk(.9,.4,.9,x,0,z,mMason,{uw:1,solid:true});
 cyl(.07,7.6,x,4.2,z,mMetal,{n:8});part(SPH,mMetal,x,8.05,z,{sx:.12,sy:.12,sz:.12,solid:false});col(x,z,.9,.9,0,.4);col(x,z,.22,.22,0,8);
 const fg=new THREE.PlaneGeometry(2.4,1.5,16,8);fg.translate(1.2,0,0);const base=fg.attributes.position.array.slice();const flag=put(fg,mFlag,x+.08,7.15,z,{solid:false});
 onFrame(t=>{const p=fg.attributes.position.array;for(let i=0;i<p.length;i+=3){const u=base[i],v=base[i+1];p[i+2]=Math.sin(u*2.6-t*.0055+v*.6)*.22*(u/2.4)+Math.sin(u*5.1-t*.009)*.05*(u/2.4);p[i]=u-Math.abs(p[i+2])*.15}fg.attributes.position.needsUpdate=true;fg.computeVertexNormals()});}
// canoe on sawhorses
{const x=-7.5,z=23.0;[[-1.3],[1.3]].forEach(([dx])=>{beam(x+dx,.0,z-.4,x+dx,.75,z,.04,mWood,{n:4,solid:false});beam(x+dx,.0,z+.4,x+dx,.75,z,.04,mWood,{n:4,solid:false});blk(.12,.08,.9,x+dx,.72,z,mWood,{col:false,solid:false})});
 const cg=new THREE.SphereGeometry(1,16,8,0,PI*2,0,PI/2);part(cg,mCanoe,x,.8,z,{sx:2.3,sy:.38,sz:.45,solid:true});blk(4.4,.04,.06,x,.8,z-.43,mWood,{solid:false,col:false});blk(4.4,.04,.06,x,.8,z+.43,mWood,{solid:false,col:false});
 beam(x+1.8,.05,z+.9,x+.4,.12,z+1.4,.035,mWood,{n:4,solid:false});blk(.2,.04,.5,x+.3,.12,z+1.45,mWood,{solid:false,col:false,ry:.35});
 col(x,z,4.6,.95,0,1.2);}
crate(-8.6,8.6,1,1.1);cord(-8.6,10.4,2.6,1.1,1.7,false);bags(-11.6,8.4,2.4,false);
crate(-4.4,6.8,2,1.15);

/* =====================================================================
   MESS (south) - peaked canopy, tables, stove
   ===================================================================== */
{const cz=18;[[-4.5,15],[4.5,15],[-4.5,21],[4.5,21],[0,15],[0,21]].forEach(([x,z])=>{const h=x===0?3.6:2.8;cyl(.11,h,x,h/2,z,mBark,{n:7});col(x,z,.24,.24,0,h)});
 // peaked canopy with slight sag
 const cg=new THREE.PlaneGeometry(9.6,6.6,12,8);const p=cg.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);p.setZ(i,(3.62-Math.abs(u)/4.8*.85)-Math.sin((1-Math.abs(v)/3.3)*PI)*.0+ -.12*Math.cos(u/4.8*PI*2.5)*Math.cos(v/3.3*PI/2))}cg.computeVertexNormals();
 // ridge runs along z through x=0? canopy is gabled along x: height falls off with |x|
 put(cg,mKhaki,0,0,cz,{rx:-PI/2});col(0,cz,9.6,6.6,2.72,3.58,'z');
 cyl(.08,6.6,0,3.62,cz,mLog,{n:6,rx:PI/2,solid:false});
 // tables + benches
 [[-1.6,16.9],[1.7,19.25]].forEach(([x,z])=>{blk(2.8,.08,.9,x,.72,z,mWood,{col:false});[[-1.2,-.35],[1.2,-.35],[-1.2,.35],[1.2,.35]].forEach(([a,b])=>blk(.08,.72,.08,x+a,0,z+b,mLog,{col:false}));col(x,z,2.8,.9,0,.8);
  [-.8,.8].forEach(b=>{blk(2.8,.06,.3,x,.42,z+b,mWood,{col:false});[-1.2,1.2].forEach(a=>blk(.06,.42,.26,x+a,0,z+b,mLog,{col:false}));col(x,z+b,2.8,.3,0,.45)});
  // table clutter
  for(let i=0;i<4;i++)cyl(.05,.1,x+R(-1.2,1.2),.85,z+R(-.3,.3),mMetal,{n:8,solid:false,cast:false});blk(.4,.02,.3,x+R(-.8,.8),.81,z,mPaper,{solid:false,col:false,uw:0})});
 // field stove + pipe, water barrel, rations
 blk(1.1,.8,.9,-3.6,0,20.2,mMetal,{uw:0});blk(1.1,.06,.9,-3.6,.8,20.2,mDark,{solid:false,col:false});cyl(.08,3.1,-3.3,2.35,20.4,mMetal,{n:8,solid:false});cyl(.22,.25,-3.8,.98,20.1,mMetal,{n:10,solid:false});
 barrel(3.9,20.3,mBarrelT);crate(3.6,15.9,1,1);crate(3.95,17.05,1,.8);
 lantern(-4.35,2.2,15.15);lantern(4.35,2.2,15.15);lantern(-4.35,2.2,20.85);lantern(4.35,2.2,20.85);lantern(0,2.95,18);
 put(new THREE.PlaneGeometry(1.4,.4),M({map:signT('MESS',3.5,90)}),0,3.0,14.86,{solid:false,cast:false});
 // supply stack against the south fence (blocks the fence lane)
 crate(-1.6,24.9,2);crate(-.25,25.0,1,1.2);crate(.9,24.95,2,1.1);part(BOX,mTent,-.4,2.42,24.95,{sx:3.4,sy:.08,sz:1.6,rz:.08,uw:0,solid:false});}
// cart (south spoke)
{const x=.6,z=9.6;blk(2.8,.12,1.5,x,.75,z,mWood,{col:false});[[-1],[1]].forEach(([s])=>blk(2.8,.4,.06,x,.87,z+s*.72,mWood,{col:false}));blk(.06,.4,1.5,x-1.37,.87,z,mWood,{col:false});
 [[-1,.82],[1,.82]].forEach(([s])=>{cyl(.6,.08,x+.3,.6,z+s*.82,mWood,{n:12,rx:PI/2});cyl(.12,.14,x+.3,.6,z+s*.82,mDark,{n:8,rx:PI/2,solid:false})});
 blk(.3,.6,.4,x+1.5,0,z,mWood,{col:false,solid:false});beam(x+1.4,.8,z-.5,x+2.9,.1,z-.6,.05,mWood,{n:5,solid:false});beam(x+1.4,.8,z+.5,x+2.9,.1,z+.6,.05,mWood,{n:5,solid:false});
 crate(x-.6,z+.1,1,1);part(BOX,mCrate,x-.6,.87+.5,z+.1,{sx:1,sy:1,sz:1});part(BOX,mCrate,x+.55,.87+.4,z-.2,{sx:.8,sy:.8,sz:.8,ry:.3});part(BOX,mBag,x+.6,1.08,z+.35,{sx:.6,sy:.25,sz:.4,uw:[2.4,1.2],solid:false});
 col(x,z,3.0,1.7,0,1.2);col(x-.3,z,1.8,1.2,1.2,2.2);}
bags(-2.7,8.6,3,true);barrel(-3.1,13.4);barrel(3.6,12.8);

/* =====================================================================
   CREEK, BRIDGE, WATER TOWER (south-east)
   ===================================================================== */
// footbridge over the creek at (16,12): arched deck, rails
{const x=16;[[10.6,.8,.15],[12,2,.32],[13.4,.8,.15]].forEach(([z,d,h])=>col(x,z,2,d,0,h));
 for(let i=0;i<14;i++){const z=10.25+i*.26,t=(z-12)/1.75,y=.32*(1-t*t)+.02;blk(2.1,.07,.24,x+R(-.03,.03),Math.max(0,y-.06),z,mWood,{col:false,uw:[2,2]})}
 [-1,1].forEach(s=>{const rx=x+s*.98;for(let i=0;i<4;i++){const z=10.3+i*1.15,t=(z-12)/1.75;cyl(.06,1.1,rx,.55+.3*(1-t*t)*.6,z,mBark,{n:6})}
  for(let i=0;i<10;i++){const z0=10.3+i*.345,z1=z0+.345,t0=(z0-12)/1.75,t1=(z1-12)/1.75;beam(rx,1.0+.25*(1-t0*t0),z0,rx,1.0+.25*(1-t1*t1),z1,.045,mLog,{n:5})}
  col(rx,12,.12,3.6,0,1.05)});
 beam(14.8,0,10.1,15.5,0,13.9,.18,mBark,{n:6,solid:false});beam(17.2,0,10.1,16.5,0,13.9,.18,mBark,{n:6,solid:false});}
// creek banks: stones, reeds, boulders
{const reeds=[];for(let i=0;i<creek.P.length;i+=2){const p=creek.P[i],q=creek.P[Math.min(creek.P.length-1,i+1)];let tx=q.x-p.x,tz=q.z-p.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  if(Math.abs(p.x)>25.5||Math.abs(p.z)>25.5)continue;if(Math.abs(p.x-16)<1.4&&Math.abs(p.z-12)<2.2)continue;
  for(const s of [-1,1]){const o=R(1.25,1.9);const x=p.x-tz*o*s,z=p.z+tx*o*s;if(rand()<.7)rock(x,0,z,R(.12,.32),{solid:false,cast:false});
   if(rand()<.35)reeds.push([x+R(-.3,.3),z+R(-.3,.3)])}}
 const rg=new THREE.PlaneGeometry(.7,1.1);rg.translate(0,.55,0);reeds.forEach(([x,z])=>{const ry=rand()*3;part(rg,mGrass,x,0,z,{ry,sy:R(.9,1.5),solid:false,cast:false});part(rg,mGrass,x,0,z,{ry:ry+PI/2,sy:R(.9,1.5),solid:false,cast:false});
  for(let k=0;k<2;k++){const cx=x+R(-.15,.15),cz=z+R(-.15,.15),h=R(.9,1.4);cyl(.012,h,cx,h/2,cz,mLeaf,{n:3,solid:false,cast:false});cyl(.035,.18,cx,h,cz,mBark,{n:5,solid:false,cast:false})}});
 [[23.8,8.4,1.1],[12.6,16.4,.9],[6.9,20.4,.8],[12.6,24.8,1.0],[20.6,13.6,.7]].forEach(([x,z,s])=>{rock(x,-.1,z,s,{ay:.85});col(x,z,s*1.8,s*1.8,0,s*.8)});
 for(let i=0;i<6;i++){const p=creek.P[8+i*5];if(p)part(SPH4,mMoss,p.x+R(-.5,.5),.015,p.z+R(-.5,.5),{sx:.22,sy:.01,sz:.22,solid:false,cast:false})}}
// water tower
{const x=20.5,z=20;[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]].forEach(([a,b])=>{beam(x+a,0,z+b,x+a*.85,5.1,z+b*.85,.17,mBark,{n:7});col(x+a,z+b,.42,.42,0,5)});
 [2.5,4.4].forEach(y=>{const k=1.5-.15*y/5.1;[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c,d])=>beam(x+a*k,y,z+b*k,x+c*k,y,z+d*k,.06,mLog,{n:5,solid:false}))});
 [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c,d])=>beam(x+a*1.38,2.5,z+b*1.38,x+c*1.27,4.4,z+d*1.27,.05,mLog,{n:5,solid:false}));
 blk(3.6,.15,3.6,x,5.0,z,mWood,{uw:[2,2],col:false});cyl(1.9,3,x,6.65,z,mWood,{n:18,us:3,vs:1.2});[5.5,6.6,7.7].forEach(y=>cyl(1.93,.08,x,y,z,mMetal,{n:18,solid:false}));
 part(CONE6,mRoof,x,8.65,z,{sx:2.15,sy:1,sz:2.15,uw:[1.5,1.5]});cyl(.06,.3,x,9.2,z,mMetal,{n:5,solid:false});
 for(let i=0;i<14;i++)blk(.5,.04,.04,x-1.62,.35+i*.35,z+0,mLog,{solid:false,col:false});cyl(.03,5,x-1.62,2.6,z-.25,mLog,{n:4,solid:false});cyl(.03,5,x-1.62,2.6,z+.25,mLog,{n:4,solid:false});
 cyl(.08,4.6,x+1.1,2.6,z+1.1,mMetal,{n:6,solid:false});col(x,z,4,4,5,9.2);
 // trough + hand pump against the south fence
 blk(2.2,.65,.8,21.5,0,24.6,mWood,{uw:1});blk(2,.02,.6,21.5,.6,24.6,mWater,{solid:false,col:false,uw:2});cyl(.08,1.1,22.75,.55,24.6,mMetal,{n:6});beam(22.75,1.1,24.6,22.4,1.25,24.6,.03,mMetal,{n:4,solid:false});col(22.75,24.6,.2,.2,0,1.1);
 crate(20.5,20,1,1.2);crate(19.6,22.9,1,1);}
// south-east tarp lean-to over supplies
{crate(8.2,8.8,2);crate(9.55,8.7,1,1.2);bags(8.8,10.1,2.6,true,.9);
 [[7,7.6],[10.4,7.6]].forEach(([x,z])=>{cyl(.07,2.9,x,1.45,z,mLog,{n:6});col(x,z,.14,.14,0,2.9)});
 part(BOX,mTent,8.7,1.95,9,{sx:3.8,sy:.05,sz:3.2,rx:.55,uw:0,solid:true});beam(7,2.9,7.6,10.4,2.9,7.6,.06,mLog,{n:5,solid:false});}
barrel(13.3,6.6);barrel(14.2,7.4);

/* =====================================================================
   TRUCK + MOTOR POOL (east)
   ===================================================================== */
{const x=19.5;
 blk(1.2,.3,7,x,.55,1.5,mDark,{col:false});
 [[-1.25],[0.15],[3.9]].forEach(([z])=>[-1,1].forEach(s=>{cyl(.5,.38,x+s*.92,.5,z,mDark,{n:14,rz:PI/2});cyl(.26,.4,x+s*.92,.5,z,mMetal,{n:8,rz:PI/2,solid:false})}));
 // bed + tarp
 blk(2.3,.15,4.6,x,.9,-.3,mWood,{col:false,uw:2});[-1,1].forEach(s=>blk(.08,.5,4.6,x+s*1.11,1.05,-.3,mWood,{col:false,uw:2}));blk(2.3,.5,.08,x,1.05,-2.56,mWood,{col:false,uw:2});
 part(new THREE.CylinderGeometry(1.15,1.15,4.6,14,1,true,-PI/2,PI),mTent,x,1.55,-.3,{rx:-PI/2,us:3,vs:1});
 [-2.1,-.3,1.5].forEach(z=>part(new THREE.TorusGeometry(1.15,.035,4,14,PI),mDark,x,1.55,z,{solid:false}));
 blk(2.3,.95,.05,x,1.05,-2.6,mTent,{solid:false,col:false,uw:0});
 // cab
 blk(2.2,1.45,1.9,x,.9,3.25,mPaint,{col:false,uw:0});part(BOX,mPaint,x,2.38,3.18,{sx:2.25,sy:.08,sz:2.0});
 blk(2.0,.6,.05,x,1.6,4.21,mGlass,{solid:false,col:false});[-1,1].forEach(s=>blk(.05,.55,1.0,x+s*1.11,1.62,3.4,mGlass,{solid:false,col:false}));
 blk(1.8,.75,1.0,x,.85,4.7,mPaint,{col:false,uw:0});blk(1.5,.6,.06,x,.9,5.22,mDark,{solid:false,col:false});
 [-1,1].forEach(s=>{part(new THREE.CylinderGeometry(.13,.13,.08,10),new THREE.MeshBasicMaterial({color:0xcfc6a8}),x+s*.65,1.35,5.26,{rx:PI/2,solid:false,cast:false});part(SPH4,mPaint,x+s*1.05,.9,4.0,{sx:.5,sy:.3,sz:.8,solid:false})});
 blk(2.4,.18,.15,x,.55,5.35,mMetal,{solid:false,col:false});
 blk(.6,.6,.6,x+.95,1.0,-2.95,mDark,{solid:false,col:false});cyl(.42,.25,x,1.6,-2.75,mDark,{n:12,rx:PI/2,solid:false});
 col(x,1.5,2.3,7.2,0,2.7);
 // jerrycans + drums + tires
 [[17.6,4.3],[17.6,4.75],[17.9,-2.4]].forEach(([a,b])=>{blk(.18,.48,.36,a,0,b,mPaint,{col:false,uw:0})});
 barrel(24.6,-3.1);barrel(24.6,-2.1);barrel(23.7,-2.6);part(cylG(14),mBarrelB,23.3,.45,-1.3,{sx:.45,sy:1.15,sz:.45,rx:PI/2,ry:.6,solid:true});col(23.3,-1.3,1.1,1.1,0,.9);
 for(let i=0;i<3;i++){part(new THREE.TorusGeometry(.42,.17,6,12),mDark,16.2,.17+i*.32,6.4,{rx:PI/2,solid:true})}col(16.2,6.4,1.15,1.15,0,1);
 part(new THREE.TorusGeometry(.42,.17,6,12),mDark,15.5,.4,7.1,{rx:1.2,ry:.4});
 bags(15.1,-1.2,3,false);crate(12.4,.2,2);put(new THREE.CircleGeometry(1.3,14),M({color:0x2d2a26,transparent:true,opacity:.5,depthWrite:false}),19.2,.015,1.2,{rx:-PI/2,solid:false,cast:false});
 crate(7.4,.4,2);crate(8.7,.6,1,1.1);bags(7.1,-2.2,2.8,false);bags(7.0,3.0,3,false);
 crate(12.5,-5,2);}

/* =====================================================================
   HUNTER'S BLIND (12,-12): walk-through camo hut with shooting slit
   ===================================================================== */
{const x=12,z=-12,h0=1.15,h1=1.5,top=2.05,mC=mTent;
 // north/south walls full width with slit; east/west walls have 1.6 m openings
 [-1,1].forEach(s=>{blk(2.6,h0,.12,x,0,z+s*1.25,mWood,{uw:1.2});blk(2.6,top-h1,.12,x,h1,z+s*1.25,mWood,{uw:1.2})});
 [-1,1].forEach(s=>[-1,1].forEach(q=>{blk(.12,h0,.4,x+s*1.25,0,z+q*1.05,mWood,{uw:1.2});blk(.12,top-h1,.4,x+s*1.25,h1,z+q*1.05,mWood,{uw:1.2})}));
 [-1,1].forEach(s=>blk(.14,top-1.9,1.7,x+s*1.25,1.9,z,mWood,{uw:1.2,col:false}));
 part(BOX,mRoof,x,top+.08,z,{sx:3.1,sy:.12,sz:3.1,uw:[1.6,1.6]});col(x,z,3.1,3.1,top,top+.2);
 // camo netting + branches on top
 for(let i=0;i<7;i++)part(BUSH[i%3],rand()<.5?mLeaf:mPine2,x+R(-1.2,1.2),top+.25,z+R(-1.2,1.2),{sx:R(.5,.9),sy:R(.25,.4),sz:R(.5,.9),solid:false});
 [-1,1].forEach(s=>blk(2.7,.5,.03,x,h0-.25,z+s*1.33,mC,{solid:false,col:false,uw:0}));
 blk(.5,.45,.5,x+.5,0,z-.6,mWood,{col:false,solid:false});}

/* =====================================================================
   LOOKOUT TOWER (north-east)  deck 16..20 x -20..-16 at 3.0 m
   ===================================================================== */
{const x=18,z=-18,top=3.0;
 [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].forEach(([a,b])=>{cyl(.17,5.4,x+a,2.7,z+b,mBark,{n:8,us:2,vs:3});col(x+a,z+b,.36,.36,0,top)});
 // knee braces (above head height)
 [[-1.8,-1.8,1,0],[1.8,-1.8,-1,0],[-1.8,1.8,1,0],[1.8,1.8,-1,0],[-1.8,-1.8,0,1],[-1.8,1.8,0,-1],[1.8,-1.8,0,1],[1.8,1.8,0,-1]].forEach(([a,b,c,d])=>beam(x+a,2.0,z+b,x+a+c*.9,2.85,z+b+d*.9,.06,mLog,{n:5,solid:false}));
 blk(4.2,.2,4.2,x,top-.2,z,mWood,{col:false,uw:[1.6,1.6]});col(x,z,4,4,top-.2,top);
 [-1.8,0,1.8].forEach(a=>cyl(.09,4.2,x+a,top-.28,z,mLog,{n:6,rx:PI/2,solid:false}));
 // railings: planked lower half (cover) + top rail
 function rail(cx,cz,w,d){blk(w,.6,d,cx,top,cz,mWood,{uw:1.2,col:false});blk(w+.04,.08,d+.04,cx,top+.95,cz,mLog,{col:false,uw:0});col(cx,cz,w,d,top,top+1.0)}
 rail(x,z-1.95,4,.1);rail(x+1.95,z,.1,4);rail(x,z+1.95,4,.1);rail(x-1.95,z-.8,.1,2.4);
 // stairs from the west: 8 steps of 0.375 m, landing at the deck edge (z -17.55..-16.15)
 for(let i=0;i<8;i++){const sx=12.4+.45*i+.225,h=.375*(i+1);blk(.45,h,1.4,sx,0,-16.85,mWood,{uw:[1.6,1.6]});blk(.5,.05,1.45,sx,h-.02,-16.85,mLog,{solid:false,col:false,uw:0})}
 beam(12.4,1.0,-16.12,16,4.0,-16.12,.04,mLog,{n:5,solid:false});[[12.6,.45],[14.3,1.9]].forEach(([px,h])=>cyl(.05,1.0,px,h+.5,-16.12,mLog,{n:5,solid:false}));
 // roof
 [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].forEach(([a,b])=>col(x+a,z+b,.36,.36,top,5.4));
 part(CONE4,mRoof,x,6.0,z,{sx:3.4,sy:1.3,sz:3.4,ry:PI/4,uw:[1.5,1.5]});col(x,z,4.4,4.4,5.4,6.6);
 lantern(x,4.85,z);
 // camo net draped over the north railing + sign
 blk(3.6,.75,.03,x,top+.2,z-2.03,mTent,{solid:false,col:false,uw:0});
 put(new THREE.PlaneGeometry(1.6,.4),M({map:signT('LOOKOUT',4,80)}),x-2.02,top+.55,z+.6,{ry:-PI/2,solid:false,cast:false});
 crate(x-.2,z+.1,1,1.1);crate(x+1.0,z-.9,1,.8);
 // binoculars + ammo box up top
 blk(.5,.35,.3,x+1.5,top,z-1.5,mPaint,{uw:0,col:false,solid:false});}
// generator with vibration + exhaust puffs, cable to tower
{const gx=22.5,gz=-11.5;blk(1.7,.1,1.1,gx,0,gz,mDark,{col:false,solid:false});
 const gen=new THREE.Group();gen.position.set(gx,0,gz);scene.add(gen);
 const gm=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;gen.add(m);return m};
 gm(new THREE.BoxGeometry(1.4,.7,.9),mPaint,0,.5,0);gm(new THREE.CylinderGeometry(.25,.25,1.3,10),mMetal,0,1.05,0).rotation.z=PI/2;gm(new THREE.CylinderGeometry(.05,.05,.5,6),mMetal,.55,1.2,-.3);
 gm(new THREE.BoxGeometry(.3,.3,.05),mDark,-.4,.6,.47);
 col(gx,gz,1.7,1.1,0,1.3);put(new THREE.BoxGeometry(1.4,1.1,.9),new THREE.MeshBasicMaterial({visible:false}),gx,.6,gz,{cast:false});
 const puffs=[];for(let i=0;i<4;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeT,color:0x55524c,transparent:true,opacity:0,depthWrite:false}));scene.add(s);puffs.push(s)}
 onFrame(t=>{gen.position.x=gx+Math.sin(t*.09)*.006;gen.position.y=Math.abs(Math.sin(t*.13))*.005;puffs.forEach((s,i)=>{const p=((t*.0006)+i/4)%1;s.position.set(gx+.55+p*.4,1.5+p*1.4,gz-.3-p*.2);const k=.2+p*.8;s.scale.set(k,k,1);s.material.opacity=(1-p)*.35})});
 const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new THREE.Vector3(gx+.55+(19.8-gx-.55)*t,1.3+(4.6-1.3)*t-Math.sin(t*PI)*.7,gz+(-16.2-gz)*t))}
 scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x151310})));
 barrel(22.3,-9.8,mBarrelB);blk(.18,.48,.36,23.5,0,-10.2,mPaint,{col:false,uw:0});}
crate(24.9,-14.5,2);
tree(10,-22,1.0);rock(11.3,0,-20.6,.6,{v:2});col(11.3,-20.6,1.1,1.1,0,.6);
crate(8.4,-8.2,2);crate(9.7,-8.0,1,1.2);barrel(7.0,-9.4);crate(5.0,-6.8,2,1.15);barrel(-3,-13.6);
tree(-23,23.6,1.0);tree(13.8,21.8,.95);

/* =====================================================================
   STRING LIGHTS + LANTERN GLOWS
   ===================================================================== */
{const strings=[[[5.5,3.3,-5.5],[-5.5,3.3,-5.5]],[[-5.5,3.3,-5.5],[-5.5,3.3,5.5]],[[-5.5,3.3,5.5],[5.5,3.3,5.5]],[[5.5,3.3,5.5],[5.5,3.3,-5.5]],
  [[5.5,3.3,-5.5],[1.5,2.85,-15.15]],[[-5.5,3.3,-5.5],[-1.5,2.85,-15.15]],[[-5.5,3.3,5.5],[-4.5,2.75,15]],[[5.5,3.3,5.5],[4.5,2.75,15]],
  [[5.3,2.85,-15.15],[16.2,2.95,-16.2]],[[-4.5,2.75,21],[-11.25,2.6,21.8]]];
 const lp=[];strings.forEach(([a,b])=>{const n=Math.max(8,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.9));const sag=Math.min(1.1,.08*n);
  for(let i=0;i<n;i++){const p=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*PI)*sag,a[2]+(b[2]-a[2])*t];const q0=p(i/n),q1=p((i+1)/n);lp.push(...q0,...q1);
   if(i>0){part(SPH4,mBulb,q0[0],q0[1]-.08,q0[2],{sx:.06,sy:.08,sz:.06,solid:false,cast:false});glows.push(q0[0],q0[1]-.08,q0[2])}}});
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));scene.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1a1611})));}

/* =====================================================================
   GROUND DRESSING: grass tufts, pebbles, stumps, mushrooms, corner bushes
   ===================================================================== */
{const inCol=(x,z,p)=>cols.some(c=>c[5]>.05&&c[4]<1&&x>c[0]-p&&x<c[1]+p&&z>c[2]-p&&z<c[3]+p);
 const gq=new THREE.PlaneGeometry(.9,.55);gq.translate(0,.27,0);
 let placed=0;for(let k=0;k<1400&&placed<420;k++){const x=R(-25.3,25.3),z=R(-25.3,25.3);if(Math.abs(x)<3.4&&Math.abs(z)<3.4)continue;if(inCol(x,z,.25))continue;const cd=creekDist(x,z);if(cd<1.5)continue;
  if(x>-5.2&&x<5.2&&z>-23.2&&z<-15)continue;if(x>-4.6&&x<4.6&&z>15&&z<21)continue;
  const s=R(.6,1.35)*(Math.abs(x)>21||Math.abs(z)>21?1.35:1),ry=rand()*3;part(gq,mGrass,x,0,z,{ry,sx:s,sy:s,sz:s,solid:false,cast:false});part(gq,mGrass,x,0,z,{ry:ry+PI/2,sx:s,sy:s,sz:s,solid:false,cast:false});placed++}
 for(let i=0;i<70;i++){const x=R(-25,25),z=R(-25,25);if(inCol(x,z,.1)||(Math.abs(x)<2&&Math.abs(z)<2))continue;rock(x,0,z,R(.08,.22),{solid:false,cast:false})}
 // mushrooms near trees and logs
 [[-9.8,-7.6],[-11.8,-5.5],[10.6,-21.2],[-22.3,22.9],[14.4,21]].forEach(([x,z])=>{for(let i=0;i<4;i++){const mx=x+R(-.5,.5),mz=z+R(-.5,.5);cyl(.025,.12,mx,.06,mz,mBone,{n:5,solid:false,cast:false});part(SPH4,M({color:0x8a6a48}),mx,.12,mz,{sx:.07,sy:.04,sz:.07,solid:false,cast:false})}});
 // stumps (step-up height, cover nothing, look nice)
 [[-17,-22],[4,-12.5],[-13,12.2],[22.5,6.5],[-3.5,22.3],[13.5,-17.5]].forEach(([x,z])=>{if(inCol(x,z,.4))return;cyl(.36,.38,x,.19,z,mBark,{n:9});cyl(.33,.01,x,.385,z,M({color:0xb39468}),{n:9,solid:false,cast:false});col(x,z,.66,.66,0,.38)});
 // bushes tucked into fence corners / dead space (visual)
 [[-24.6,-24.6],[24.6,24.4],[24.5,-24.6],[-24.2,-1.5],[-24.6,15.8],[4,-25],[-18,-25],[25,16.5],[17.5,-25]].forEach(([x,z])=>{for(let i=0;i<3;i++){const s=R(.6,1.1);part(BUSH[i%3],rand()<.5?mLeaf:mPine2,x+R(-.7,.7),s*.4,z+R(-.7,.7),{sx:s*1.2,sy:s,sz:s*1.2,ry:rand()*6,solid:false})}});
}

flush();

// one Points cloud for every bulb's soft glow (single draw call), gentle flicker
{const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(glows,3));
 const pm=new THREE.PointsMaterial({map:glowT,size:.75,sizeAttenuation:true,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,color:0xffd090});
 const pts=new THREE.Points(pg,pm);scene.add(pts);onFrame(t=>{pm.opacity=.78+Math.sin(t*.011)*.05+Math.sin(t*.037)*.03});}
};
