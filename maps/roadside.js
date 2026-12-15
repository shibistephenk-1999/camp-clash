/* Camp Clash map — "Roadside": a sun-bleached two-lane highway through dry grassland at midday.
   Main cover = four abandoned vehicles (semi tractor, box van, pickup, sedan). Their positions / angles change
   every match via K.vrand (per-match seed, identical on every client). Minor cover: two short waist-high
   guardrail runs, one pair of spare jersey barriers, telephone + sign poles. Everything else with a collider
   uses fixed numbers or K.rand. Math.random is only used inside canvas texture drawing.
   Axes: road runs along x (centre line z=0), lanes z ±1.8, paved shoulders to ±5.1, gravel verge to ~±7.5,
   dry fields beyond. Boundary: barbed-wire ranch fence (z=±26.2, x=±26.2) and ROAD CLOSED barricades +
   jersey barriers across both road ends (x=±25.6). */
(window.MAPS=window.MAPS||{}).road={name:'Roadside',desc:'Open highway, four wrecks for cover',variants:true,build:function(K){
const {THREE,scene,mats,M,tex,speck,put,addCol,F,rand,vrand,onFrame}=K;
const PI=Math.PI,R=(a,b)=>a+rand()*(b-a),VR=(a,b)=>a+vrand()*(b-a),rr=(a,b)=>a+Math.random()*(b-a);

/* =====================================================================
   TEXTURES (visual only)
   ===================================================================== */
const fieldT=tex(512,(g,s)=>{g.fillStyle='#a8925a';g.fillRect(0,0,s,s);
 for(let i=0;i<70;i++){g.fillStyle=`rgba(${rr(118,180)|0},${rr(100,150)|0},${rr(55,85)|0},${rr(.18,.4)})`;g.beginPath();g.arc(rr(0,s),rr(0,s),rr(15,60),0,7);g.fill()}
 speck(g,s,9000,['#8a7646','#bba56c','#7c6c3e','#c9b47c','#757243','#958a52'],1,4);
 for(let i=0;i<1800;i++){const x=rr(0,s),y=rr(0,s);g.strokeStyle=`hsla(${rr(36,62)|0},${rr(25,45)|0}%,${rr(30,64)|0}%,.55)`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-3,3),y-rr(4,10));g.stroke()}},110,110);
const roadT=tex(512,(g,s)=>{const c=s/2,k=s/10.2;
 g.fillStyle='#4c4d4f';g.fillRect(0,0,s,s);g.fillStyle='#5c5b58';g.fillRect(0,0,s,c-3.62*k);g.fillRect(0,c+3.62*k,s,s);
 speck(g,s,15000,['#3a3b3d','#5e5f60','#6c6b67','#2f3032','#77746c'],1,3);
 [-2.6,-1,1,2.6].forEach(z=>{g.fillStyle='rgba(28,28,30,.12)';g.fillRect(0,c+z*k-14,s,28)});
 const line=(z,w,col,f)=>{g.fillStyle=col;for(let x=0;x<s;x+=2){g.globalAlpha=Math.max(0,Math.min(1,f+Math.sin(x*.05)*.12+rr(-.14,.14)));g.fillRect(x,c+z*k-w*k/2,2,w*k)}g.globalAlpha=1};
 line(-.17,.11,'#d9b33c',.72);line(.17,.11,'#d9b33c',.6);line(-3.6,.13,'#e6e4da',.75);line(3.6,.13,'#e6e4da',.52);
 speck(g,s,900,['#46474a','#3c3d3f'],1,3);
 g.strokeStyle='rgba(22,22,22,.45)';g.lineCap='round';
 for(let i=0;i<14;i++){let x=rr(0,s),y=Math.random()<.5?rr(0,c-3.7*k):rr(c+3.7*k,s);g.lineWidth=rr(1,2.2);g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=rr(-14,14);y+=rr(-10,10);g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<1;i++){let x=rr(0,s),y=0;g.lineWidth=rr(1,1.5);g.beginPath();g.moveTo(x,y);while(y<s){x+=rr(-6,6);y+=rr(6,16);g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<520;i++){const e=Math.random()<.5?rr(0,10):s-rr(0,10);g.fillStyle=['#7d7466','#958a78','#6a6256'][i%3];g.fillRect(rr(0,s),e,rr(2,7),rr(2,6))}},64,1);
const gravelT=tex(256,(g,s)=>{const d=g.createImageData(s,s);for(let y=0;y<s;y++){const e=1-Math.abs(y/(s-1)*2-1);for(let x=0;x<s;x++){const i=(y*s+x)*4,n=rr(-24,24),a=Math.max(0,Math.min(1,e*3.2-.05+rr(-.25,.25)));d.data[i]=134+n;d.data[i+1]=123+n;d.data[i+2]=104+n;d.data[i+3]=a*255}}g.putImageData(d,0,0);
 speck(g,s,900,['#5d564b','#a89d88','#776d5e','#4a443b'],1,3)},53,1);
const grassT=tex(128,(g,s)=>{g.clearRect(0,0,s,s);for(let i=0;i<40;i++){const x=s/2+rr(-30,30),h=rr(.4,.98)*s,b=rr(-30,30);g.strokeStyle=`hsl(${rr(36,62)|0},${rr(25,48)|0}%,${rr(36,64)|0}%)`;g.lineWidth=rr(1.5,3.5);g.beginPath();g.moveTo(x,s);g.quadraticCurveTo(x+b*.3,s-h*.6,x+b,s-h);g.stroke()}});
const skidT=tex(128,(g,s)=>{g.clearRect(0,0,s,s);[[.1,.3],[.7,.9]].forEach(([a,b])=>{for(let x=0;x<s;x++){g.fillStyle=`rgba(14,14,14,${rr(.36,.5)})`;g.fillRect(x,a*s+rr(-2,2),1,(b-a)*s+rr(-2,2))}})});
const blob=(r,gc,bc,a)=>tex(128,(g,s)=>{for(let i=0;i<14;i++){const x=s/2+rr(-25,25),y=s/2+rr(-25,25),q=rr(10,34),gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,`rgba(${r},${gc},${bc},${a})`);gr.addColorStop(1,`rgba(${r},${gc},${bc},0)`);g.fillStyle=gr;g.fillRect(0,0,s,s)}});
const stainT=blob(14,13,12,.5),dirtT=blob(122,98,64,.45);
const tarT=tex(256,(g,s)=>{g.strokeStyle='rgba(16,16,17,.6)';g.lineCap='round';g.lineJoin='round';for(let i=0;i<4;i++){let x=rr(30,s-30),y=rr(30,s-30);g.lineWidth=rr(2,3.5);g.beginPath();g.moveTo(x,y);for(let j=0;j<10;j++){x=Math.max(6,Math.min(s-6,x+rr(-26,26)));y=Math.max(6,Math.min(s-6,y+rr(-26,26)));g.lineTo(x,y)}g.stroke()}});
const aoT=tex(128,(g,s)=>{g.filter='blur(10px)';g.fillStyle='rgba(0,0,0,.72)';g.fillRect(22,26,s-44,s-52);g.filter='none'});
const plowT=tex(256,(g,s)=>{g.fillStyle='#6e5638';g.fillRect(0,0,s,s);for(let y=0;y<s;y+=8){g.fillStyle='rgba(40,28,16,.45)';g.fillRect(0,y,s,3);g.fillStyle='rgba(150,120,80,.25)';g.fillRect(0,y+4,s,2)}speck(g,s,1500,['#5a4630','#84694a'],1,3)},10,6);
const concT=tex(128,(g,s)=>{g.fillStyle='#b3afa6';g.fillRect(0,0,s,s);speck(g,s,1800,['#8f8b83','#c9c5bc','#a19d94','#7a766e'],1,3);for(let i=0;i<5;i++){g.fillStyle='rgba(90,80,65,.18)';g.beginPath();g.arc(rr(0,s),rr(0,s),rr(6,20),0,7);g.fill()}});
const railT=tex(64,(g,s)=>{for(let y=0;y<s;y++){const v=Math.sin(y/s*PI*4);g.fillStyle=`hsl(200,5%,${(58+v*16)|0}%)`;g.fillRect(0,y,s,1)}speck(g,s,140,['#7a5a3a','#5e6164','#a8acae'],1,3)});
const poleT=tex(128,(g,s)=>{g.fillStyle='#6a5a48';g.fillRect(0,0,s,s);for(let i=0;i<70;i++){g.strokeStyle=`rgba(${rr(40,70)|0},${rr(32,55)|0},${rr(24,40)|0},${rr(.3,.7)})`;g.lineWidth=rr(1,2.5);const x=rr(0,s);g.beginPath();g.moveTo(x,0);g.lineTo(x+rr(-3,3),s);g.stroke()}speck(g,s,300,['#8a7a66','#3e3226'],1,2)});
const grimeT=tex(256,(g,s)=>{g.fillStyle='#ffffff';g.fillRect(0,0,s,s);speck(g,s,700,['#e4e1da','#d9d5cd','#f0eeea'],1,3);
 for(let i=0;i<9;i++){g.fillStyle=`rgba(${rr(110,150)|0},${rr(60,80)|0},${rr(30,45)|0},${rr(.2,.45)})`;g.beginPath();g.arc(rr(0,s),rr(0,s),rr(1.5,4),0,7);g.fill()}
 const gr=g.createLinearGradient(0,s*.55,0,s);gr.addColorStop(0,'rgba(150,130,100,0)');gr.addColorStop(1,'rgba(150,130,100,.6)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
const stripeT=tex(128,(g,s)=>{g.fillStyle='#f0ede4';g.fillRect(0,0,s,s);g.fillStyle='#e2581c';for(let i=-3;i<3;i++){g.beginPath();g.moveTo(i*s/2,0);g.lineTo(i*s/2+s/4,0);g.lineTo(i*s/2+s/4+s,s);g.lineTo(i*s/2+s,s);g.closePath();g.fill()}});
function txt(g,t,x,y,px,col,maxW){g.fillStyle=col;g.font=`bold ${px}px Oswald,'Arial Narrow',sans-serif`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width;
 if(maxW&&w>maxW){g.save();g.translate(x,y);g.scale(maxW/w,1);g.fillText(t,0,0);g.restore()}else g.fillText(t,x,y)}
// plate(aspect=width/height, bg, draw(g,halfW,halfH)) — content is drawn in undistorted units
function plate(asp,bg,draw){return tex(512,(g,s)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,s,s)}else g.clearRect(0,0,s,s);g.save();g.translate(s/2,s/2);g.scale(1,asp);draw(g,s/2,s/2/asp);g.restore();if(bg)speck(g,s,260,['#8a877c','#c4c0b4'],1,2)})}
const speedT=plate(.79,'#f2f0ea',(g,w,h)=>{g.strokeStyle='#151515';g.lineWidth=14;g.strokeRect(-w+18,-h+18,w*2-36,h*2-36);txt(g,'SPEED',0,-h*.6,104,'#151515',400);txt(g,'LIMIT',0,-h*.27,104,'#151515',400);txt(g,'55',0,h*.33,300,'#151515',420)});
const closedT=plate(3.2,'#f4f2ec',(g,w,h)=>{g.strokeStyle='#151515';g.lineWidth=8;g.strokeRect(-w+10,-h+8,w*2-20,h*2-16);txt(g,'ROAD CLOSED',0,4,112,'#151515',455)});
const mileT=plate(.43,'#1f6b3e',(g,w,h)=>{g.strokeStyle='#eee';g.lineWidth=14;g.strokeRect(-w+16,-h+16,w*2-32,h*2-32);txt(g,'MILE',0,-h*.45,120,'#f2f2f2',400);txt(g,'42',0,h*.2,300,'#f2f2f2',420)});
const billT=plate(2.67,'#d9693a',(g,w,h)=>{g.fillStyle='#f2b544';g.fillRect(-w,h*.2,w*2,h*.55);g.fillStyle='#fbe3a0';g.beginPath();g.arc(w*.72,-h*.15,h*.5,PI,0);g.fill();
 txt(g,'SUNSET MOTEL',-w*.12,-h*.35,96,'#fff4dc',380);txt(g,'POOL  ·  DINER  ·  NEXT EXIT 12 MI',0,h*.48,40,'#3a1d12',470)});
const logoT=plate(2.9,null,(g,w,h)=>{g.fillStyle='#1f5fa8';g.beginPath();g.moveTo(-w,h*.95);g.quadraticCurveTo(0,-h*.1,w,-h*.65);g.lineTo(w,-h*.25);g.quadraticCurveTo(0,h*.35,-w,h*1.0);g.closePath();g.fill();
 txt(g,'SWIFTWAY',-w*.15,-h*.38,78,'#1d4a85',360);txt(g,'PARCEL & FREIGHT',-w*.15,h*.22,36,'#c9432a',360)});
const warnT=tex(256,(g,s)=>{g.fillStyle='#e8b923';g.fillRect(0,0,s,s);g.strokeStyle='#151515';g.lineWidth=12;g.strokeRect(10,10,s-20,s-20);g.save();g.translate(s/2,s/2);g.rotate(PI/4);
 g.lineWidth=22;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-14,70);g.lineTo(-14,10);g.quadraticCurveTo(-14,-42,34,-45);g.stroke();g.fillStyle='#151515';g.beginPath();g.moveTo(72,-45);g.lineTo(28,-82);g.lineTo(28,-8);g.closePath();g.fill();g.restore();speck(g,s,200,['#9a8a50','#c9a940'],1,3)});
const smokeT=tex(64,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,255,255,.7)');gr.addColorStop(.5,'rgba(255,255,255,.28)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});

/* =====================================================================
   MATERIALS
   ===================================================================== */
const dec=(map,o)=>M(Object.assign({map,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},o||{}));
const mGround=M({map:fieldT,roughness:1}),mRoad=M({map:roadT,roughness:.9});
const mGravel=M({map:gravelT,transparent:true,depthWrite:false,roughness:1});
const mSkid=dec(skidT),mStain=dec(stainT,{roughness:.5}),mTar=dec(tarT,{roughness:.5}),mAO=dec(aoT,{roughness:1}),mDirt=dec(dirtT,{roughness:1});
const mGrass=M({map:grassT,alphaTest:.45,side:THREE.DoubleSide,roughness:1});
const mConc=M({map:concT,roughness:.9}),mRail=M({map:railT,metalness:.55,roughness:.42}),mSteel=M({color:0x8b8f93,metalness:.5,roughness:.5});
const mPole=M({map:poleT,roughness:.95}),mPost=M({color:0x6b5a45,roughness:1}),mInsul=M({color:0x5d8a6a,roughness:.3});
const mGlass=M({color:0x152029,metalness:.8,roughness:.12}),mChrome=M({color:0xd7dadd,metalness:.7,roughness:.25});
const mRubber=M({color:0x1b1b1d,roughness:.95}),mRim=M({color:0x9da1a5,metalness:.6,roughness:.38}),mBlack=M({color:0x232427,roughness:.7});
const mHead=M({color:0xfff6dd,emissive:0xfff0cc,emissiveIntensity:.55,roughness:.2}),mTail=M({color:0x7a0d0d,emissive:0xff2a18,emissiveIntensity:.45,roughness:.3});
const mAmber=M({color:0xa86a10,emissive:0xff9a22,emissiveIntensity:.3,roughness:.3}),mBlink=mAmber.clone(),mLamp=mAmber.clone();
const mSeat=M({color:0x4a3f35,roughness:.9}),mRust=M({color:0x6e3b1d,roughness:1}),mPlate=M({color:0xe8e4d4,roughness:.6});
const mCone=M({color:0xe8571c,roughness:.6}),mWhite=M({color:0xeeeeea,roughness:.6}),mShard=M({color:0xcfe4ee,metalness:.6,roughness:.1});
const mLogo=M({map:logoT,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const mSpeed=M({map:speedT,roughness:.5}),mClosed=M({map:closedT,roughness:.5}),mMile=M({map:mileT,roughness:.5}),mWarn=M({map:warnT,roughness:.5}),mBill=M({map:billT,roughness:.7});
const mBack=M({color:0x8d9095,metalness:.4,roughness:.6}),mStripe=M({map:stripeT,roughness:.6});
const mRock=M({color:0x8a8174,flatShading:true,roughness:.95}),mHay=M({color:0xb99c5c,roughness:1}),mFlowY=M({color:0xe6c43c}),mFlowP=M({color:0xa07cc8});
const mTree=M({color:0x56692f,flatShading:true}),mTree2=M({color:0x45592a,flatShading:true}),mBark=M({color:0x4f3c2a,roughness:1});
const mHill=M({color:0x857f4c,flatShading:true,roughness:1}),mHill2=M({color:0x737344,flatShading:true,roughness:1});
const mMtn=M({color:0x56687c,emissive:0x5a6d83,emissiveIntensity:.6,flatShading:true,roughness:1,fog:false}),mMtn2=M({color:0x62758a,emissive:0x667a90,emissiveIntensity:.6,flatShading:true,roughness:1,fog:false});
const mBarn=M({color:0x8e3a2c,roughness:.9}),mBarnRoof=M({color:0x55524e,roughness:.8,metalness:.3}),mSilo=M({color:0xa9adb0,metalness:.5,roughness:.45});
const mPlow=M({map:plowT,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const paint=c=>M({map:grimeT,color:c,roughness:.5,metalness:.3});

/* =====================================================================
   BUILDER: parts merged per material (+ per 26 m cell / per vehicle for solid parts)
   o.pm = parent matrix (used for vehicles), o.cell = explicit cell key
   ===================================================================== */
const G={},_o=new THREE.Object3D();
function part(geo,mat,x,y,z,o={}){const solid=o.solid!==false,cast=o.cast!==false;
 _o.position.set(x,y,z);_o.rotation.set(o.rx||0,o.ry||0,o.rz||0,o.order||'XYZ');_o.scale.set(o.sx||1,o.sy||1,o.sz||1);_o.updateMatrix();
 const m=o.pm?o.pm.clone().multiply(_o.matrix):_o.matrix.clone();
 let cell='a';if(solid)cell=o.cell!=null?o.cell:(Math.floor((m.elements[12]+26)/26)+'_'+Math.floor((m.elements[14]+26)/26));
 const k=mat.uuid+(solid?'S':'n')+(cast?'c':'x')+cell;
 (G[k]||(G[k]={mat,solid,cast,list:[]})).list.push({geo,m,uw:o.uw,us:o.us||1,vs:o.vs||1})}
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
function flush(){for(const k in G){const gr=G[k];put(mergeList(gr.list),gr.mat,0,0,0,{solid:gr.solid,cast:gr.cast})}}

const BOX=new THREE.BoxGeometry(1,1,1),PL=new THREE.PlaneGeometry(1,1),CY={};
const cylG=n=>CY[n]||(CY[n]=new THREE.CylinderGeometry(1,1,1,n));
const SPH4=new THREE.SphereGeometry(1,6,4),HEMI=new THREE.SphereGeometry(1,18,7,0,PI*2,0,PI/2),CONE=new THREE.ConeGeometry(1,1,10),MTN=new THREE.ConeGeometry(1,1,7,2),ROCK=new THREE.DodecahedronGeometry(1,0);
const blk=(w,h,d,x,y,z,mat,o={})=>part(BOX,mat,x,y+h/2,z,Object.assign({uw:1.6},o,{sx:w,sy:h,sz:d}));
const obst=[];const oRect=(x,z,w,d)=>obst.push([x-w/2,x+w/2,z-d/2,z+d/2]);
const ovl=(a,b,m)=>a[0]<b[1]+m&&a[1]>b[0]-m&&a[2]<b[3]+m&&a[3]>b[2]-m;
const LP=[];// line-segment positions for every wire (single draw call)
function sagLine(a,b,sag,n){for(let i=0;i<n;i++){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*PI)*sag,a[2]+(b[2]-a[2])*t];LP.push(...p(i/n),...p((i+1)/n))}}
function ribbonGeo(pts,width,uLen,y){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],y,p[1])));const N=Math.max(8,Math.round(curve.getLength()/.5));const P=curve.getSpacedPoints(N);
 const pos=[],uv=[],nor=[],idx=[];let acc=0;for(let i=0;i<=N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;if(i)acc+=P[i].distanceTo(P[i-1]);
  const w=width/2;pos.push(P[i].x-tz*w,y,P[i].z+tx*w,P[i].x+tz*w,y,P[i].z-tx*w);nor.push(0,1,0,0,1,0);uv.push(acc/uLen,0,acc/uLen,1);if(i<N){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}

/* =====================================================================
   GROUND, ROAD, VERGE, DECALS
   ===================================================================== */
put(new THREE.PlaneGeometry(700,700),mGround,0,0,0,{rx:-PI/2,cast:false});
put(new THREE.PlaneGeometry(640,10.2),mRoad,0,.012,0,{rx:-PI/2,cast:false});
put(new THREE.PlaneGeometry(640,16),mGravel,0,.004,0,{rx:-PI/2,cast:false,solid:false});
put(new THREE.PlaneGeometry(130,60),mPlow,-55,.004,-88,{rx:-PI/2,cast:false,solid:false});
put(new THREE.PlaneGeometry(90,50),mPlow,70,.004,80,{rx:-PI/2,ry:0,cast:false,solid:false});
for(let i=0;i<10;i++)part(PL,mTar,R(-34,34),.02,R(-4.2,4.2),{rx:-PI/2,rz:rand()*6,sx:R(2,3.5),sy:R(2,3.5),solid:false,cast:false});
for(let i=0;i<8;i++)part(PL,mStain,R(-30,30),.021,(rand()<.5?-1:1)*R(1.2,2.4),{rx:-PI/2,rz:rand()*6,sx:R(1,2),sy:R(1.2,2.6),solid:false,cast:false});
for(let i=0;i<14;i++){const s=rand()<.5?-1:1;part(PL,mDirt,R(-26,26),.008,s*R(8,24),{rx:-PI/2,rz:rand()*6,sx:R(4,9),sy:R(4,9),solid:false,cast:false})}
[[[-27,1.9],[-19,1.75],[-13,.7],[-8,-.8],[-4.5,-1.5]],[[5,-1.7],[10,-1.5],[14.5,-.4],[18.5,1.1]]].forEach(p=>{part(ribbonGeo(p,1.6,2,.024),mSkid,0,0,0,{solid:false,cast:false})});
// verge pebbles
for(let i=0;i<60;i++){const s=rand()<.5?-1:1;part(ROCK,mRock,R(-30,30),0,s*R(5.3,7.4),{sx:R(.05,.16),sy:R(.04,.1),sz:R(.05,.16),ry:rand()*6,solid:false,cast:false})}

/* =====================================================================
   FIXED ROADSIDE FURNITURE (colliders: fixed numbers only)
   ===================================================================== */
// guardrail: W-beam on steel posts, waist high (0.78), north side, two short runs
function guard(x0,x1,z){const L=x1-x0,cx=(x0+x1)/2;
 for(let x=x0+.3;x<=x1-.2;x+=1.9){part(BOX,mSteel,x,.37,z-.2,{sx:.1,sy:.74,sz:.14});part(BOX,mPost,x,.6,z-.1,{sx:.12,sy:.3,sz:.1})}
 part(BOX,mRail,cx,.6,z,{sx:L,sy:.32,sz:.05,us:L/2});
 [-1,1].forEach(s=>part(BOX,mRail,cx+s*(L/2+.52),.42,z-.03,{sx:1.1,sy:.32,sz:.05,rz:-s*.34,us:.6}));
 addCol(cx,z-.1,L,.32,0,.78);oRect(cx,z-.1,L+1.4,.32)}
guard(-17,-9,-6.3);guard(7,15,-6.3);
part(BOX,mRust,12.2,.6,-6.27,{sx:.6,sy:.22,sz:.01,solid:false,cast:false});part(BOX,mRust,-11.4,.55,-6.27,{sx:.35,sy:.18,sz:.01,solid:false,cast:false});

// sign posts (thin collider)
function post(x,z,h,col){part(BOX,mSteel,x,h/2,z,{sx:.07,sy:h,sz:.07,solid:false});if(col){addCol(x,z,.14,.14,0,h);oRect(x,z,.3,.3)}}
post(-18.98,6.9,2.7,1);part(PL,mSpeed,-19.06,2.15,6.9,{sx:.75,sy:.95,ry:-PI/2,solid:false,cast:false});part(BOX,mBack,-19.03,2.15,6.9,{sx:.02,sy:.95,sz:.75,solid:false});
post(16.98,-7.4,2.8,1);part(PL,mWarn,17.06,2.3,-7.4,{sx:.78,sy:.78,ry:PI/2,rz:PI/4,solid:false,cast:false});part(PL,mBack,17.03,2.3,-7.4,{sx:.78,sy:.78,ry:-PI/2,rz:PI/4,solid:false});
post(3.02,6.7,1.15,0);part(PL,mMile,2.97,.95,6.7,{sx:.28,sy:.62,ry:-PI/2,solid:false,cast:false});
// delineator posts (visual only)
[[-23,6.4],[-9,6.4],[10,6.4],[23,6.4],[-21,-6.4],[-2,-6.4],[20.5,-6.4]].forEach(([x,z])=>{part(BOX,mWhite,x,.5,z,{sx:.08,sy:1,sz:.08,solid:false});part(BOX,z>0?mAmber:mWhite,x,.86,z-Math.sign(z)*.045,{sx:.06,sy:.12,sz:.01,solid:false,cast:false})});

// telephone poles with sagging wires (in-play poles are solid)
{const POLE=new THREE.CylinderGeometry(.11,.16,1,8),h=8.4,zP=9.5,tops=[];
 for(let x=-91;x<=91;x+=14){const inP=Math.abs(x)<26,lean=R(-.02,.02),tx=x-Math.sin(lean)*(7.7-h/2);
  part(POLE,mPole,x,h/2,zP,{sy:h,rz:lean,solid:inP,vs:4});part(BOX,mPole,tx,7.7,zP,{sx:.12,sy:.12,sz:2.2,solid:inP});
  [-1,1].forEach(s=>part(BOX,mPole,tx,7.42,zP+s*.4,{sx:.05,sy:.6,sz:.05,rx:s*.75,solid:false,cast:false}));
  [-.9,-.3,.9].forEach(dz=>part(cylG(6),mInsul,tx,7.84,zP+dz,{sx:.05,sy:.16,sz:.05,solid:false,cast:false}));
  part(BOX,mBlack,tx+.13,6.5,zP-.18,{sx:.08,sy:.12,sz:.12,solid:false,cast:false});
  if(x===7){part(cylG(10),mSteel,tx,6.6,zP+.34,{sx:.27,sy:.85,sz:.27,solid:true});sagLine([tx,6.9,zP+.34],[tx,7.84,zP+.9],.05,2)}
  if(inP){addCol(x,zP,.36,.36,0,h);oRect(x,zP,.4,.4)}tops.push(tx)}
 for(let i=0;i<tops.length-1;i++){const a=tops[i],b=tops[i+1];[-.9,-.3,.9].forEach(dz=>sagLine([a,7.92,zP+dz],[b,7.92,zP+dz],.6,10));sagLine([a+.13,6.5,zP-.18],[b+.13,6.5,zP-.18],.45,10)}}

// barbed-wire ranch fence around the field edge (visual; players are clamped inside)
{const runs=[[[-26.2,-26.2],[26.2,-26.2]],[[-26.2,26.2],[26.2,26.2]],[[-26.2,-26.2],[-26.2,-7.6]],[[-26.2,7.6],[-26.2,26.2]],[[26.2,-26.2],[26.2,-7.6]],[[26.2,7.6],[26.2,26.2]]];
 runs.forEach(([a,b])=>{const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/3.2);
  for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;part(cylG(6),mPost,x,.68,z,{sx:.065,sy:1.36,sz:.065,rx:R(-.04,.04),rz:R(-.04,.04),solid:false})}
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;[.45,.85,1.22].forEach(y=>sagLine([a[0]+(b[0]-a[0])*t0,y,a[1]+(b[1]-a[1])*t0],[a[0]+(b[0]-a[0])*t1,y,a[1]+(b[1]-a[1])*t1],.05,2))}})}

// road ends: jersey barriers (solid line) + ROAD CLOSED barricades with blinking lamps + drums
const jersey=L=>{const s=new THREE.Shape();s.moveTo(-.3,0);s.lineTo(.3,0);s.lineTo(.3,.08);s.lineTo(.12,.33);s.lineTo(.08,.81);s.lineTo(-.08,.81);s.lineTo(-.12,.33);s.lineTo(-.3,.08);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});g.translate(0,0,-L/2);return g};
const JB=jersey(2.96);
[-1,1].forEach(sx=>{const x=sx*25.65,x2=sx*27.3;
 [-4.5,-1.5,1.5,4.5].forEach(z=>part(JB,mConc,x+R(-.05,.05),0,z,{ry:R(-.03,.03),uw:1.5}));addCol(x,0,.62,12,0,.81);
 [-2.4,2.4].forEach((z,j)=>{[-1.15,1.15].forEach(dz=>{part(BOX,mWhite,x2,.85,z+dz,{sx:.09,sy:1.7,sz:.09,solid:false});part(BOX,mBlack,x2,.04,z+dz,{sx:.6,sy:.08,sz:.22,solid:false});part(SPH4,mLamp,x2,1.78,z+dz,{sx:.09,sy:.09,sz:.09,solid:false,cast:false})});
  [.55,1.0,1.45].forEach(y=>part(BOX,mStripe,x2,y,z,{sx:.04,sy:.2,sz:2.6,us:3,solid:false}));
  if(j===0){part(BOX,mBack,x2,2.08,z,{sx:.03,sy:.5,sz:1.6,solid:false});part(PL,mClosed,x2-sx*.02,2.08,z,{sx:1.6,sy:.5,ry:-sx*PI/2,solid:false,cast:false})}});
 [-5.6,5.8,7.0].forEach(z=>{const xx=x2+R(-.4,.6);part(cylG(12),mCone,xx,.48,z,{sx:.3,sy:.96,sz:.3,solid:false});[.35,.7].forEach(y=>part(cylG(12),mWhite,xx,y,z,{sx:.305,sy:.1,sz:.305,solid:false,cast:false}))})});

// the ONE extra minor cover: two spare jersey barriers dumped in the south field
part(JB,mConc,-2.52,0,15,{ry:PI/2,uw:1.5});part(JB,mConc,.52,0,15.04,{ry:PI/2+.03,uw:1.5});addCol(-1,15,6.1,.66,0,.81);oRect(-1,15,6.4,.8);

/* =====================================================================
   VEHICLES — local coords: +x = front, y up, z = side. Ground at y=0.
   ===================================================================== */
function kit(pm,cell){const P=(geo,mat,x,y,z,o={})=>part(geo,mat,x,y,z,Object.assign({pm,cell},o));
 const b=(w,h,d,x,y,z,mat,o={})=>P(BOX,mat,x,y+h/2,z,Object.assign({uw:1.6},o,{sx:w,sy:h,sz:d}));
 const c=(r,h,x,y,z,mat,o={})=>P(cylG(o.n||12),mat,x,y,z,Object.assign({},o,{sx:r,sy:h,sz:r}));
 const wheel=(x,z,r,w)=>{c(r,w,x,r,z,mRubber,{rx:PI/2,n:14});c(r*.58,w+.02,x,r,z,mRim,{rx:PI/2,n:10,solid:false});c(r*.2,w+.05,x,r,z,mBlack,{rx:PI/2,n:6,solid:false,cast:false})};
 return {P,b,c,wheel}}
const WEDGE=(()=>{const s=new THREE.Shape();s.moveTo(1.25,1.25);s.lineTo(2.05,1.25);s.lineTo(1.3,2.4);s.lineTo(1.25,2.4);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1.96,bevelEnabled:false});g.translate(0,0,-.98);return g})();
const NS={solid:false,cast:false};

function sedan(k,P,o){const {b,c,P:p,wheel}=k,ind=o.crash?mBlink:mAmber;
 [1.38,-1.42].forEach(x=>{[-1,1].forEach(s=>wheel(x,s*.8,.33,.24));b(.82,.3,1.805,x,.4,0,mBlack,{solid:false})});
 b(4.2,.2,1.6,0,.22,0,mBlack);b(4.56,.5,1.8,0,.4,0,P);
 p(BOX,P,1.6,.93,0,{sx:1.32,sy:.07,sz:1.74,rz:-.07,uw:1.6});b(.95,.08,1.74,-1.8,.9,0,P);
 b(1.75,.46,1.56,-.25,.92,0,mGlass);p(BOX,mGlass,.885,1.15,0,{sx:.7,sy:.05,sz:1.5,rz:-.715});p(BOX,mGlass,-1.36,1.15,0,{sx:.665,sy:.05,sz:1.5,rz:.764});
 b(1.85,.06,1.6,-.25,1.38,0,P);b(.09,.46,1.6,-.3,.92,0,P);b(1.82,.03,1.62,-.25,.9,0,mChrome,{solid:false});
 [-1,1].forEach(s=>{p(BOX,P,.885,1.15,s*.77,{sx:.72,sy:.07,sz:.07,rz:-.715,uw:1.6});p(BOX,P,-1.36,1.15,s*.77,{sx:.68,sy:.07,sz:.07,rz:.764,uw:1.6});
  b(.05,.12,.36,2.27,.7,s*.6,mHead);b(.05,.14,.38,-2.285,.72,s*.58,mTail);b(.04,.06,.12,2.27,.62,s*.84,ind);
  b(.16,.1,.18,.55,.98,s*.98,P);b(.05,.04,.1,.62,.97,s*.88,mBlack,NS);[.35,-.65].forEach(x=>b(.14,.03,.02,x,.78,s*.905,mChrome,NS))});
 b(.18,.2,1.84,2.3,.3,0,mBlack);b(.18,.2,1.84,-2.3,.3,0,mBlack);b(.04,.17,.9,2.285,.58,0,mBlack);
 b(.03,.12,.32,-2.39,.36,0,mPlate);b(.03,.12,.32,2.39,.34,0,mPlate);
 [.55,-.45,-1.35].forEach(x=>b(.02,.46,1.81,x,.43,0,mBlack,NS));
 b(.6,.08,.01,-1.0,.55,-.905,mRust,NS);b(.4,.01,.3,1.9,.97,-.4,mRust,NS);
 if(o.door){b(.9,.44,.01,.08,.44,.905,mSeat,NS);b(.5,.45,.5,-.1,.5,.42,mSeat,{solid:false});b(.06,.36,.06,.62,.98,.3,mBlack,NS);
  const a=1.05,cx=.53-.46*Math.cos(a),cz=.9+.46*Math.sin(a);p(BOX,P,cx,.66,cz,{sx:.92,sy:.5,sz:.06,ry:a,uw:1.6});p(BOX,mGlass,cx,1.13,cz,{sx:.8,sy:.42,sz:.03,ry:a})}}

function pickup(k,P,o){const {b,c,P:p,wheel}=k,ind=o.crash?mBlink:mAmber;
 [1.75,-1.65].forEach(x=>{[-1,1].forEach(s=>wheel(x,s*.88,.4,.28));b(1.0,.3,2.01,x,.58,0,mBlack,{solid:false})});
 b(5.0,.3,1.6,0,.3,0,mBlack);b(1.55,.62,2.0,1.95,.58,0,P);b(1.4,.62,2.0,.45,.58,0,P);
 b(1.2,.62,1.84,.4,1.2,0,mGlass);p(BOX,mGlass,1.15,1.51,0,{sx:.69,sy:.04,sz:1.8,rz:-1.12});b(1.3,.08,1.92,.38,1.82,0,P);b(.12,.62,1.92,-.2,1.2,0,P);
 b(2.6,.3,2.0,-1.5,.58,0,P);b(2.5,.06,1.8,-1.5,.88,0,mBlack);b(.1,.42,2.0,-2.75,.88,0,P);b(.1,.42,2.0,-.25,.88,0,P);
 b(.06,.42,1.5,2.73,.66,0,mChrome);b(.05,.3,1.3,2.75,.72,0,mBlack);b(.22,.22,2.06,2.8,.36,0,mChrome);b(.16,.2,2.04,-2.85,.42,0,mChrome);
 b(.03,.13,.34,-2.93,.45,0,mPlate);b(.02,.6,2.01,1.15,.6,0,mBlack,NS);
 [-1,1].forEach(s=>{b(2.6,.42,.1,-1.5,.88,s*.95,P);p(BOX,P,1.15,1.51,s*.93,{sx:.7,sy:.07,sz:.07,rz:-1.12,uw:1.6});
  c(.11,.05,2.75,.95,s*.72,mHead,{rz:PI/2,n:10});b(.05,.26,.12,-2.81,.95,s*.9,mTail);b(.04,.08,.16,2.74,.72,s*.88,ind);
  b(.08,.18,.12,1.05,1.38,s*1.08,mChrome);b(.2,.03,.03,1.05,1.45,s*1.0,mChrome,{solid:false});b(.16,.03,.02,.85,1.08,s*1.005,mChrome,NS)});
 [[1.6,.7,1],[2.2,.65,-1],[-2.2,.7,1],[-1.0,.62,-1],[.3,.66,1]].forEach(([x,y,s])=>b(.36,.2,.01,x,y,s*1.005,mRust,NS));b(.5,.01,.45,2.1,1.2,.35,mRust,NS);
 c(.36,.22,-1.9,1.05,-.35,mRubber,{n:14});c(.2,.24,-1.9,1.05,-.35,mRim,{n:10,solid:false});b(.6,.5,.6,-.9,.94,.42,mats.crate,{ry:.2,uw:0})}

function van(k,P,o){const {b,c,P:p,wheel}=k,ind=o.crash?mBlink:mAmber;
 [1.85,-1.75].forEach(x=>{[-1,1].forEach(s=>wheel(x,s*.92,.38,.26));b(.95,.3,2.105,x,.45,0,mBlack,{solid:false})});
 b(5.2,.3,1.8,0,.25,0,mBlack);b(4.05,2.2,2.1,-.775,.45,0,P);b(1.5,.8,2.0,2.0,.45,0,P);
 p(BOX,P,2.38,1.27,0,{sx:.82,sy:.06,sz:1.98,rz:-.1,uw:1.6});p(WEDGE,mGlass,0,0,0);b(.1,.05,1.98,1.3,2.38,0,P);
 b(4.05,.04,2.14,-.775,2.6,0,mBlack,{solid:false});b(.05,.34,1.5,2.76,.7,0,mBlack);[0,1,2].forEach(i=>b(.04,.03,1.4,2.79,.74+i*.1,0,mChrome,NS));
 b(.2,.26,2.12,2.82,.32,0,mBlack);b(.22,.22,2.12,-2.86,.34,0,mBlack);b(.02,2.05,.02,-2.81,.5,0,mBlack,NS);b(.03,.14,.34,-2.89,.5,0,mPlate);
 [-1,1].forEach(s=>{p(BOX,P,1.675,1.825,s*.97,{sx:1.38,sy:.08,sz:.08,rz:-.993,uw:1.6});
  b(.05,.16,.36,2.77,.98,s*.72,mHead);b(.04,.08,.14,2.77,.8,s*.88,ind);b(.06,.32,.14,1.62,1.55,s*1.2,mBlack);b(.3,.03,.03,1.5,1.7,s*1.09,mBlack,{solid:false});
  b(.05,.5,.14,-2.81,.62,s*.92,mTail);b(.05,.1,.14,-2.81,1.16,s*.92,ind);b(.08,.06,.15,1.2,2.62,s*.9,mAmber);b(.03,.05,.2,-2.81,1.35,s*.18,mChrome,NS);
  p(PL,mLogo,-1.2,1.62,s*1.056,{sx:2.4,sy:.83,ry:s>0?0:PI,solid:false,cast:false});
  b(.02,1.85,.01,.2,.5,s*1.052,mBlack,NS);b(.02,.78,.01,1.27,.47,s*1.002,mBlack,NS);b(.16,.03,.02,1.05,.95,s*1.01,mChrome,NS)})}

function semi(k,P,o){const {b,c,P:p,wheel}=k,ind=o.crash?mBlink:mAmber;
 [-1,1].forEach(s=>{wheel(2.3,s*1.02,.52,.32);[-1.25,-2.55].forEach(x=>{wheel(x,s*1.06,.52,.3);wheel(x,s*.72,.52,.3)})});
 b(6.6,.3,.9,-.1,.55,0,mBlack);b(2.0,.1,1.5,-2.25,.85,0,mBlack);c(.62,.08,-2.1,.99,0,mSteel,{n:14});
 b(1.8,2.05,2.4,.6,.95,0,P);b(1.15,2.2,2.4,-.875,.95,0,P);p(BOX,P,.45,3.08,0,{sx:1.5,sy:.1,sz:2.3,rz:.12,uw:1.6});
 b(1.8,.95,2.2,2.4,1.0,0,P);p(BOX,P,2.4,1.97,0,{sx:1.84,sy:.08,sz:2.1,rz:-.06,uw:1.6});
 b(.06,.85,1.3,3.31,1.0,0,mChrome);b(.06,.72,1.12,3.33,1.06,0,mBlack);for(let i=0;i<5;i++)b(.04,.04,1.12,3.36,1.12+i*.14,0,mChrome,NS);
 b(.32,.36,2.5,3.36,.5,0,mChrome);b(.05,.75,2.2,1.52,2.0,0,mGlass);b(.07,.75,.07,1.53,2.0,0,P);b(.9,.62,2.42,.95,2.05,0,mGlass);b(.3,.08,2.3,1.62,2.86,0,P);
 b(2.95,.08,2.42,.025,1.55,0,mWhite,{solid:false,uw:0});
 for(let i=-2;i<=2;i++)b(.06,.06,.1,1.5,2.98,i*.35,mAmber,NS);c(.05,.5,.7,3.13,.45,mChrome,{rz:PI/2,n:6,solid:false});
 [-1,1].forEach(s=>{b(1.3,.12,.28,2.35,1.0,s*1.17,P);b(2.5,.06,.55,-1.9,1.12,s*.98,mBlack);b(.03,.6,.5,-3.25,.35,s*.98,mRubber,{solid:false});
  c(.1,3.1,-1.6,2.55,s*1.08,mChrome,{n:10});c(.12,.08,-1.6,4.1,s*1.08,mBlack,{n:10,solid:false});
  c(.3,1.3,.35,.72,s*1.06,mChrome,{rz:PI/2,n:14});b(.45,.05,.3,1.25,.55,s*1.14,mChrome);
  b(.06,.04,.3,1.62,2.45,s*1.32,mChrome,{solid:false});b(.08,.5,.22,1.66,2.0,s*1.47,mChrome);
  b(.06,.18,.36,3.31,1.25,s*.88,mHead);b(.08,.1,.18,3.32,1.48,s*.88,ind);b(.05,.1,.25,-3.42,.72,s*.4,mTail);b(.05,.1,.12,-3.42,.72,s*.7,ind);
  b(.02,1.0,.01,-.25,1.0,s*1.205,mBlack,NS);b(.18,.03,.02,1.1,1.75,s*1.21,mChrome,NS)})}

const VEH=[
 {f:semi,c:0x9e2f25,cols:[[-3.45,-1.45,-1.25,1.25,0,1.18],[-1.45,1.55,-1.25,1.25,0,3.12],[1.55,3.5,-1.15,1.15,0,1.98]]},
 {f:van,c:0xe9e6de,cols:[[-2.85,1.25,-1.06,1.06,0,2.65],[1.25,2.9,-1.06,1.06,0,1.28],[1.25,1.75,-1,1,1.28,2.2]]},
 {f:pickup,c:0xb7773b,cols:[[-.25,2.9,-1.02,1.02,0,1.22],[-.25,1.3,-.96,.96,1.22,1.88],[-2.85,-.25,-1.02,1.02,0,.94],[-2.85,-.25,.88,1.02,.94,1.3],[-2.85,-.25,-1.02,-.88,.94,1.3],[-2.85,-2.65,-.88,.88,.94,1.3]]},
 {f:sedan,c:0x86b5a5,cols:[[-2.3,2.3,-.92,.92,0,.95],[-1.6,1.1,-.8,.8,.95,1.44]]}];
VEH.forEach(V=>{V.lb=[Math.min(...V.cols.map(c=>c[0])),Math.max(...V.cols.map(c=>c[1])),Math.min(...V.cols.map(c=>c[2])),Math.max(...V.cols.map(c=>c[3]))]});
// world-space axis-aligned colliders: yaw is a multiple of 90deg, sk (<=12deg) only skews the mesh; boxes grow a bit to roughly cover it
function vRects(V,x,z,yaw,sk){const a=yaw+sk,ca=Math.cos(a),sa=Math.sin(a),swap=Math.abs(Math.sin(yaw))>.5,cs=Math.cos(sk),ss=Math.abs(Math.sin(sk));
 return V.cols.map(c=>{const lx=(c[0]+c[1])/2,lz=(c[2]+c[3])/2;let hx=(c[1]-c[0])/2,hz=(c[3]-c[2])/2;if(swap){const t=hx;hx=hz;hz=t}
  const wx=x+lx*ca+lz*sa,wz=z-lx*sa+lz*ca,ex=hx+(hx*cs+hz*ss-hx)*.55,ez=hz+(hz*cs+hx*ss-hz)*.55;return [wx-ex,wx+ex,wz-ez,wz+ez,c[4],c[5]]})}
const uni=rs=>[Math.min(...rs.map(r=>r[0])),Math.max(...rs.map(r=>r[1])),Math.min(...rs.map(r=>r[2])),Math.max(...rs.map(r=>r[3]))];
function fits(rs,x,z,placed){if(Math.abs(x)>20||Math.abs(z)>20)return false;
 for(const r of rs){if(r[0]<-22||r[1]>22||r[2]<-22||r[3]>22)return false;for(const o of obst)if(ovl(r,o,.45))return false}
 const u=uni(rs);for(const q of placed){if(Math.hypot(q.x-x,q.z-z)<9||ovl(u,q.u,2.4))return false}return true}
// --- per-match layout (vrand, fixed call order) ---
const crashI=Math.floor(vrand()*4)%4,doorOpen=vrand()<.7,placed=[];
const FALL=[[-13,-1.8,0,.03],[12,4.2,PI,-.05],[-2,-10,PI/2,.12],[2,10.5,0,-.08]];
VEH.forEach((V,i)=>{let best=null;
 for(let a=0;a<80&&!best;a++){let m=vrand();if(i===crashI)m=vrand()<.5?.95:.8;
  const s=vrand()<.5?-1:1,x=VR(-17,17);let z,yaw,sk;
  if(m<.42){z=s*VR(1.5,2.1);yaw=(s>0?0:PI)+(vrand()<.2?PI:0);sk=VR(-.07,.07)}        // parked in a lane
  else if(m<.72){z=s*VR(3.8,4.4);yaw=(s>0?0:PI)+(vrand()<.25?PI:0);sk=VR(-.12,.12)}  // pulled onto the shoulder
  else if(m<.9){z=s*VR(7.5,13);yaw=Math.floor(vrand()*4)*PI/2;sk=VR(-.21,.21)}      // ran off into the field
  else{z=VR(-1.3,1.3);yaw=s*PI/2;sk=VR(-.21,.21)}                                    // spun across the road
  const rs=vRects(V,x,z,yaw,sk);if(fits(rs,x,z,placed))best={x,z,yaw,sk,rs}}
 if(!best){const f=FALL[i];best={x:f[0],z:f[1],yaw:f[2],sk:f[3],rs:vRects(V,f[0],f[1],f[2],f[3])}}
 best.crash=i===crashI;best.u=uni(best.rs);best.V=V;placed.push(best)});
const smokeAt=[];
placed.forEach((q,i)=>{const V=q.V,lb=V.lb,pm=new THREE.Matrix4().makeRotationY(q.yaw+q.sk).setPosition(q.x,0,q.z);
 const k=kit(pm,'v'+i);V.f(k,paint(V.c),{crash:q.crash,door:doorOpen});
 part(PL,mAO,(lb[0]+lb[1])/2,.023,0,{pm,rx:-PI/2,sx:lb[1]-lb[0]+.9,sy:lb[3]-lb[2]+.9,solid:false,cast:false});
 q.rs.forEach(r=>addCol((r[0]+r[1])/2,(r[2]+r[3])/2,r[1]-r[0],r[3]-r[2],r[4],r[5]));
 if(q.crash){// warning triangle behind, glass shards at the nose, smoke from the engine, skid marks if on the road
  const tri=new THREE.Shape();tri.moveTo(-.24,0);tri.lineTo(.24,0);tri.lineTo(0,.42);tri.closePath();const tg=new THREE.ShapeGeometry(tri);
  part(tg,mTail,lb[0]-2.6,.04,.4,{pm,ry:-PI/2,solid:false,cast:false});part(tg,mBack,lb[0]-2.59,.04,.4,{pm,ry:PI/2,solid:false,cast:false});
  for(let j=0;j<16;j++)part(BOX,mShard,lb[1]+VR(-.3,1.8),.012,VR(-1.2,1.2),{pm,ry:vrand()*3,sx:VR(.03,.09),sy:.01,sz:VR(.03,.08),solid:false,cast:false});
  const top=Math.max(...V.cols.filter(c=>c[1]>=lb[1]-.01).map(c=>c[5]));smokeAt.push(new THREE.Vector3(lb[1]-.8,top,0).applyMatrix4(pm));
  if(Math.abs(q.z)<5){const d=vrand()<.5?-1:1,lz=Math.sign(q.z||1)*1.8;part(ribbonGeo([[q.x+d*18,lz],[q.x+d*10,lz*.8],[q.x+d*4,q.z*.6],[q.x+d*1.5,q.z]],1.7,2,.025),mSkid,0,0,0,{solid:false,cast:false})}}});
const inVeh=(x,z,pad)=>placed.some(q=>ovl([x,x,z,z],q.u,pad));

/* =====================================================================
   CONES (visual only, skip any spot a vehicle landed on)
   ===================================================================== */
function cone(x,z,lying,ry){if(inVeh(x,z,.35))return;const pm=new THREE.Matrix4().makeTranslation(x,0,z).multiply(new THREE.Matrix4().makeRotationY(ry));
 if(lying)pm.multiply(new THREE.Matrix4().makeTranslation(0,.2,0)).multiply(new THREE.Matrix4().makeRotationZ(PI/2)).multiply(new THREE.Matrix4().makeTranslation(0,-.2,0));
 part(BOX,mBlack,0,.025,0,{pm,sx:.4,sy:.05,sz:.4,solid:false});part(CONE,mCone,0,.36,0,{pm,sx:.17,sy:.62,sz:.17,solid:false});part(cylG(10),mWhite,0,.4,0,{pm,sx:.08,sy:.08,sz:.08,solid:false,cast:false})}
[[4,.35],[5.6,.9],[7.2,1.45],[8.8,2.0],[10.4,2.55]].forEach(([x,z])=>cone(x,z,0,R(0,3)));
cone(12.2,1.1,1,.8);cone(-9.5,-3.2,1,2.4);cone(-18.4,-4.9,0,.3);cone(-19.5,-4.7,0,1.1);cone(-5.2,4.6,0,.2);
// lost tyre + hubcap on the shoulder (flat, visual)
part(new THREE.TorusGeometry(.33,.13,8,16),mRubber,-14.2,.13,4.7,{rx:PI/2,solid:false});part(cylG(12),mRim,6.3,.02,-4.6,{sx:.2,sy:.03,sz:.2,solid:false,cast:false});

/* =====================================================================
   GRASS, FLOWERS
   ===================================================================== */
{const gq=new THREE.PlaneGeometry(.9,.55);gq.translate(0,.27,0);
 for(let t=0;t<1500;t++){// every iteration draws the same number of rand() values so the sequence never depends on the per-match layout
  const far=t%3===0,x=far?R(-46,46):R(-25.5,25.5),z=far?(rand()<.5?-1:1)*R(26,46):R(-25.5,25.5),s0=R(.6,1.3),ry=rand()*3,fl=rand(),fc=rand(),fx=R(-.2,.2),fy=R(.3,.48),fz=R(-.2,.2);
  if(Math.abs(z)<6.9||inVeh(x,z,.25)||obst.some(o=>ovl([x,x,z,z],o,.25)))continue;
  const s=s0*(far?1.5:1)*(Math.abs(z)<8.2?.8:1);part(gq,mGrass,x,0,z,{ry,sx:s,sy:s,sz:s,solid:false,cast:false});part(gq,mGrass,x,0,z,{ry:ry+PI/2,sx:s,sy:s,sz:s,solid:false,cast:false});
  if(fl<.16)part(SPH4,fc<.6?mFlowY:mFlowP,x+fx,fy*s,z+fz,{sx:.05,sy:.035,sz:.05,solid:false,cast:false})}}

/* =====================================================================
   DISTANT SCENERY (visual only): trees, poplar windbreak, hay bales, hills, farm, billboard, mountains
   ===================================================================== */
{const o=new THREE.Object3D(),NR=70,NP=36,tr=new THREE.CylinderGeometry(.16,.26,3,5);tr.translate(0,1.5,0);
 const trunks=new THREE.InstancedMesh(tr,mBark,NR+NP),crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7,0),mTree,NR),pop=new THREE.InstancedMesh(new THREE.ConeGeometry(1.3,7,6),mTree2,NP);
 for(let i=0;i<NR;i++){let x,z;do{const a=rand()*PI*2,r=R(34,170);x=Math.cos(a)*r;z=Math.sin(a)*r}while(Math.abs(z)<11||(Math.abs(x)<30&&Math.abs(z)<30));
  const s=R(.8,1.6);o.position.set(x,0,z);o.rotation.set(0,rand()*6,0);o.scale.set(s,s,s);o.updateMatrix();trunks.setMatrixAt(i,o.matrix);
  o.position.y=3.6*s;o.scale.set(s*R(.9,1.3),s*R(.8,1.1),s*R(.9,1.3));o.updateMatrix();crowns.setMatrixAt(i,o.matrix)}
 for(let i=0;i<NP;i++){const x=-122+i*7+R(-1.5,1.5),z=-50+R(-1,1),s=R(.85,1.25);o.position.set(x,0,z);o.rotation.set(0,rand()*6,0);o.scale.set(s,s,s);o.updateMatrix();trunks.setMatrixAt(NR+i,o.matrix);
  o.position.y=5.4*s;o.updateMatrix();pop.setMatrixAt(i,o.matrix)}
 [trunks,crowns,pop].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)});}
for(let i=0;i<14;i++){const s=rand()<.5?-1:1,x=R(-80,80),z=s*R(31,72);part(cylG(14),mHay,x,.72,z,{sx:.75,sy:1.3,sz:.75,rz:PI/2,ry:rand()*3,order:'YXZ',solid:false})}
for(let i=0;i<14;i++){const s=i%2?1:-1,sz=R(25,48),z=s*(sz+R(40,120)),x=R(-220,220);part(HEMI,rand()<.5?mHill:mHill2,x,-.5,z,{sx:R(35,75),sy:R(6,18),sz,ry:rand()*3,solid:false,cast:false})}
[[1,-240],[-1,240]].forEach(([s,x])=>{for(let k=0;k<3;k++)part(HEMI,mHill2,x+s*R(-10,30),-.5,R(-90,90)+(k-1)*60,{sx:R(40,60),sy:R(8,16),sz:R(30,45),solid:false,cast:false})});
for(let i=0;i<20;i++){const a=i/20*PI*2+R(-.08,.08),r=R(285,330);part(MTN,i%2?mMtn:mMtn2,Math.cos(a)*r,0,Math.sin(a)*r,{sx:R(55,100),sy:R(38,92),sz:R(55,100),ry:rand()*3,solid:false,cast:false})}
// farm: red barn + silo, billboard by the road beyond the east barricade
{const x=-75,z=-98;part(BOX,mBarn,x,3,z,{sx:10,sy:6,sz:14,solid:false});part(cylG(3),mBarnRoof,x,7.33,z,{sx:6.06,sy:14.4,sz:2.67,rx:-PI/2,solid:false});
 part(BOX,mWhite,x+5.02,2,z,{sx:.05,sy:3.6,sz:3.4,solid:false,cast:false});part(cylG(16),mSilo,x+9,7.5,z-3,{sx:2.6,sy:15,sz:2.6,solid:false});part(HEMI,mSilo,x+9,15,z-3,{sx:2.6,sy:2,sz:2.6,solid:false})}
{const x=46,z=-14;[-2.6,2.6].forEach(dz=>part(BOX,mPost,x+.15,2.6,z+dz,{sx:.25,sy:5.2,sz:.25,solid:false}));part(BOX,mBack,x+.06,5.5,z,{sx:.1,sy:3.1,sz:8.1,solid:false});
 part(PL,mBill,x,5.5,z,{sx:8,sy:3,ry:-PI/2,solid:false,cast:false});}

flush();

// all wires in one draw call
{const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(LP,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x26272a}));ln.frustumCulled=false;scene.add(ln)}

// smoke wisps from the crashed vehicle's engine
const puffs=[];smokeAt.forEach(p=>{for(let i=0;i<5;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeT,color:0x8a8780,transparent:true,opacity:0,depthWrite:false}));scene.add(sp);puffs.push({sp,p,ph:i/5})}});
onFrame(t=>{const on=Math.floor(t/430)%2,on2=Math.floor(t/560)%2;
 mBlink.emissiveIntensity=on?2.4:.06;mLamp.emissiveIntensity=on2?2.2:.1;
 for(const f of puffs){const u=(t*.00018+f.ph)%1;f.sp.position.set(f.p.x+u*1.4+Math.sin(u*5+f.ph*9)*.2,f.p.y+.1+u*4.5,f.p.z+u*.6);const sc=.5+u*2.6;f.sp.scale.set(sc,sc,1);f.sp.material.opacity=Math.min(u*5,1)*(1-u)*.38;f.sp.material.rotation=u*2+f.ph*6}});

return {sky:{top:0x3f7fcf,hor:0xcfe1ee},fog:{color:0xc8d9e6,near:60,far:260},sun:{color:0xfff3df,intensity:2.5,pos:[-26,42,14]},hemi:{sky:0xc4dcff,ground:0x9a8458,intensity:.68},exposure:1.05,mini:'#9c8a5c'};
}};
