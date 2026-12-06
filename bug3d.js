/* Native Catch v3: original cartoon-style 3D bug models built with three.js.
   Each of the 80 groups has its own model drawn after the real animal (smooth segmented bodies, jointed legs,
   shaped and painted wings, fur and toon shading). Models face +z, stand on y=0 and are fitted to about 2 units long. */
(function(){
"use strict";
const T=window.THREE;const NC3D={ok:false};window.NC3D=NC3D;if(!T)return;
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x||0,y||0,z||0),UP=V(0,1,0),ZF=V(0,0,1);
const mir=f=>{f(1);f(-1)};
const rng=s=>()=>(s=(s*9301+49297)%233280)/233280;
/* ---------- materials ---------- */
const grad=(()=>{const d=new Uint8Array([78,78,78,255,150,150,150,255,212,212,212,255,255,255,255,255]);const t=new T.DataTexture(d,4,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
function pushOut(m,w,key){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*"+w.toFixed(4)+";")};m.customProgramCacheKey=()=>key+w.toFixed(4);return m}
const OL=pushOut(new T.MeshBasicMaterial({color:0x1d140e,side:T.BackSide}),.024,"ol"),OLT=pushOut(new T.MeshBasicMaterial({color:0x1d140e,side:T.BackSide}),.012,"ol");
const MC={};const cache=(k,f)=>MC[k]||(MC[k]=f());
const tn=c=>cache("t"+c,()=>new T.MeshToonMaterial({color:c,gradientMap:grad}));
const gl=(c,sh)=>cache("g"+c+"|"+(sh||60),()=>new T.MeshPhongMaterial({color:c,shininess:sh||60,specular:0x8a8a8a}));
const mt=(c,sp)=>cache("m"+c+(sp||""),()=>new T.MeshPhongMaterial({color:c,shininess:85,specular:new T.Color(sp||"#d8d8d8"),emissive:new T.Color(c).multiplyScalar(.18)}));
const bs=c=>cache("b"+c,()=>new T.MeshBasicMaterial({color:c}));
const dbl=c=>cache("d"+c,()=>new T.MeshToonMaterial({color:c,gradientMap:grad,side:T.DoubleSide}));
const MAT=m=>typeof m==="string"?tn(m):m;
const own=m=>{m.userData.own=1;return m};
function cTex(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
/* body painters: x = around the body (0.5 is the top, 0.25 and 0.75 the sides), y = 0 at the front to 1 at the back */
const PN={
 band:(x,c,v0,v1)=>{x.fillStyle=c;x.fillRect(0,v0,1,v1-v0)},
 bands:(x,c,n,v0,v1,f)=>{x.fillStyle=c;const d=(v1-v0)/n;for(let i=0;i<n;i++)x.fillRect(0,v0+i*d,1,d*(f==null?.5:f))},
 rings:(x,c,n,v0,v1,w)=>{x.fillStyle=c;w=w||.008;for(let i=1;i<n;i++){const v=v0+(v1-v0)*i/n;x.fillRect(0,v-w,1,w*2)}},
 stripe:(x,c,w,v0,v1,du)=>{x.fillStyle=c;v0=v0==null?0:v0;v1=v1==null?1:v1;mir(s=>x.fillRect(.5+s*(du||0)-w/2,v0,w,v1-v0))},
 spots:(x,c,L)=>{x.fillStyle=c;for(const p of L)mir(s=>{x.beginPath();x.ellipse(.5+s*p[0],p[1],p[2],p[3]==null?p[2]:p[3],0,0,7);x.fill()})},
 dots:(x,c,n,r,v0,v1,uw,seed)=>{const R=rng(seed||7);x.fillStyle=c;for(let i=0;i<n;i++){const du=R()*(uw==null?.45:uw),v=v0+R()*(v1-v0),rr=r*(.6+R()*.8);mir(s=>{x.beginPath();x.ellipse(.5+s*du,v,rr,rr,0,0,7);x.fill()})}},
 mottle:(x,c,n,r,seed)=>{const R=rng(seed||3);x.fillStyle=c;for(let i=0;i<n;i++){x.beginPath();x.ellipse(R(),R(),r*(.5+R()),r*(.5+R()),R()*3,0,7);x.fill()}},
 belly:(x,c,w)=>{x.fillStyle=c;x.fillRect(0,0,w,1);x.fillRect(1-w,0,w,1)},
 chev:(x,c,n,v0,v1,w,h)=>{x.strokeStyle=c;x.lineWidth=w||.025;x.lineJoin="round";for(let i=0;i<n;i++){const v=v0+(v1-v0)*i/Math.max(1,n-1);x.beginPath();x.moveTo(.5-(h||.18),v+.06);x.lineTo(.5,v);x.lineTo(.5+(h||.18),v+.06);x.stroke()}},
 folium:(x,c,v0,v1,w)=>{x.fillStyle=c;x.beginPath();x.moveTo(.5,v0);const N=10;for(let k=0;k<=N;k++){const t=k/N;x.lineTo(.5+w*Math.sin(PI*t)*(k%2?.7:1),v0+(v1-v0)*t)}for(let k=N;k>=0;k--){const t=k/N;x.lineTo(.5-w*Math.sin(PI*t)*(k%2?.7:1),v0+(v1-v0)*t)}x.fill()},
 hour:(x,c)=>{x.fillStyle=c;for(const u of[0,1]){x.beginPath();x.moveTo(u-.08,.28);x.lineTo(u+.08,.28);x.lineTo(u,.45);x.lineTo(u+.08,.62);x.lineTo(u-.08,.62);x.lineTo(u,.45);x.closePath();x.fill()}},
 lunule:(x,c,L)=>{x.fillStyle=c;for(const p of L)mir(s=>{x.beginPath();x.ellipse(.5+s*p[0],p[1],p[2],p[3],s*(p[4]||0),0,7);x.fill()})},
 fade:(x,c,v0,v1)=>{const g=x.createLinearGradient(0,v0,0,v1);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,v0,1,v1-v0)},
 seam:(x,c)=>PN.stripe(x,c||"rgba(20,14,10,.7)",.012),
 striae:(x,c,n)=>{x.fillStyle=c;for(let i=1;i<=n;i++)mir(s=>x.fillRect(.5+s*i*.032-.004,.03,.008,.94))},
 zig:(x,c,v,w)=>{x.strokeStyle=c;x.lineWidth=w||.03;x.lineJoin="round";x.beginPath();for(let k=0;k<=8;k++)x[k?"lineTo":"moveTo"](.22+k*.07,v+(k%2?.05:-.02));x.stroke()},
 ring:(x,c,du,v,r,w)=>{x.strokeStyle=c;x.lineWidth=w||.02;mir(s=>{x.beginPath();x.ellipse(.5+s*du,v,r,r,0,0,7);x.stroke()})}
};
function paint(base,ops){return cTex(256,256,x=>{x.setTransform(256,0,0,256,0,0);x.fillStyle=base;x.fillRect(0,0,1,1);for(const o of ops||[])PN[o[0]](x,...o.slice(1))})}
function pm(base,ops,o){o=o||{};const t=paint(base,ops);return own(o.gloss?new T.MeshPhongMaterial({map:t,shininess:o.gloss,specular:o.spec||0x777777,emissive:o.em?new T.Color(o.em):0}):new T.MeshToonMaterial({map:t,gradientMap:grad}))}
/* fur shells */
let FT=null;
function furTex(){if(FT)return FT;const R=rng(11);FT=cTex(64,64,x=>{const d=x.createImageData(64,64);for(let i=0;i<4096;i++){const v=R()*255|0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0)});
  FT.colorSpace=T.NoColorSpace;FT.wrapS=FT.wrapT=T.RepeatWrapping;FT.repeat.set(6,9);FT.magFilter=FT.minFilter=T.NearestFilter;FT.generateMipmaps=false;return FT}
function furM(p,i,n,len){const k=.62+.38*i/n;p=Object.assign({},p);p.color=p.color?p.color.clone().multiplyScalar(k):new T.Color(k,k,k);const m=new T.MeshToonMaterial(Object.assign({gradientMap:grad,alphaMap:furTex(),alphaTest:.3+.55*i/n},p));const off=(len*i/n).toFixed(4);
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*"+off+";")};m.customProgramCacheKey=()=>"fur"+off;return m}
function addFur(me,g,f){const A=Array.isArray(f),len=A?f[0]:f,c=A?f[1]:null,n=(A&&f[2])||4;const bm=me.material;
  for(let i=1;i<=n;i++){let m;if(c)m=cache("f"+c+i+n+len,()=>furM({color:new T.Color(c)},i,n,len));else if(bm.map)m=own(furM({map:bm.map},i,n,len));else{const h=bm.color.getHexString();m=cache("f#"+h+i+n+len,()=>furM({color:bm.color.clone()},i,n,len))}
    me.add(new T.Mesh(g,m))}}
/* ---------- geometry ---------- */
const SPH=new T.SphereGeometry(1,20,14);
function lathe(l,R,o){o=o||{};const segs=o.segs||0,n=Math.max(o.n||22,segs*6),pk=o.pk==null?.5:o.pk,q=o.q==null?.6:o.q,p=Math.log(.5)/Math.log(pk),rid=o.ridge==null?.1:o.ridge;const pts=[];
  for(let i=0;i<=n;i++){const t=i/n,u=Math.pow(t,p);let r=R*Math.pow(Math.max(0,Math.sin(PI*u)),q);if(segs&&t>.03&&t<.97)r*=1-rid*Math.pow(1-Math.abs(Math.sin(PI*segs*t)),6);pts.push(new T.Vector2(i===0||i===n?0:Math.max(r,.002),-l/2+l*t))}
  const g=new T.LatheGeometry(pts,o.rs||24);g.rotateX(PI/2);if(o.flat||o.wide)g.scale(o.wide||1,o.flat||1,1);return g}
function mesh(par,g,m,o){o=o||{};const me=new T.Mesh(g,MAT(m));par.add(me);if(o.ol!==false)me.add(new T.Mesh(g,o.thin?OLT:OL));if(o.fur)addFur(me,g,o.fur);return me}
function blob(par,l,R,z,y,m,o){o=o||{};const me=mesh(par,lathe(l,R,o),m,o);me.position.set(o.x||0,y,z);me.rotation.set(o.tilt||0,o.yaw||0,o.roll||0);return me}
function ell(par,rx,ry,rz,m,x,y,z,o){const g=SPH.clone();g.scale(rx,ry,rz);const me=mesh(par,g,m,o);me.position.set(x||0,y||0,z||0);return me}
function seg(par,a,b,r1,r2,m,o){const d=V().subVectors(b,a),L=Math.max(1e-4,d.length());const g=new T.CylinderGeometry(r2,r1,L,8,1);g.translate(0,L/2,0);const me=mesh(par,g,m,Object.assign({thin:1},o));me.position.copy(a);me.quaternion.setFromUnitVectors(UP,d.normalize());return me}
function segB(par,a,b,R,m,o){const d=V().subVectors(b,a),L=d.length();const me=mesh(par,lathe(L,R,o),m,o);me.position.copy(a).lerp(b,.5);me.quaternion.setFromUnitVectors(ZF,d.normalize());if(o&&o.roll)me.rotateZ(o.roll);return me}
const TV=V();
function tube(par,pts,r0,r1,m,o){o=o||{};const c=new T.CatmullRomCurve3(pts.map(p=>Array.isArray(p)?V(p[0],p[1],p[2]):p));const ts=o.ts||14,rs=6;const g=new T.TubeGeometry(c,ts,1,rs,false);const pa=g.attributes.position;
  for(let i=0;i<=ts;i++){const ctr=c.getPointAt(i/ts);const r=r0+(r1-r0)*i/ts;for(let j=0;j<=rs;j++){const k=i*(rs+1)+j;TV.fromBufferAttribute(pa,k).sub(ctr).multiplyScalar(r).add(ctr);pa.setXYZ(k,TV.x,TV.y,TV.z)}}
  g.computeVertexNormals();const me=mesh(par,g,m,Object.assign({thin:1},o));const e=pts[pts.length-1];ell(par,r1,r1,r1,m,e[0]!=null?e[0]:e.x,e[1]!=null?e[1]:e.y,e[2]!=null?e[2]:e.z,{ol:false});return me}
/* eyes: glossy compound eye with a cartoon pupil and highlight */
function cEye(par,s,x,y,z,r,c,o){o=o||{};const ry=o.ry||1,rz=o.rz||1;const e=ell(par,r,r*ry,r*rz,o.m||gl(c,55),s*x,y,z,{thin:1});if(o.pupil===false)return e;
  const d=V(s*(o.dx==null?.7:o.dx),o.dy==null?.12:o.dy,o.dz==null?.7:o.dz).normalize();const pr=o.pr||.46;
  const p=ell(par,r*pr,r*pr*Math.min(ry,1.2),r*.2,bs(o.pc||"#120c08"),0,0,0,{ol:false});p.position.set(s*x+d.x*r*.9,y+d.y*r*ry*.9,z+d.z*r*rz*.9);p.quaternion.setFromUnitVectors(ZF,d);
  const hd=V(d.x*.55-s*.12,.8,d.z*.55+.15).normalize();const h=ell(par,r*.2,r*.2,r*.07,bs("#ffffff"),0,0,0,{ol:false});h.position.set(s*x+hd.x*r*.98,y+hd.y*r*ry*.98,z+hd.z*r*rz*.98);h.quaternion.setFromUnitVectors(ZF,hd);return e}
function cEyes(par,x,y,z,r,c,o){mir(s=>cEye(par,s,x,y,z,r,c,o))}
function sEye(par,x,y,z,r,d){ell(par,r,r,r,gl("#0d0b0a",90),x,y,z,{thin:1,ol:r>.04});const hd=V(d[0]*.5,.8,d[2]*.5+.2).normalize();const h=ell(par,r*.28,r*.28,r*.1,bs("#ffffff"),x+hd.x*r*.95,y+hd.y*r*.95,z+hd.z*r*.95,{ol:false});h.quaternion.setFromUnitVectors(ZF,hd)}
/* antennae */
function ants(par,kind,b,o){o=o||{};const c=MAT(o.c||"#222"),L=o.len==null?.5:o.len,r=o.r||.018;mir(s=>{
  const sp=o.spread==null?.4:o.spread,up=o.up==null?.5:o.up;const P=t=>[s*(b[0]+sp*L*t+(o.curl||0)*L*t*t),b[1]+up*L*t-(o.droop||0)*L*t*t,b[2]+L*t*(1-(o.back||0)*t)];
  if(kind==="bead"){const n=o.n||8;for(let i=0;i<=n;i++){const p=P(i/n),rr=r*(1.3+.5*i/n);ell(par,rr,rr,rr*1.2,c,p[0],p[1],p[2],{thin:1})}return}
  if(kind==="elbow"){const k=[s*(b[0]+L*.06),b[1]+L*.42,b[2]+L*.14],e=[s*(b[0]+L*.12+sp*L*.35),b[1]+L*.5+(up-.5)*L*.3,b[2]+L*.55],e2=[s*(b[0]+L*.16+sp*L*.6),b[1]+L*.38+(up-.5)*L*.4,b[2]+L*.85];
    tube(par,[[s*b[0],b[1],b[2]],k],r*1.15,r,c);tube(par,[k,e,e2],r,r*(o.club?1.1:.6),c);if(o.club)ell(par,r*2.2,r*2.2,r*3.4,c,e2[0],e2[1],e2[2],{thin:1});return}
  const pts=[0,.25,.5,.75,1].map(P);tube(par,pts,r,kind==="thread"?r*.45:r*.8,c);const tp=pts[4];
  if(kind==="club"||kind==="hook")ell(par,r*2.1,r*2.1,r*4.2,c,tp[0],tp[1],tp[2],{thin:1});
  if(kind==="hook")seg(par,V(tp[0],tp[1],tp[2]+r*3),V(tp[0]+s*.07,tp[1]-.01,tp[2]+r*2),r*1.3,r*.6,c);
  if(kind==="feather"){const a=V(...P(.08)),e=V(...tp),m=a.clone().lerp(e,.55),d=V().subVectors(e,a);const f=ell(par,(o.fw||.09),.018,d.length()*.52,o.fc?MAT(o.fc):c,m.x,m.y,m.z,{thin:1});f.quaternion.setFromUnitVectors(ZF,d.normalize())}
  if(kind==="fan"){for(let i=0;i<5;i++){const f=ell(par,.012,.045,.11,c,tp[0]+s*.03,tp[1]+.02,tp[2]+.05,{thin:1});f.rotation.set(0,s*(i-2)*.28,0)}}
  if(kind==="saw"){for(let i=1;i<=7;i++){const p=P(i/8);seg(par,V(...p),V(p[0]+s*.035,p[1]-.02,p[2]-.01),r*1.1,r*.3,c,{ol:false})}}})}
/* legs: a pivot at the hip, femur up to the knee, tibia down to the foot, tarsus along the ground */
function leg(M,par,s,hip,o){const pv=new T.Group();pv.position.copy(hip);par.add(pv);const m=MAT(o.m||"#222");
  const fl=o.fl,el=o.el==null?.6:o.el,yaw=o.yaw||0,r=o.r||.03;let tl=o.tl,ts=o.ts==null?tl*.4:o.ts;
  const dir=V(s*Math.cos(yaw),0,Math.sin(yaw));const knee=dir.clone().multiplyScalar(fl*Math.cos(el));knee.y=fl*Math.sin(el);
  const gy=-hip.y+r*.7;const drop=knee.y-gy-ts*.22;if(!o.hang&&tl<drop*1.3)tl=drop*1.3;let foot;
  if(tl>drop){foot=knee.clone().addScaledVector(dir,Math.sqrt(tl*tl-drop*drop)*(o.out==null?1:o.out));foot.y=gy+ts*.22}else{foot=knee.clone();foot.y-=tl}
  const toe=foot.clone().addScaledVector(dir,ts);toe.y=o.hang?foot.y-ts*.3:gy;
  const th=o.thick||1.15;if(th>1.6)segB(pv,V(),knee,r*th,o.fm?MAT(o.fm):m,{q:.55,pk:.55,thin:1,fur:o.fur});else seg(pv,V(),knee,r*th,r*.9,o.fm?MAT(o.fm):m,{fur:o.fur});
  ell(pv,r*.95,r*.95,r*.95,m,knee.x,knee.y,knee.z,{ol:false});const tm=o.tm?MAT(o.tm):m;seg(pv,knee,foot,r*.85,r*.55,tm,{fur:o.fur});ell(pv,r*.55,r*.55,r*.55,tm,foot.x,foot.y,foot.z,{ol:false});seg(pv,foot,toe,r*.5,r*.32,tm);
  if(o.spines){const n=o.spines;for(let k=1;k<=n;k++){const p=knee.clone().lerp(foot,k/(n+1));const q=p.clone().addScaledVector(dir,o.spL||.07);q.y+=o.spL?o.spL*.3:.02;seg(pv,p,q,r*.28,.003,o.spC?MAT(o.spC):tm,{ol:false})}}
  if(o.leaf){const p=knee.clone().lerp(foot,.42),d=V().subVectors(foot,knee);const lf=ell(pv,.012,o.leaf*.55,d.length()*.3,MAT(o.leafC||o.m),p.x,p.y,p.z,{thin:1});lf.quaternion.setFromUnitVectors(ZF,d.normalize())}
  if(o.pollen){const p=knee.clone().lerp(foot,.45);ell(pv,o.pollen,o.pollen*1.1,o.pollen*1.4,o.pollenC||"#f0a830",p.x,p.y,p.z,{thin:1})}
  pv.userData={s,ph:o.ph||0,hop:o.hop};M.legs.push(pv);return pv}
function legs(M,par,o){const n=o.zs.length;const yw=o.yaws||(n===4?[1.05,.35,-.3,-.95]:n===3?[.8,.05,-.7]:[.65,-.35]);const k=o.k||o.zs.map(()=>1);
  o.zs.forEach((z,i)=>{if(!k[i])return;mir(s=>{const ph=((i+(s>0?1:0))%2)*PI;const lo=Object.assign({},o,{yaw:yw[i],fl:o.fl*k[i],tl:o.tl*k[i],ts:(o.ts==null?o.tl*.4:o.ts)*k[i],ph},o.per&&o.per[i]||{});leg(M,par,s,V(s*(o.w||.1)*(o.wk?o.wk[i]:1),o.y,z),lo)})})}
/* jumping hind legs (grasshoppers, crickets) */
function jump(M,par,o){mir(s=>{const hip=V(s*(o.w||.15),o.y,o.z);const pv=new T.Group();pv.position.copy(hip);par.add(pv);const gy=-hip.y+.02;const L=o.L||1;
  const K=V(s*.2*L,(o.kh||.24)*L,-.72*L),F=V(s*.28*L,gy+.03,-.16*L),Tt=V(s*.3*L,gy,-.02*L);
  segB(pv,V(s*.02,0,.02),K,o.fR||.1,o.fm||"#888",{q:.5,pk:.62,thin:1,flat:1.15});ell(pv,.03,.03,.03,o.tm||"#888",K.x,K.y,K.z,{ol:false});
  seg(pv,K,F,.026,.018,o.tm||"#888");seg(pv,F,Tt,.017,.012,o.tm||"#888");for(let k=1;k<=5;k++){const p=K.clone().lerp(F,k/6.2);seg(pv,p,p.clone().add(V(s*.04,-.02,.02)),.008,.002,o.sc||o.tm||"#888",{ol:false})}
  pv.userData={s,ph:s>0?0:PI,hop:1};M.legs.push(pv)})}
/* ---------- wings ---------- */
const WS={
 fore:[[0,.04],[.35,.14],[.7,.2],[.97,.18],[1,.08],[.93,-.15],[.8,-.36],[.56,-.42],[.3,-.3],[.08,-.12],[0,-.03]],
 hind:[[0,.04],[.3,.12],[.6,.1],[.8,-.05],[.83,-.3],[.68,-.52],[.42,-.6],[.18,-.44],[.04,-.18],[0,-.04]],
 tail:[[0,.04],[.3,.12],[.6,.1],[.8,-.05],[.8,-.28],[.68,-.44],[.62,-.82],[.53,-.84],[.5,-.52],[.3,-.5],[.12,-.32],[0,-.06]],
 hstreak:[[0,.04],[.3,.12],[.6,.1],[.78,-.05],[.78,-.3],[.64,-.44],[.6,-.66],[.55,-.67],[.52,-.5],[.3,-.48],[.12,-.32],[0,-.06]],
 luna:[[0,.05],[.32,.16],[.62,.12],[.78,-.08],[.72,-.34],[.6,-.55],[.6,-1.2],[.5,-1.26],[.42,-.66],[.22,-.48],[.06,-.24],[0,-.06]],
 narrow:[[0,.05],[.45,.13],[.85,.13],[1,.06],[.96,-.07],[.62,-.16],[.25,-.13],[0,-.05]],
 delta:[[0,.05],[.5,.14],[.95,.16],[1,.08],[.9,-.2],[.6,-.3],[.25,-.2],[0,-.05]],
 insect:[[0,.03],[.45,.1],[.85,.09],[1,.01],[.93,-.08],[.5,-.13],[.15,-.08],[0,-.03]],
 fly:[[0,.03],[.4,.13],[.85,.12],[1,.02],[.9,-.12],[.5,-.2],[.15,-.12],[0,-.03]],
 dragon:[[0,.04],[.45,.075],[.9,.08],[1,.03],[.97,-.04],[.5,-.075],[.15,-.07],[0,-.03]],
 dragonH:[[0,.05],[.45,.08],[.9,.075],[1,.02],[.96,-.06],[.5,-.12],[.18,-.2],[0,-.08]],
 lace:[[0,.04],[.4,.15],[.85,.14],[1,.04],[.92,-.1],[.5,-.16],[.15,-.1],[0,-.03]],
 leaf:[[0,0],[.2,.16],[.55,.2],[.85,.12],[1,0],[.85,-.12],[.55,-.2],[.2,-.16]],
 oak:[[0,0],[.15,.2],[.3,.24],[.42,.3],[.55,.26],[.7,.28],[.85,.18],[1,0],[.85,-.18],[.7,-.28],[.55,-.26],[.42,-.3],[.3,-.24],[.15,-.2]]
};
const WG={};
function wingGeo(n){if(WG[n])return WG[n];const c=new T.CatmullRomCurve3(WS[n].map(p=>V(p[0],p[1],0)),true,"centripetal");const pts=c.getPoints(96).map(p=>new T.Vector2(p.x,p.y));pts.pop();
  const g=new T.ShapeGeometry(new T.Shape(pts));let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
  const uv=g.attributes.uv,pa=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pa.getX(i)-x0)/(x1-x0),(pa.getY(i)-y0)/(y1-y0));
  g.rotateX(PI/2);g.userData.shared=1;g.userData.path=pts.map(p=>[(p.x-x0)/(x1-x0),1-(p.y-y0)/(y1-y0)]);g.userData.ar=(y1-y0)/(x1-x0);return WG[n]=g}
/* wing painters: x = base (0) to tip (1), y = front edge (0) to back edge (1); o.h is set for hind wings */
function veins(x,c,w,n,from){x.strokeStyle=c;x.lineWidth=w;for(let i=0;i<n;i++){const v=(i+.5)/n;x.beginPath();x.moveTo(0,from==null?.5:from);x.quadraticCurveTo(.45,v*.9+.05,1.02,v);x.stroke()}}
function xveins(x,c,w,n){x.strokeStyle=c;x.lineWidth=w;for(let i=1;i<n;i++){x.beginPath();x.moveTo(i/n,0);x.lineTo(i/n+.02,1);x.stroke()}}
function edge(x,path,c,w){x.beginPath();path.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.strokeStyle=c;x.lineWidth=w;x.stroke()}
function rim(x,path,c,r,step,inset){x.fillStyle=c;for(let i=0;i<path.length;i+=step){const p=path[i];if(p[0]<.35)continue;const q=[p[0]+(.45-p[0])*inset,p[1]+(.5-p[1])*inset];x.beginPath();x.ellipse(q[0],q[1],r,r*1.7,0,0,7);x.fill()}}
function blot(x,c,u,v,rx,ry,a){x.fillStyle=c;x.beginPath();x.ellipse(u,v,rx,ry,a||0,0,7);x.fill()}
function eyespot(x,u,v,r,cs){cs.forEach((c,i)=>blot(x,c,u,v,r*(1-i/cs.length),r*(1-i/cs.length)*1.8))}
function fill(x,c){x.fillStyle=c;x.fillRect(0,0,1,1)}
function lg(x,stops,x0,y0,x1,y1){const g=x.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,1,1)}
const WP={
 clear:{clear:1,f:(x,o)=>{fill(x,o.tint||"rgba(226,240,255,.26)");veins(x,o.vc||"rgba(50,55,70,.55)",.012,o.vn||6);xveins(x,o.vc||"rgba(50,55,70,.3)",.006,o.xn||5);if(o.stig)blot(x,o.stig,.82,.12,.06,.06)}},
 lace:{clear:1,f:(x,o)=>{fill(x,"rgba(220,245,215,.22)");veins(x,"rgba(70,160,60,.75)",.012,9);xveins(x,"rgba(70,160,60,.6)",.008,14)}},
 smoky:{clear:1,f:(x,o)=>{fill(x,o.tint||"rgba(110,92,72,.5)");veins(x,"rgba(50,40,30,.5)",.01,5)}},
 amber:{clear:1,f:(x,o)=>{fill(x,o.tint||"rgba(210,160,70,.45)");veins(x,"rgba(110,70,20,.6)",.012,6);xveins(x,"rgba(110,70,20,.3)",.006,4)}},
 dusky:{clear:1,f:(x,o)=>{fill(x,"rgba(40,32,28,.62)");veins(x,"rgba(20,15,10,.7)",.012,6)}},
 beefly:{clear:1,f:(x,o)=>{fill(x,"rgba(226,236,250,.2)");x.fillStyle="rgba(58,38,22,.85)";x.beginPath();x.moveTo(0,0);x.lineTo(.75,0);for(let k=0;k<=6;k++)x.lineTo(.75-k*.09+(k%2?.04:0),k/6*.62);x.lineTo(0,.7);x.fill();veins(x,"rgba(40,30,20,.5)",.01,5)}},
 bands:{clear:1,f:(x,o)=>{fill(x,"rgba(226,240,255,.22)");x.fillStyle="rgba(40,30,25,.7)";x.fillRect(.45,0,.12,1);x.fillRect(.78,0,.1,1);veins(x,"rgba(40,40,50,.5)",.01,5)}},
 pepsis:{clear:1,f:(x,o)=>{fill(x,"rgba(232,120,30,.92)");veins(x,"rgba(120,50,10,.8)",.014,6);x.fillStyle="rgba(90,40,10,.6)";x.fillRect(.9,0,.1,1)}},
 flame:{clear:1,f:(x,o)=>{lg(x,[[0,"rgba(236,96,30,.85)"],[.65,"rgba(240,130,60,.55)"],[1,"rgba(245,170,110,.25)"]],0,0,1,0);veins(x,"rgba(170,60,20,.8)",.012,6);xveins(x,"rgba(170,60,20,.35)",.006,12);blot(x,"rgba(150,60,30,.9)",.86,.1,.05,.06)}},
 darner:{clear:1,f:(x,o)=>{fill(x,"rgba(236,226,190,.22)");veins(x,"rgba(60,55,40,.6)",.01,7);xveins(x,"rgba(60,55,40,.35)",.006,14);blot(x,"rgba(150,110,50,.9)",.85,.1,.05,.06)}},
 antlion:{clear:1,f:(x,o)=>{fill(x,"rgba(236,232,220,.25)");veins(x,"rgba(60,45,30,.6)",.01,6);xveins(x,"rgba(60,45,30,.4)",.006,16);const R=rng(5);for(let i=0;i<16;i++)blot(x,"rgba(70,50,30,.75)",.15+R()*.8,.1+R()*.8,.018,.04);blot(x,"rgba(80,60,40,.9)",.88,.1,.05,.06)}},
 snakefly:{clear:1,f:(x,o)=>{fill(x,"rgba(230,238,245,.22)");veins(x,"rgba(40,40,40,.6)",.01,6);xveins(x,"rgba(40,40,40,.35)",.006,10);blot(x,"rgba(40,30,25,.9)",.72,.08,.07,.07)}},
 cicada:{clear:1,f:(x,o)=>{fill(x,"rgba(232,240,226,.24)");veins(x,"rgba(200,110,40,.85)",.016,6);xveins(x,"rgba(110,70,30,.4)",.008,5);x.fillStyle="rgba(200,110,40,.8)";x.fillRect(0,0,.35,.12)}},
 monarch:{f:(x,o)=>{fill(x,"#f0841c");veins(x,"#1b1410",.022,o.h?6:5,o.h?.2:.6);edge(x,o.path,"#1b1410",.16);if(!o.h){blot(x,"#1b1410",1,.1,.32,.25);[[.82,.1],[.9,.2],[.76,.2]].forEach(p=>blot(x,"#f5b04a",p[0],p[1],.025,.05));}rim(x,o.path,"#fbf6ea",.011,4,.06)}},
 queen:{f:(x,o)=>{fill(x,"#a8521a");veins(x,"#1b1410",.02,5,o.h?.2:.6);edge(x,o.path,"#1b1410",.14);if(!o.h)[[.72,.3],[.8,.42],[.66,.4]].forEach(p=>blot(x,"#fbf6ea",p[0],p[1],.02,.04));rim(x,o.path,"#fbf6ea",.011,4,.06)}},
 tiger:{f:(x,o)=>{fill(x,"#f4d23a");x.fillStyle="#1b1410";if(!o.h){[[.08,.55],[.28,.62],[.5,.5],[.7,.35]].forEach(([u,l])=>{x.beginPath();x.moveTo(u,0);x.lineTo(u+.09,0);x.lineTo(u+.06,l);x.lineTo(u,l*.9);x.fill()});x.fillRect(0,.82,.6,.18)}else{x.fillRect(0,0,.1,.4);x.fillRect(0,.75,.35,.25)}
   edge(x,o.path,"#1b1410",.2);rim(x,o.path,"#f4d23a",.016,5,.08);if(o.h){blot(x,"#4a7ad8",.5,.72,.03,.06);blot(x,"#f08a24",.6,.82,.03,.06)}}},
 painted:{f:(x,o)=>{fill(x,"#ef8a3c");if(!o.h){blot(x,"#1d1612",.95,.18,.36,.3);blot(x,"#1d1612",.55,.55,.14,.18,.5);[[.82,.08],[.9,.2],[.78,.26],[.92,.34]].forEach(p=>blot(x,"#fbf4e4",p[0],p[1],.025,.05))}
   else{for(let i=0;i<5;i++)blot(x,"#1d1612",.45+i*.08,.55+i*.05,.025,.05);}veins(x,"rgba(60,30,15,.5)",.012,5);edge(x,o.path,"#2a1e16",.07);x.fillStyle="#efc6a0";x.fillRect(0,0,.2,1)}},
 buckeye:{f:(x,o)=>{fill(x,"#7a5c40");if(!o.h){blot(x,"#efe3c4",.78,.32,.08,.2,.3);x.fillStyle="#e07a2a";x.fillRect(.32,0,.07,.25);x.fillRect(.5,0,.06,.2);eyespot(x,.75,.66,.075,["#e8b040","#1b1410","#4a6ad0"])}
   else{x.fillStyle="#d8782a";x.fillRect(0,.85,1,.15);eyespot(x,.55,.48,.11,["#e8b040","#1b1410","#7a4ac0"]);eyespot(x,.66,.7,.06,["#e8b040","#1b1410"])}edge(x,o.path,"#3a2a1e",.06)}},
 white:{f:(x,o)=>{fill(x,"#fbfaf4");if(!o.h){x.fillStyle="#2a2a2a";[[.5,.32],[.68,.2],[.82,.12],[.9,.3],[.78,.42],[.62,.5]].forEach(p=>x.fillRect(p[0],p[1],.07,.09))}else{blot(x,"rgba(80,80,80,.35)",.7,.55,.05,.1)}veins(x,"rgba(90,90,90,.3)",.01,5);edge(x,o.path,"#55524a",.05)}},
 hstreak:{f:(x,o)=>{fill(x,"#8e98a8");veins(x,"rgba(60,66,80,.35)",.01,5);if(o.h){eyespot(x,.6,.78,.06,["#e86a2a","#1b1410"]);blot(x,"#1b1410",.52,.86,.02,.04)}edge(x,o.path,"#f2f2f2",.05);edge(x,o.path,"#2a2e36",.015)}},
 metalmark:{f:(x,o)=>{fill(x,"#a8582a");x.fillStyle="rgba(50,25,12,.55)";for(let i=0;i<7;i++)for(let j=0;j<4;j++)if((i+j)%2)x.fillRect(.1+i*.12,.12+j*.2,.05,.06);x.strokeStyle="#cfd6dc";x.lineWidth=.025;x.beginPath();x.moveTo(.6,.05);x.lineTo(.82,.95);x.stroke();x.beginPath();x.moveTo(.72,.05);x.lineTo(.92,.9);x.stroke();edge(x,o.path,"#3a1e10",.05)}},
 skipper:{f:(x,o)=>{fill(x,"#e98a2a");x.fillStyle="#5a3418";for(let i=0;i<7;i++)blot(x,"#5a3418",.62+i*.05,.55+(i%2)*.15,.03,.08);x.fillRect(0,.86,1,.14);edge(x,o.path,"#4a2a14",.08)}},
 luna:{f:(x,o)=>{fill(x,"#bfe8a8");lg(x,[[0,"rgba(255,255,220,.5)"],[1,"rgba(120,190,100,.25)"]],0,0,1,1);if(!o.h){x.fillStyle="#8a3a6a";x.fillRect(0,0,1,.12)}eyespot(x,o.h?.6:.62,o.h?.32:.5,.06,["#f2d060","#8a3a6a","#e8eef0"]);
   veins(x,"rgba(120,160,80,.5)",.012,5);if(o.h){x.fillStyle="#e8c060";x.fillRect(.4,.8,.3,.2)}edge(x,o.path,"#c89a5a",.06)}},
 sphinx:{f:(x,o)=>{if(!o.h){fill(x,"#6b5a3c");x.strokeStyle="#efe2b8";x.lineWidth=.08;x.beginPath();x.moveTo(.02,.55);x.lineTo(1,.08);x.stroke();x.lineWidth=.018;for(let i=0;i<5;i++){x.beginPath();x.moveTo(.2+i*.15,.1);x.lineTo(.25+i*.15,.95);x.stroke()}x.fillStyle="#efe2b8";x.fillRect(0,0,1,.05)}
   else{fill(x,"#3a2a22");x.fillStyle="#ef8a9a";x.fillRect(.2,.1,.5,.7);x.fillStyle="#3a2a22";x.fillRect(.7,0,.3,1)}edge(x,o.path,"#2a2018",.05)}},
 noctuid:{f:(x,o)=>{if(!o.h){fill(x,"#8a7a62");x.strokeStyle="rgba(50,38,26,.7)";x.lineWidth=.018;for(let i=0;i<3;i++){x.beginPath();x.moveTo(.25+i*.22,0);x.quadraticCurveTo(.18+i*.22,.5,.3+i*.22,1);x.stroke()}
   x.strokeStyle="#3a2c1c";x.lineWidth=.02;x.beginPath();x.ellipse(.55,.4,.05,.12,0,0,7);x.stroke();x.beginPath();x.ellipse(.38,.3,.035,.06,0,0,7);x.stroke();blot(x,"#efe8d8",.6,.62,.02,.03);x.fillStyle="rgba(60,48,34,.55)";x.fillRect(.88,0,.12,1)}
   else{fill(x,"#c9bca2");x.fillStyle="rgba(90,75,55,.5)";x.fillRect(.7,0,.3,1)}edge(x,o.path,"#4a3e2e",.05)}},
 saltmarsh:{f:(x,o)=>{if(!o.h){fill(x,"#f6f4ee");const R=rng(4);for(let i=0;i<16;i++)blot(x,"#1b1714",.15+R()*.8,.1+R()*.8,.022,.04)}else{fill(x,"#f2b347");blot(x,"#1b1714",.6,.5,.04,.08);blot(x,"#1b1714",.75,.3,.03,.06)}edge(x,o.path,"#6a6458",.04)}},
 crambid:{f:(x,o)=>{if(!o.h){fill(x,"#efe6d2");x.strokeStyle="#b8722e";x.lineWidth=.05;for(let i=0;i<3;i++){x.beginPath();x.moveTo(.3+i*.2,0);x.lineTo(.2+i*.22,1);x.stroke()}}else{fill(x,"#f6f1e6");x.fillStyle="#d8902e";x.fillRect(.4,0,.12,1);for(let i=0;i<4;i++)eyespot(x,.82,.2+i*.2,.04,["#1b1714","#c8d0d8"])}edge(x,o.path,"#6a5a44",.04)}},
 bandwing:{f:(x,o)=>{fill(x,"rgba(245,232,150,.95)");x.fillStyle="#1d1712";x.fillRect(.55,0,.18,1);x.fillStyle="rgba(230,236,240,.6)";x.fillRect(.73,0,.27,1);veins(x,"rgba(60,50,30,.4)",.01,7);edge(x,o.path,"#3a3024",.03)}}
};
function wingMat(n,pat,o){o=Object.assign({},o||{});const g=wingGeo(n),path=g.userData.path;o.path=path;const P=WP[pat]||WP.clear;
  const t=cTex(256,256,x=>{x.setTransform(256,0,0,256,0,0);x.save();x.beginPath();path.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip();P.f(x,o);x.restore();edge(x,path,P.clear?"rgba(40,34,30,.85)":"#1d140e",.026)});
  return own(P.clear?new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false}):new T.MeshToonMaterial({map:t,gradientMap:grad,side:T.DoubleSide}))}
function wing(M,par,s,pos,o){const pv=new T.Group();pv.position.copy(pos);par.add(pv);const me=new T.Mesh(wingGeo(o.shape),o.mat);me.scale.set(s*o.len,1,o.len*(o.wid||1));me.rotation.order="YXZ";me.rotation.y=s*(o.sweep||0);me.rotation.x=o.tilt||0;if(o.mat.transparent)me.renderOrder=2;pv.add(me);
  pv.userData={s,me,sweep:o.sweep||0,fsweep:o.fsweep==null?(o.sweep||0):o.fsweep,dsweep:o.dsweep,rest:o.rest||0,open:o.open==null?.1:o.open,amp:o.amp==null?.9:o.amp,f:o.f||30,disp:o.disp,ph:o.ph||0};M.wings.push(pv);return pv}
function wingPair(M,par,o){const m=o.mat||wingMat(o.shape,o.pat,o);mir(s=>wing(M,par,s,V(s*(o.x||.06),o.y,o.z),Object.assign({},o,{mat:m})))}
/* props shown only in icons and cards (galls, leaves, cactus pads) */
function leafMesh(par,shape,c,len,x,y,z,ry){const me=new T.Mesh(wingGeo(shape),dbl(c));me.scale.set(len,1,len);me.position.set(x,y,z);me.rotation.y=ry||0;par.add(me);const mid=seg(par,V(x,y+.004,z),V(x+Math.cos(ry||0)*len,y+.004,z-Math.sin(ry||0)*len),.012,.006,tn("#6a8a3a"),{ol:false});return me}
/* ---------- body plans ---------- */
function beetle(M,o){const g=M.body;const l=o.l==null?1.15:o.l,R=o.R==null?.5:o.R,fl=o.fl==null?.7:o.fl,pl=o.pl==null?.4:o.pl,pR=o.pR==null?R*.78:o.pR,hl=o.hl==null?.32:o.hl,hR=o.hR==null?R*.48:o.hR;
  const y=o.y==null?(.1+R*fl*.92):o.y;const back=-(l+pl*.75+hl*.7)/2,zE=back+l/2,zP=zE+l/2+pl*.3,zH=zP+pl*.42+hl*.3,hy=y-(o.hY==null?.06:o.hY);
  const E=blob(g,l,R,zE,y,o.el,{flat:fl,pk:o.pk==null?.52:o.pk,q:o.q==null?.5:o.q,tilt:o.tilt||0,rs:28,fur:o.elFur});
  const P=blob(g,pl,pR,zP,y+(o.pY||0),o.pr||o.el,{flat:fl*(o.pF||.85),q:o.pq==null?.32:o.pq,pk:o.ppk||.5,fur:o.prFur});
  const H=blob(g,hl,hR,zH,hy,o.hd||o.pr||o.el,{flat:.8,q:.45,pk:.4});
  if(o.eye!==false)cEyes(g,hR*.78,hy+hR*.16,zH+hl*.06,o.eR||hR*.34,o.eye||"#2a2420",o.eyeO);
  if(o.mand)mir(s=>tube(g,[[s*hR*.3,hy-hR*.15,zH+hl*.35],[s*hR*.5,hy-hR*.12,zH+hl*.6],[s*hR*.12,hy-hR*.12,zH+hl*.85]],.035,.01,o.mand));
  if(o.ant!==false)ants(g,o.ant||"thread",[hR*.5,hy+hR*.2,zH+hl*.38],Object.assign({len:.55,c:o.antC||o.legC||"#222",r:.02},o.antO));
  legs(M,g,Object.assign({y:y-R*fl*.35,zs:[zP+pl*.1,zE+l*.36,zE+l*.2],w:R*.35,fl:.34,tl:.42,el:.3,r:.032,m:o.legC||"#222"},o.legO));
  return {g,y,zE,zP,zH,hy,l,R,fl,hl,hR,pl,pR,E,P,H}}
function spider(M,o){const g=M.body;const y=o.y==null?.38:o.y;const cl=o.cl||.6,cR=o.cR||.3,al=o.al||.95,aR=o.aR||.42,zC=.35,zA=zC-cl*.48-al*.44;const ce=o.ce||"#333";
  const C=blob(g,cl,cR,zC,y,ce,{flat:o.cf||.62,q:.5,pk:.4,fur:o.ceFur});
  const A=blob(g,al,aR,zA,y+aR*(o.aUp==null?.22:o.aUp),o.ab||ce,{flat:o.af||.8,q:.6,pk:o.apk||.45,tilt:o.aTilt==null?-.12:o.aTilt,fur:o.abFur});
  seg(g,V(0,y,zC-cl*.4),V(0,y+aR*.15,zA+al*.4),.07,.07,ce);
  const fy=y+cR*(o.cf||.62)*.55,fz=zC+cl*.44,ev=o.eyes||"orb";
  if(ev==="jump"){mir(s=>{sEye(g,s*.085,y+.03,zC+cl*.5,.085,[s*.2,0,1]);sEye(g,s*.19,y+.05,zC+cl*.42,.045,[s,0,.6]);sEye(g,s*.2,fy+.03,zC+cl*.05,.035,[s,.5,0])})}
  else if(ev==="wolf"){mir(s=>{sEye(g,s*.075,fy+.03,zC+cl*.36,.055,[s*.3,.3,1]);sEye(g,s*.1,fy+.06,zC+cl*.18,.045,[s,.5,.3]);sEye(g,s*.045,fy-.07,zC+cl*.48,.025,[0,0,1]);sEye(g,s*.11,fy-.07,zC+cl*.46,.025,[s,0,1])})}
  else if(ev==="tiny"){mir(s=>{sEye(g,s*.03,fy+.03,zC+cl*.26,.02,[0,.5,1]);sEye(g,s*.06,fy+.025,zC+cl*.22,.017,[s,.5,.5])})}
  else{mir(s=>{sEye(g,s*.04,fy,zC+cl*.42,.03,[0,.3,1]);sEye(g,s*.04,fy+.045,zC+cl*.36,.028,[0,.6,1]);sEye(g,s*.11,fy-.01,zC+cl*.38,.025,[s,.2,.6]);sEye(g,s*.1,fy+.03,zC+cl*.3,.022,[s,.5,.3])})}
  const chel=MAT(o.chel||ce);mir(s=>blob(g,.2,.065,zC+cl*.5,y-.07,chel,{x:s*.06,tilt:1.0,q:.6}));
  mir(s=>{const a=V(s*.09,y-.04,zC+cl*.42),k=V(s*.16,y+.08,zC+cl*.62),e=V(s*.15,y-.12,zC+cl*.78);seg(g,a,k,.03,.028,o.palp||o.leg||ce);seg(g,k,e,.028,.022,o.palp||o.leg||ce);if(o.palpTip)ell(g,.045,.045,.06,o.palpTip,e.x,e.y,e.z,{thin:1})});
  const L=o.L||1.3;legs(M,g,{y:y-.03,zs:[zC+cl*.24,zC+cl*.08,zC-cl*.08,zC-cl*.22],w:cR*.6,fl:L*.5,tl:L*.62,ts:L*.26,el:o.el||.82,r:o.lr||.035,m:o.leg||ce,k:o.k||[1.08,.96,.88,1.04],fur:o.legFur,spines:o.spines,spL:o.spL,spC:o.spC,yaws:[1.0,.38,-.25,-.85],thick:o.thick});
  return {g,y,zC,zA,C,A,cl,al,aR}}
function fly(M,o){const g=M.body,y=o.y||.32,ts=o.ts||1;const TH=blob(g,.5*ts,.26*ts,.16,y+.04,o.th||"#444",{q:.5,flat:.95,pk:.55,fur:o.thFur});
  const al=o.al||.85,aR=o.aR||.24,zA=.16-.2*ts-al*.42;const AB=blob(g,al,aR,zA,y-.02,o.ab||"#444",{flat:o.af||.7,pk:o.apk||.62,q:o.aq||.6,segs:o.segs||0,ridge:.08,tilt:o.atilt==null?.06:o.atilt,fur:o.abFur});
  const zH=.16+.24*ts+.08;const H=blob(g,.24,.21,zH,y+.04,o.hd||"#3a3030",{q:.5,flat:1,fur:o.hdFur});
  mir(s=>cEye(g,s,.115*(o.eW||1),y+.07,zH+.03,.15*(o.eK||1),o.eye||"#b52a1e",{ry:1.12,rz:.9,dx:.62,dz:.72,pr:.4}));
  ants(g,"thread",[.03,y+.12,zH+.13],{len:o.antL||.12,c:o.antC||"#222",r:.014,spread:.5,up:.6});
  legs(M,g,Object.assign({y:y-.1,zs:[.28,.16,.05],w:.08,fl:.3*(o.lk||1),tl:.36*(o.lk||1),el:.3,r:.022,m:o.leg||"#222",yaws:[.7,0,-.65]},o.legO));
  mir(s=>ell(g,.02,.02,.02,o.halt||"#c8b890",s*.13,y+.1,.0,{thin:1}));
  if(o.wings!==false)wingPair(M,g,Object.assign({x:.08,y:y+.2,z:.22,shape:"fly",pat:o.wp||"clear",len:o.wl||.88,sweep:o.sweep==null?1.1:o.sweep,fsweep:.3,rest:.1,open:0,amp:.95,f:48,disp:.12,dsweep:o.dsweep==null?.85:o.dsweep},o.wo));
  return {g,y,zA,zH,TH,AB,H,al}}
function bee(M,o){const g=M.body,y=o.y||.36,tR=o.tR||.3;const TH=blob(g,tR*2,tR,.2,y+.05,o.th||"#3a3020",{q:.55,flat:.95,fur:o.thFur===undefined?[.05,null,4]:o.thFur});
  const al=o.al||.85,aR=o.aR||.33,zA=.2-tR*.85-al*.42;const AB=blob(g,al,aR,zA,y-.04,o.ab||"#2a2218",{flat:.82,pk:.6,q:.6,segs:o.segs==null?5:o.segs,ridge:.06,tilt:.14,fur:o.abFur});
  const zH=.2+tR+.08;const H=blob(g,.22,o.hR||.24,zH,y+.03,o.hd||o.th||"#2a2218",{flat:1.08,q:.45,fur:o.hdFur});
  cEyes(g,(o.hR||.24)*.62,y+.06,zH-.01,.1,o.eye||"#2a2420",{ry:1.55,rz:.75,dx:.85,dz:.45,pr:.42});
  if(o.face)ell(g,.12,.12,.05,o.face,0,y-.01,zH+.1,{thin:1});
  ants(g,"elbow",[.06,y+.13,zH+.1],{len:o.antL||.42,c:o.antC||"#1e1a16",r:.017,spread:.35,up:.5});
  legs(M,g,Object.assign({y:y-.12,zs:[.34,.2,.06],w:.1,fl:.32,tl:.38,el:.3,r:.027,m:o.leg||"#2a2218",yaws:[.7,.05,-.7],per:[{},{},Object.assign({thick:1.5,fur:o.legFur},o.hind||{})]},o.legO));
  if(o.wings!==false)wingPair(M,g,Object.assign({x:.1,y:y+.26,z:.26,shape:"insect",pat:o.wp||"clear",tint:o.wt,len:o.wl||.92,sweep:1.38,fsweep:.4,rest:.05,open:0,amp:.85,f:52,disp:.08,dsweep:.95},o.wo));
  return {g,y,zA,zH,TH,AB,H,al,aR}}
function wasp(M,o){const g=M.body,y=o.y||.38;const TH=blob(g,.55,.21,.24,y+.04,o.th||"#222",{q:.5,flat:1.02,fur:o.thFur});
  const pl=o.pet||.06,al=o.al||.8,aR=o.aR||.26,zA=.24-.27-pl-al*.46;if(pl>.08)tube(g,[[0,y+.02,-.02],[0,y+(o.aY||0)*.5+.02,-.02-pl*.5],[0,y+(o.aY||0)+.02,-.02-pl]],.035,.04,o.petC||o.ab||"#222");
  const AB=blob(g,al,aR,zA,y+(o.aY||0),o.ab||"#222",{flat:.88,pk:o.apk||.5,q:o.aq||.65,segs:o.segs==null?5:o.segs,ridge:.05,tilt:o.aTilt==null?.12:o.aTilt,fur:o.abFur});
  const zH=.24+.27+.07;const H=blob(g,.22,o.hR||.21,zH,y+.05,o.hd||o.th||"#222",{flat:1.1,q:.45,fur:o.hdFur});
  cEyes(g,(o.hR||.21)*.66,y+.07,zH-.0,.09,o.eye||"#2a2420",{ry:1.6,rz:.75,dx:.85,dz:.45,pr:.42});
  if(o.ant!==false)ants(g,o.ant||"elbow",[.05,y+.15,zH+.1],Object.assign({len:o.antL||.45,c:o.antC||"#1e1a16",r:.017,spread:.35,up:.5},o.antO));
  legs(M,g,Object.assign({y:y-.1,zs:[.38,.24,.12],w:.08,fl:.36,tl:.45,el:.35,r:.023,m:o.leg||"#222",yaws:[.7,.05,-.6],k:[.9,1,1.2]},o.legO));
  if(o.wings!==false)wingPair(M,g,Object.assign({x:.09,y:y+.24,z:.3,shape:"insect",pat:o.wp||"amber",tint:o.wt,len:o.wl||.98,wid:.95,sweep:1.42,fsweep:.4,rest:.04,open:0,amp:.85,f:50,disp:.06,dsweep:1.0},o.wo));
  return {g,y,zA,zH,TH,AB,H,al,aR}}
function lep(M,o){const g=M.body,y=o.y||.32,bc=o.bc||"#3a3028";
  const TH=blob(g,.42*(o.tk||1),.17*(o.tk||1),.14,y+.03,o.th||bc,{q:.55,flat:1,fur:o.fur===false?null:(o.fur||.045)});
  const AB=blob(g,o.al||.75,o.aR||.12,.14-.2*(o.tk||1)-(o.al||.75)*.44,y,o.ab||bc,{q:.7,pk:.6,segs:o.segs==null?6:o.segs,ridge:.06,tilt:.05,fur:o.abFur});
  const zH=.14+.22*(o.tk||1)+.06;const H=blob(g,.2,.14,zH,y+.03,o.hd||o.th||bc,{q:.5,fur:o.fur===false?null:.03});
  cEyes(g,.09,y+.05,zH+.03,o.eR||.075,o.eye||"#3a3a3a",{dx:.8,dz:.6,pr:.48});
  if(o.tongue!==false)tube(g,[[0,y-.06,zH+.08],[0,y-.12,zH+.13],[0,y-.15,zH+.08],[0,y-.11,zH+.06]],.012,.01,"#2a221c");
  ants(g,o.ant||"club",[.04,y+.1,zH+.07],Object.assign({len:o.antL||.55,c:o.antC||"#2a2420",r:.014,spread:.35,up:.55},o.antO));
  legs(M,g,{y:y-.08,zs:[.26,.16,.06],w:.06,fl:.26,tl:.3,el:.35,r:.017,m:o.leg||bc,k:o.legK||[.55,1,1],yaws:[.85,.1,-.6]});
  const f=o.fw||"fore",h=o.hw||"hind",FL=o.fl||1.0,HL=o.hl||.82,butter=!o.moth;
  const fp=Object.assign({x:.05,y:y+.12,z:.2,shape:f,pat:o.pat,len:FL,wid:o.fwid||1,sweep:butter?-.25:1.1,fsweep:-.2,dsweep:butter?-.25:-.05,rest:butter?.95:-.42,disp:butter?.38:.1,open:butter?-.2:-.25,amp:butter?1.5:1.1,f:o.wf||(butter?11:16)},o.fo);
  const hp=Object.assign({x:.05,y:y+(butter?.1:.07),z:.06,shape:h,pat:o.pat,h:1,len:HL,wid:o.hwid||1,sweep:butter?.3:.95,fsweep:.35,dsweep:butter?.3:.45,rest:butter?.9:-.5,disp:butter?.32:-.04,open:butter?-.2:-.25,amp:butter?1.45:1.05,f:o.wf||(butter?11:16)},o.ho);
  wingPair(M,g,fp);wingPair(M,g,hp);return {g,y,zH,TH,AB,H}}
function odo(M,o){const g=M.body,y=o.y||.28,dam=!!o.dam;const TH=blob(g,.42,dam?.15:.2,.3,y+.05,o.th,{q:.55,flat:1.15,tilt:-.3});
  const al=o.al||(dam?1.6:1.5);const AB=blob(g,al,o.aR||(dam?.055:.085),.3-.18-al/2,y+.03,o.ab,{q:.28,pk:.88,segs:10,ridge:.12,tilt:.02,n:60});
  if(dam){ell(g,.2,.07,.08,o.th,0,y+.06,.58);mir(s=>cEye(g,s,.17,y+.08,.57,.08,o.eye,{dx:.9,dz:.35,pr:.42}))}
  else{ell(g,.13,.1,.08,o.face||o.th,0,y+.02,.62);mir(s=>cEye(g,s,.1,y+.12,.57,.145,o.eye,{dx:.75,dz:.6,ry:1.05,pr:.36}))}
  if(o.app)mir(s=>seg(g,V(s*.02,y+.03,.3-.18-al+.02),V(s*.06,y+.04,.3-.18-al-.08),.015,.008,o.ab));
  legs(M,g,{y:y-.06,zs:[.42,.34,.26],w:.06,fl:.22,tl:.3,el:.55,r:.017,m:o.leg||"#222",yaws:[.95,.45,-.1],spines:2,spL:.04});
  const m=wingMat(dam?"dragon":"dragon",o.wp||"clear",o.wo),mh=wingMat(dam?"dragon":"dragonH",o.wp||"clear",o.wo);
  const base={y:y+.19,len:dam?.95:1.05,f:dam?18:26,open:-.08,amp:dam?.7:.5,disp:dam?.25:.02};
  if(dam){wingPair(M,g,Object.assign({},base,{x:.04,z:.37,shape:"dragon",mat:m,sweep:1.5,fsweep:-.05,dsweep:1.5,rest:.28,tilt:-1.2}));wingPair(M,g,Object.assign({},base,{x:.04,z:.27,shape:"dragon",mat:mh,sweep:1.56,fsweep:.15,dsweep:1.56,rest:.24,tilt:-1.2}))}
  else{wingPair(M,g,Object.assign({},base,{x:.06,z:.38,shape:"dragon",mat:m,sweep:-.12,rest:.03}));wingPair(M,g,Object.assign({},base,{x:.06,z:.24,shape:"dragonH",mat:mh,sweep:.14,rest:.02,ph:.8}))}
  return {g,y}}
function orth(M,o){const g=M.body,y=o.y||.36;const al=o.al||1.0;
  const AB=blob(g,al,o.aR||.22,-.2-al*.38,y,o.ab,{q:.6,pk:.75,segs:8,ridge:.06,flat:1.05,tilt:.04});
  const PN=blob(g,.42,o.pR||.25,.3,y+.04,o.pn||o.ab,{q:.28,flat:1.18,pk:.4,fur:o.pFur});
  const H=blob(g,.34,.2,.58,y+.02,o.hd||o.pn||o.ab,{q:.55,flat:1.4,pk:.6,tilt:o.hdTilt==null?-.55:o.hdTilt});
  cEyes(g,.16,y+.13,.62,.07,o.eye||"#4a3a2a",{ry:1.3,dx:.85,dz:.5,pr:.42});
  ants(g,o.ant||"thread",[.07,y+.17,.7],Object.assign({len:o.antL||.45,c:o.antC||o.leg||o.pn||"#555",r:.016,spread:.35,up:.5},o.antO));
  if(o.teg)mir(s=>{const w=blob(g,o.tegL||.95,.13,-.12-(o.tegL||.95)*.38+.3,y+.12,o.teg,{x:s*.12,flat:.28,q:.6,pk:.65,roll:-s*1.2,yaw:-s*.03})});
  legs(M,g,Object.assign({y:y-.1,zs:[.4,.22],w:.12,fl:.24,tl:.3,el:.35,r:.026,m:o.leg||o.ab,yaws:[.75,.1]},o.legO));
  jump(M,g,Object.assign({w:.14,y:y-.02,z:.06,fR:.12,L:1.12,fm:o.fem||o.ab,tm:o.tib||o.leg||o.ab},o.jumpO));
  if(o.cerci)mir(s=>seg(g,V(s*.04,y+.02,-.2-al*.82),V(s*.12,y+.08,-.2-al*.82-.22),.02,.008,o.ab));
  return {g,y,AB,PN,H}}
function hem(M,o){const g=M.body,y=o.y||.3,l=o.l||1.15,R=o.R||.38;
  const AB=blob(g,l,R,-.18,y,o.wing,{flat:o.fl||.42,pk:o.pk||.55,q:o.q||.45,rs:28});
  const pz=-.18+l/2+.1;const PN=blob(g,.34,o.pR||R*.98,pz,y+.04,o.pn,{flat:.48,q:.22,pk:.28,wide:o.pW||1});
  if(o.scut!==false){const sc=new T.Mesh(new T.ConeGeometry(o.scW||.17,o.scL||.42,3),MAT(o.scC||o.pn));sc.geometry.rotateY(PI);sc.geometry.rotateX(-PI/2);sc.geometry.scale(1,.25,1);sc.position.set(0,y+R*(o.fl||.42)*.92,pz-.17-(o.scL||.42)/2+.06);g.add(sc);sc.add(new T.Mesh(sc.geometry,OLT))}
  if(o.spine)mir(s=>seg(g,V(s*(o.pR||R)*.8*(o.pW||1),y+.05,pz-.08),V(s*((o.pR||R)*(o.pW||1)+.1),y+.08,pz-.04),.04,.006,o.pn));
  const hl=o.hl||.24,hz=pz+.17+hl*.4;const H=blob(g,hl,o.hR||.12,hz,y+.02,o.hd||o.pn,{flat:.8,q:.5,pk:.45});
  cEyes(g,(o.hR||.12)*.85,y+.05,hz-hl*.1,o.eR||.05,o.eye||"#5a2a1a",{dx:.9,dz:.4,pr:.42});
  seg(g,V(0,y-.04,hz+hl*.4),V(0,y-.14,hz-.15),.016,.01,o.beak||"#2a221c");
  ants(g,"thread",[.06,y+.04,hz+hl*.42],Object.assign({len:o.antL||.62,c:o.antC||o.leg||"#2a221c",r:.018,spread:.42,up:.42},o.antO));if(o.antTip)mir(s=>{});
  legs(M,g,Object.assign({y:y-.08,zs:[pz-.02,pz-.22,pz-.38],w:.1,fl:.32,tl:.4,el:.35,r:.026,m:o.leg||"#2a221c",yaws:[.8,.05,-.6]},o.legO));
  return {g,y,pz,hz,AB,PN,H,l,R}}
/* ---------- one model per group, each after a real local species ---------- */
const S={};
const band=(c,n)=>pm(c[0],[["bands",c[1],n||4,0,1,.45]]);
/* spiders */
S.Argiope=M=>{spider(M,{y:.42,cl:.55,cR:.28,ce:"#dcd6c6",ceFur:[.03,"#f2eee2",3],al:1.05,aR:.46,af:.72,apk:.62,aTilt:-.18,L:1.5,lr:.03,eyes:"orb",
  ab:pm("#17140f",[["band","#f4efd8",0,.12],["spots","#f2c12e",[[.13,.28,.08,.09],[.16,.5,.09,.1],[.12,.72,.07,.08],[.06,.88,.04,.04]]],["spots","#f4efd8",[[.03,.2,.025],[.03,.4,.02]]],["belly","#2a241a",.16],["stripe","#f2c12e",.06,.0,.12]]),
  leg:pm("#c48a3a",[["bands","#17140f",3,0,1,.55]]),palp:"#17140f"})};
S.Neoscona=M=>{spider(M,{y:.4,cl:.55,cR:.28,ce:pm("#8a6a44",[["stripe","#5a3e24",.1]]),ceFur:[.025,null,3],al:.95,aR:.5,af:.82,apk:.5,L:1.35,lr:.033,eyes:"orb",
  ab:pm("#b8915c",[["folium","#5a3c22",.05,.98,.2],["folium","#a07a48",.12,.9,.11],["stripe","#efe0c0",.025,.06,.45],["spots","#efe0c0",[[.1,.3,.02],[.12,.5,.02],[.1,.7,.02]]],["belly","#3a2a1a",.12]]),abFur:[.025,null,3],
  leg:pm("#a8845a",[["bands","#4a3420",3,0,1,.4]]),legFur:[.02,null,2],spines:2,spL:.05})};
S.Lycosidae=M=>{spider(M,{y:.4,cl:.72,cR:.3,cf:.66,ce:pm("#7a6650",[["stripe","#c9b48e",.08],["stripe","#4a3a2a",.1,0,1,.18]]),ceFur:[.03,null,4],al:.9,aR:.36,af:.85,aTilt:-.06,L:1.55,lr:.045,eyes:"wolf",
  ab:pm("#6e5a44",[["stripe","#3a2c1e",.08,.04,.5],["chev","#4a3a2a",4,.5,.9,.02,.12],["dots","#b9a27c",10,.012,.1,.95,.35,4],["belly","#c8b89a",.15]]),abFur:[.035,null,4],
  leg:pm("#7a6650",[["bands","#4e3e2e",3,0,1,.35]]),legFur:[.025,null,3],spines:2,spL:.04})};
S.Oxyopidae=M=>{spider(M,{y:.48,cl:.55,cR:.25,cf:.75,ce:pm("#d6bf8a",[["stripe","#6a4a2a",.04,0,1,.09],["stripe","#6a4a2a",.04,0,1,.03]]),al:.95,aR:.3,apk:.7,af:.95,aTilt:-.2,L:1.45,lr:.026,eyes:"orb",
  ab:pm("#d8c08a",[["chev","#6a4a2a",4,.2,.85,.02,.14],["stripe","#7a5a3a",.05,0,.4],["belly","#3a2a1a",.18]]),leg:"#d8c08a",spines:4,spL:.1,spC:"#1d1612"})};
S.Habronattus=M=>{const r=spider(M,{y:.34,cl:.55,cR:.28,cf:.78,ce:pm("#1e1a18",[["band","#d83a22",0,.2],["stripe","#efe6d6",.05,.2,1,.2]]),ceFur:[.02,null,3],al:.6,aR:.27,af:.85,aTilt:-.05,L:1.0,lr:.045,eyes:"jump",chel:"#d83a22",
  ab:pm("#1e1a18",[["bands","#efe6d6",3,.15,.9,.25],["stripe","#efe6d6",.04,0,1]]),abFur:[.02,null,3],leg:pm("#2a2420",[["bands","#a8988a",3,0,1,.35]]),palp:"#efe6d6"})};
S.Phidippus=M=>{spider(M,{y:.36,cl:.6,cR:.31,cf:.8,ce:pm("#151312",[["stripe","#e8e2d6",.04,.4,1,.22]]),ceFur:[.035,null,4],al:.7,aR:.32,af:.82,aTilt:-.04,L:1.0,lr:.055,eyes:"jump",
  chel:gl("#1f9a8a",90),ab:pm("#151312",[["spots","#f2ede4",[[0,.42,.07,.09],[.12,.62,.035,.05],[.12,.82,.03,.04]]],["band","#f2ede4",0,.1],["belly","#2a2622",.15]]),abFur:[.04,null,4],
  leg:pm("#1a1716",[["bands","#cfc8bc",3,0,1,.3]]),legFur:[.03,null,3],palp:"#e8e2d6"})};
S.Salticidae=M=>{spider(M,{y:.34,cl:.58,cR:.3,cf:.82,ce:mt("#3d4a2a","#c9e07a"),al:.6,aR:.31,af:.8,aTilt:-.04,L:.95,lr:.05,eyes:"jump",chel:mt("#3d4a2a","#c9e07a"),
  ab:pm("#4f6a34",[["dots","#a9c36a",12,.015,.1,.9,.35,9],["band","#e8e0c8",0,.08]],{gloss:80,spec:0xc8e090}),leg:pm("#3a3424",[["bands","#a89870",3,0,1,.35]])})};
S.Theraphosidae=M=>{spider(M,{y:.42,cl:.75,cR:.35,cf:.6,ce:pm("#3a2a20",[["rings","#2a1c14",8,0,1,.006]]),ceFur:[.04,null,4],al:.85,aR:.42,af:.82,aTilt:0,L:1.55,lr:.075,thick:1.4,eyes:"tiny",
  ab:"#2e201a",abFur:[.07,"#3e2c22",5],leg:"#2c1f18",legFur:[.05,"#3c2b20",4],palp:"#2c1f18",chel:"#2a1d16"})};
S.Theridiidae=M=>{spider(M,{y:.48,cl:.42,cR:.22,cf:.75,ce:gl("#141110",90),al:.9,aR:.48,af:.95,aUp:.4,apk:.5,aTilt:-.3,L:1.55,lr:.024,eyes:"orb",
  ab:pm("#121010",[["hour","#e0241c"]],{gloss:100,spec:0x999999}),leg:gl("#161312",80),k:[1.25,.95,.85,1.1]})};
/* other small arthropods */
S.Aceria=M=>{const g=M.body;const b=blob(g,1.7,.24,-.05,.24,pm("#f0dcc0",[["rings","rgba(150,110,80,.45)",24,.15,1,.006]]),{segs:24,ridge:.1,pk:.75,q:.5,flat:.85});M.wig=b;
  blob(g,.22,.13,.82,.22,"#e8cca8",{q:.6});ell(g,.03,.03,.03,"#a8584a",.06,.27,.9,{ol:false});ell(g,.03,.03,.03,"#a8584a",-.06,.27,.9,{ol:false});
  legs(M,g,{y:.16,zs:[.72,.6],w:.1,fl:.13,tl:.18,el:.5,r:.02,m:"#d8b894",yaws:[.6,.2]});
  M.prop=p=>{leafMesh(p,"leaf","#7aa84a",2.4,-1.2,.012,.2,0);for(const q of[[-.6,.3],[.5,-.4],[.7,.35],[-.3,-.35],[.2,.5]])ell(p,.09,.06,.09,"#b8483a",q[0],.05,q[1])}};
S.Vaejovidae=M=>{const g=M.body,y=.24,c="#c9a35e",d="#8a6a3a",tm=pm("#c9a35e",[["stripe","#9a7a4a",.08]]);
  blob(g,.42,.25,.52,y,tm,{flat:.42,q:.32,pk:.45});blob(g,.75,.27,.0,y+.02,pm("#a88550",[["rings","#7a5a30",7,0,1,.012],["stripe","#7a5a30",.06]]),{segs:7,ridge:.06,flat:.42,q:.4,pk:.6});
  mir(s=>{sEye(g,s*.04,y+.12,.6,.025,[s,.6,.4]);sEye(g,s*.17,y+.09,.68,.018,[s,.3,.6])});
  const tail=new T.Group();tail.position.set(0,y+.04,-.36);g.add(tail);M.tail=tail;let p=V(0,0,0);const pts=[[0,.12,-.2],[0,.34,-.32],[0,.58,-.3],[0,.76,-.16],[0,.86,.04]];
  pts.forEach((q,i)=>{const n=V(...q);segB(tail,p,n,.085-i*.006,i%2?tn(c):tn("#b8924e"),{q:.4,thin:1});p=n});
  const tb=blob(tail,.2,.07,.0,0,"#d8b06a",{q:.6});tb.position.set(0,.84,.15);tb.rotation.x=.9;seg(tail,V(0,.8,.24),V(0,.7,.3),.025,.004,"#3a2412");
  mir(s=>{const a=V(s*.12,y,.7),k=V(s*.34,y+.06,.84),h=V(s*.4,y+.08,1.08);segB(g,a,k,.05,c,{q:.5});segB(g,k,h,.07,c,{q:.5});
    const cl=blob(g,.34,.11,1.2,y+.08,pm(c,[["fade","#8a5a2a",.6,1]]),{x:s*.42,q:.55,pk:.6,flat:.8});const f1=seg(g,V(s*.4,y+.08,1.34),V(s*.36,y+.08,1.5),.035,.012,d);const f2=seg(g,V(s*.46,y+.06,1.34),V(s*.45,y+.07,1.48),.03,.01,d)});
  legs(M,g,{y:y-.02,zs:[.42,.28,.14,0],w:.14,fl:.28,tl:.34,el:.6,r:.028,m:c,yaws:[.8,.3,-.3,-.8]})};
S.Collembola=M=>{const g=M.body,y=.42,c="#e8952a";blob(g,.9,.42,-.12,y+.04,pm(c,[["dots","#7a3a6a",14,.025,.1,.9,.45,6],["spots","#7a3a6a",[[.0,.15,.06,.03]]]]),{pk:.4,q:.5,flat:.95});
  blob(g,.4,.2,.42,y+.02,c,{q:.5,flat:1.1,tilt:-.35});mir(s=>ell(g,.07,.06,.05,"#3a1e3a",s*.13,y+.12,.5,{thin:1}));cEyes(g,.13,y+.12,.52,.045,"#1a1218",{dx:.8});
  ants(g,"bead",[.06,y+.12,.6],{len:.55,c:"#a8602a",r:.022,n:7,spread:.45,up:.55,droop:.2});
  legs(M,g,{y:y-.15,zs:[.3,.2,.1],w:.1,fl:.2,tl:.26,el:.4,r:.024,m:"#d8862a"});const fu=seg(g,V(0,y-.22,-.45),V(0,.05,.0),.03,.02,"#d8a04a")};
S.Isoptera=M=>{const g=M.body,y=.36,c="#4a3224";blob(g,.85,.2,-.25,y,pm("#5a3a26",[["rings","#3a2418",7,0,1,.01]]),{segs:7,ridge:.05,q:.5,flat:.85});blob(g,.36,.17,.32,y+.02,c,{q:.4,flat:.7});
  blob(g,.3,.18,.6,y+.02,c,{q:.5,flat:.85});cEyes(g,.15,y+.05,.62,.05,"#1a1410");ants(g,"bead",[.06,y+.05,.72],{len:.42,c:"#8a6a4a",r:.017,n:9,spread:.5,up:.25});
  legs(M,g,{y:y-.08,zs:[.42,.3,.18],w:.08,fl:.24,tl:.3,el:.5,r:.022,m:"#b89a6a"});
  wingPair(M,g,{x:.04,y:y+.17,z:.26,shape:"narrow",pat:"smoky",len:1.35,sweep:1.52,fsweep:.3,rest:.06,tilt:-.08,open:0,amp:.7,f:30,disp:.1,dsweep:1.4})};
S.Trichoniscidae=M=>{const g=M.body;const b=blob(g,1.55,.48,0,.28,pm("#e8cfc4",[["rings","rgba(150,100,90,.55)",9,.12,.92,.008],["dots","#f6e6de",14,.02,.1,.9,.45,3],["stripe","rgba(200,140,130,.4)",.06]]),{segs:9,ridge:.07,flat:.55,q:.4,pk:.5});
  cEyes(g,.2,.4,.66,.035,"#2a1e1a",{pupil:false});ants(g,"thread",[.18,.32,.72],{len:.42,c:"#d8b0a4",r:.02,spread:.6,up:.2});
  legs(M,g,{y:.2,zs:[.5,.34,.18,.02,-.14,-.3,-.46],w:.36,fl:.12,tl:.16,el:.3,r:.02,m:"#e6c8bc",yaws:[.6,.4,.2,0,-.2,-.4,-.6]});mir(s=>seg(g,V(s*.08,.26,-.74),V(s*.14,.24,-.86),.02,.01,"#d8b0a4"))};
/* beetles */
S.Cantharidae=M=>{beetle(M,{l:1.3,R:.33,fl:.55,q:.35,pk:.5,el:pm("#5a4a3c",[["seam"],["stripe","#3a2e24",.08,0,1,.12]]),pl:.32,pR:.27,pr:pm("#e8902a",[["spots","#2a221c",[[0,.5,.06,.12]]]]),hd:"#2a221c",hl:.25,legC:"#3a2e24",antO:{len:.75}})};
S.Carabidae=M=>{beetle(M,{l:1.1,R:.45,fl:.55,q:.42,el:pm("#141414",[["striae","rgba(70,80,100,.6)",6],["seam"]],{gloss:90,spec:0x8899aa}),pl:.42,pR:.38,ppk:.6,pr:gl("#161616",90),hd:gl("#161616",90),hl:.3,mand:"#161616",legC:"#1c1c1c",legO:{fl:.45,tl:.6,r:.035,spines:2},antO:{len:.65}})};
S.Chrysomelidae=M=>{beetle(M,{l:1.1,R:.45,fl:.72,q:.42,el:pm("#e8a03a",[["seam","#1e1814"],["stripe","#1e1814",.035,0,1,.2],["belly","#1e1814",.06]],{gloss:60}),pl:.32,pR:.28,pq:.5,pr:gl("#e0902a",60),hd:"#1e1814",hl:.24,legC:"#2a1e18",antO:{len:.5}})};
S.Coccinellidae=M=>{const r=beetle(M,{l:1.0,R:.58,fl:.78,q:.3,pk:.52,el:pm("#e5401c",[["seam","#140f0c"],["spots","#140f0c",[[.0,.06,.05,.05],[.1,.3,.05,.05],[.18,.5,.045,.05],[.1,.72,.045,.05],[.2,.25,.035,.04]]]],{gloss:110,spec:0xffffff}),
  pl:.3,pR:.36,pq:.45,ppk:.6,pr:pm("#140f0c",[["spots","#f6f2ea",[[.15,.5,.07,.18]]],["band","#f6f2ea",0,.15]]),hd:pm("#140f0c",[["spots","#f6f2ea",[[.12,.4,.06,.1]]]]),hl:.2,hR:.22,legC:"#140f0c",legO:{fl:.3,tl:.38,el:.4},antO:{len:.25,up:.25}})};
S.Curculionidae=M=>{const r=beetle(M,{l:1.0,R:.45,fl:.85,q:.5,pk:.45,el:pm("#cfcbc0",[["seam","#5a564e"],["striae","rgba(90,86,78,.45)",4],["dots","#4a463e",18,.012,.05,.95,.45,5]]),pl:.4,pR:.32,pq:.5,pr:pm("#c4c0b4",[["dots","#4a463e",8,.015,.1,.9,.4,8]]),hd:"#3a3630",hl:.22,hR:.17,hY:.02,ant:false,legC:"#4a463e",legO:{fl:.4,tl:.48}});
  const s0=V(0,r.hy-.04,r.zH+.1),s1=V(0,r.hy-.28,r.zH+.55);segB(r.g,s0,s1,.055,"#1e1c1a",{q:.25,pk:.5,thin:1});ants(r.g,"elbow",[.04,r.hy-.14,r.zH+.32],{len:.4,c:"#2a2622",r:.015,club:1,spread:.5,up:.45})};
S.Lampyridae=M=>{const r=beetle(M,{l:1.15,R:.4,fl:.42,q:.4,el:pm("#1c1a1a",[["seam","#000"],["stripe","rgba(180,140,120,.35)",.02,0,1,.24]]),pl:.48,pR:.44,pq:.45,ppk:.4,pr:pm("#f0b8a0",[["spots","#1c1a1a",[[0,.6,.08,.3]]],["stripe","#e86a5a",.1,.2,.9,.12]]),pY:.03,pF:.8,hd:"#1c1a1a",hl:.18,hR:.14,hY:.1,eR:.07,legC:"#1c1a1a",ant:"saw",antO:{len:.6,r:.024}})};
S.Meloidae=M=>{beetle(M,{l:1.25,R:.38,fl:.75,q:.42,pk:.4,el:mt("#141418","#6a7aa8"),pl:.26,pR:.2,pq:.6,pr:"#141418",hd:pm("#141418",[["spots","#d83a22",[[.18,.5,.08,.14]]]]),hl:.3,hR:.24,hY:-.02,legC:"#18181c",ant:"bead",antO:{len:.55,r:.018,n:10},legO:{fl:.42,tl:.6}})};
S.Pleocomidae=M=>{beetle(M,{l:1.15,R:.55,fl:.75,q:.45,el:pm("#1a1412",[["seam"],["striae","rgba(80,60,50,.4)",4]],{gloss:100,spec:0xaa8866}),pl:.42,pR:.42,pq:.4,pr:gl("#1a1412",100),hd:"#1a1412",hl:.26,hR:.22,legC:"#2a1a12",prFur:[.05,"#c86a2a",4],ant:"fan",antO:{len:.3,up:.4},legO:{fur:[.035,"#c86a2a",3],r:.04,spines:2}})};
S.Scarabaeidae=M=>{const r=beetle(M,{l:1.1,R:.55,fl:.62,q:.38,pk:.55,el:pm("#3c8a3a",[["stripe","#d8a040",.1,0,1,.25],["seam","#244a22"],["dots","#5ab048",10,.015,.1,.9,.4,3]]),pl:.42,pR:.45,pq:.42,ppk:.62,pr:pm("#3a8a3a",[["stripe","#d8a040",.06,0,1,.24]]),hd:mt("#2d7a3a","#a8f0a0"),hl:.25,hR:.22,legC:mt("#2d7a3a","#a8f0a0"),ant:"fan",antO:{len:.2}});
  const h=blob(r.g,.22,.06,r.zH+.2,r.hy+.04,mt("#2d7a3a","#a8f0a0"),{q:.5,flat:.5,tilt:-.25})};
S.Tenebrionidae=M=>{beetle(M,{l:1.15,R:.5,fl:.75,q:.48,pk:.42,tilt:.3,y:.55,el:pm("#1a1918",[["seam","#000"],["dots","#2e2c2a",20,.02,.05,.95,.45,2]]),pl:.38,pR:.36,pr:"#1a1918",hd:"#1a1918",hl:.26,legC:"#1c1b1a",legO:{fl:.5,tl:.72,el:.5,r:.034},antO:{len:.55}})};
S.Zopheridae=M=>{const r=beetle(M,{l:1.2,R:.48,fl:.45,q:.35,el:pm("#7a7064",[["mottle","#4a4238",22,.04,4],["mottle","#a8a090",14,.025,8],["seam","#3a342c"]]),pl:.38,pR:.38,pq:.3,pr:pm("#6a6256",[["mottle","#4a4238",10,.04,5]]),hd:"#6a6256",hl:.24,legC:"#5a5248",antO:{len:.35},legO:{fl:.3,tl:.4,r:.036}});
  const R=rng(9);for(let i=0;i<14;i++){const a=(R()-.5)*1.5,z=r.zE+(R()-.5)*r.l*.8;const k=Math.cos(a)*Math.sqrt(Math.max(0,1-Math.pow(2*(z-r.zE)/r.l,2)));ell(r.g,.06,.04,.06,i%2?"#5a5246":"#8a8274",Math.sin(a)*r.R*.8*k,r.y+r.R*r.fl*.92*k,z,{thin:1})}};
/* flies */
S.Asilidae=M=>{const r=fly(M,{th:pm("#1c1816",[["band","#e8c44a",0,.45]]),thFur:[.05,null,4],al:.9,aR:.26,ab:pm("#1c1816",[["band","#f2c84a",.5,1]]),abFur:[.05,null,4],eye:"#3a3a2a",eK:.9,leg:"#1c1816",lk:1.3,legO:{fur:[.03,"#e8c44a",3]},wp:"dusky",sweep:1.25});
  ell(r.g,.1,.08,.06,"#f0d060",0,r.y-.02,r.zH+.12,{fur:[.05,"#f0d060",4]});seg(r.g,V(0,r.y-.03,r.zH+.1),V(0,r.y-.08,r.zH+.24),.025,.008,"#1c1816")};
S.Bombyliidae=M=>{const r=fly(M,{ts:1.05,th:"#c8a46a",thFur:[.06,"#d8b47a",5],al:.65,aR:.36,af:.85,apk:.5,ab:"#b89058",abFur:[.07,"#d0a870",5],hd:"#3a2a1a",eye:"#2a201a",eK:.85,leg:"#3a2a1a",lk:1.2,wp:"beefly",sweep:.75,dsweep:.6,wl:.95});
  seg(r.g,V(0,r.y,r.zH+.1),V(0,r.y-.08,r.zH+.6),.018,.008,"#1e1612")};
S.Dolichopodidae=M=>{fly(M,{ts:.9,th:mt("#2aa86a","#c0ffd0"),al:.95,aR:.17,af:.9,apk:.7,ab:mt("#2a9a6a","#c0ffd0"),hd:mt("#2a8a5a","#c0ffd0"),eye:"#3a8a4a",eK:.9,leg:"#2a2a22",lk:1.6,wp:"bands",sweep:1.0,wl:.95})};
S.Eupeodes=M=>{fly(M,{th:pm("#4a4024",[["stripe","#c8b060",.06,0,1,.25]]),thFur:[.02,null,2],al:1.0,aR:.3,af:.42,apk:.55,ab:pm("#1a1612",[["lunule","#f2d040",[[.07,.22,.06,.03,.2],[.07,.45,.06,.03,.25],[.07,.66,.055,.028,.25]]],["rings","#f2d040",4,.1,.9,.004],["band","#1a1612",.9,1]]),hd:"#2a2418",eye:"#a83a1a",eK:1.05,leg:"#d8a040",wp:"clear",sweep:.7,dsweep:.5})};
S.Syrphidae=M=>{fly(M,{ts:.85,th:pm("#2a2620",[["stripe","#e8c840",.04,0,1,.22]]),al:1.0,aR:.2,af:.55,apk:.5,ab:pm("#f2d040",[["stripe","#1a1612",.06,.1,.95],["bands","#1a1612",4,.12,.95,.25],["stripe","#f2d040",.03,.1,.95]]),hd:"#e8c840",eye:"#b8481a",eK:.95,leg:"#e8b040",wp:"clear",sweep:.7,dsweep:.5,wl:.8})};
S.Tipuloidea=M=>{const g=M.body,y=1.02;blob(g,1.2,.1,-.5,y-.02,pm("#e8b830",[["stripe","#1a1612",.06],["rings","#1a1612",8,0,1,.012]]),{segs:8,ridge:.05,q:.5,pk:.6});blob(g,.42,.18,.24,y+.04,pm("#e8b830",[["stripe","#1a1612",.05,0,1,.12],["stripe","#1a1612",.04]]),{q:.5,flat:1.05});
  blob(g,.3,.09,.6,y,"#e8b830",{q:.5,tilt:.25});cEyes(g,.07,y+.04,.55,.06,"#1a1612",{dx:.9});ants(g,"thread",[.03,y+.04,.68],{len:.2,c:"#3a2a1a",r:.012});
  legs(M,g,{y:y-.06,zs:[.34,.24,.14],w:.05,fl:.6,tl:1.25,ts:.25,el:.7,r:.013,m:"#4a3a2a",yaws:[.8,.1,-.55],k:[1,.95,1.05]});mir(s=>ell(g,.025,.025,.025,"#e8b830",s*.1,y+.12,.05,{thin:1}));
  wingPair(M,g,{x:.05,y:y+.14,z:.3,shape:"narrow",pat:"clear",stig:"rgba(90,60,30,.9)",len:1.05,sweep:.75,fsweep:.3,dsweep:.6,rest:.08,open:0,amp:.6,f:22,disp:.05})};
/* true bugs */
S.Belostomatidae=M=>{const r=hem(M,{l:1.3,R:.48,fl:.3,q:.4,pk:.5,wing:pm("#7a6244",[["mottle","#5a4630",12,.05,3],["band","#5a4630",.8,1]]),pn:"#6e5840",pR:.4,scW:.15,hd:"#6e5840",hl:.2,hR:.15,eye:"#3a2a1a",eR:.06,antL:.08,leg:"#6e5840",
  legO:{zs:[.15,-.25],per:[{},{leaf:.12,leafC:"#5a4630",spines:3,spL:.06}]}});
  const R=rng(3);for(let i=0;i<5;i++)for(let j=0;j<4;j++){if(R()<.15)continue;ell(r.g,.065,.05,.075,"#e8dcb0",(j-1.5)*.17,r.y+.15,-.62+i*.15,{thin:1})}
  mir(s=>{const a=V(s*.1,r.y-.05,r.hz-.05),k=V(s*.22,r.y+.05,r.hz+.22),e=V(s*.16,r.y-.06,r.hz+.12);segB(r.g,a,k,.06,"#6e5840",{q:.5,thin:1});seg(r.g,k,e,.03,.015,"#5a4630")})};
S.Cicadellidae=M=>{const r=hem(M,{l:1.45,R:.26,fl:.85,q:.55,pk:.65,wing:pm("#5a4630",[["dots","#efe6d0",40,.012,.05,.95,.5,7],["stripe","rgba(30,20,10,.5)",.012]]),pn:pm("#6a5236",[["dots","#efe6d0",10,.012,.1,.9,.45,3]]),pR:.25,scut:false,hd:pm("#6a5236",[["dots","#efe6d0",8,.015,.1,.9,.45,5]]),hl:.24,hR:.22,eye:"#7a6a4a",eR:.07,antL:.12,leg:"#c8b08a",
  legO:{per:[{},{},{spines:4,spL:.05}]}})};
S.Cicadidae=M=>{const g=M.body,y=.42;blob(g,.85,.28,-.2,y,pm("#1e1a18",[["rings","#d87a2a",6,.1,.9,.012]]),{segs:6,ridge:.04,pk:.7,q:.6,flat:.9});blob(g,.48,.34,.4,y+.05,pm("#1e1a18",[["spots","#d87a2a",[[.1,.4,.04,.2]]],["band","#d87a2a",.85,1]]),{q:.45,flat:.85,pk:.4});
  blob(g,.26,.18,.72,y+.03,"#1e1a18",{wide:2,q:.5,flat:.85});mir(s=>cEye(g,s,.33,y+.07,.73,.09,"#7a6a48",{dx:1,dz:.3,pr:.42}));ants(g,"thread",[.12,y+.06,.84],{len:.12,c:"#1e1a18",r:.012});
  seg(g,V(0,y-.1,.8),V(0,y-.2,.45),.02,.012,"#1e1a18");legs(M,g,{y:y-.12,zs:[.5,.36,.22],w:.12,fl:.3,tl:.36,el:.5,r:.03,m:"#2a2420"});
  wingPair(M,g,{x:.12,y:y+.2,z:.48,shape:"insect",pat:"cicada",len:1.4,wid:1.2,sweep:1.45,fsweep:.4,rest:-.5,tilt:0,open:-.2,amp:.8,f:40,disp:-.3,dsweep:1.35})};
S.Coreidae=M=>{const r=hem(M,{l:1.35,R:.32,fl:.5,q:.45,pk:.55,wing:pm("#6a4a2e",[["zig","#f2ead8",.45,.035],["band","#3a2a1e",.74,1]]),pn:pm("#6a4a2e",[["spots","#f2d040",[[.1,.15,.03,.03]]]]),pR:.36,pW:1.1,scW:.13,hd:"#6a4a2e",eye:"#6a3a1a",leg:"#5a3e26",antL:.8,antC:"#5a3e26",
  legO:{per:[{},{},{leaf:.2,leafC:"#6a4a2e",fl:.5,tl:.55,thick:2,fm:"#5a3e26"}]}});mir(s=>ell(r.g,.035,.035,.05,"#e8a040",s*(.06+.42*.8*.42),r.y+.04+.8*.42*.42,r.hz+.4+.8*.42*.9,{ol:false}))};
S.Dactylopiidae=M=>{const g=M.body,y=.3;const b=blob(g,.9,.42,0,y,"#f6f4f0",{q:.45,flat:.7,fur:[.09,"#ffffff",5]});ell(g,.3,.2,.32,"#8a1a2a",.05,y-.08,.25,{});blob(g,.3,.1,.42,y-.1,"#7a1a24",{q:.5,flat:.8});
  cEyes(g,.07,y-.08,.52,.025,"#1a0a0a",{pupil:false});legs(M,g,{y:y-.15,zs:[.3,.1,-.1],w:.2,fl:.1,tl:.14,el:.4,r:.02,m:"#7a1a24"});for(const q of[[-.3,.2],[.32,-.15],[-.1,-.32]])ell(g,.12,.08,.12,"#fffefa",q[0],y+.18,q[1],{fur:[.05,"#ffffff",4]});
  M.prop=p=>{const pad=ell(p,.75,.06,.55,pm("#5a9a3a",[["dots","#d8e0a0",20,.012,.05,.95,.5,4]]),0,.0,0,{});pad.position.y=-.06}};
S.Lygaeidae=M=>{hem(M,{l:1.2,R:.33,fl:.45,wing:pm("#e8601e",[["spots","#161210",[[0,.42,.12,.12]]],["band","#161210",.74,1],["stripe","#161210",.04,0,.3]]),pn:pm("#e8601e",[["band","#161210",.45,1]]),pR:.32,scC:"#161210",scW:.12,hd:"#161210",eye:"#3a1a10",leg:"#161210",antC:"#161210"})};
S.Chlorochroa=M=>{hem(M,{l:1.05,R:.5,fl:.38,pk:.62,q:.4,wing:pm("#3e4a2a",[["stripe","#e2622a",.04,0,.7,.23],["band","#2a2620",.8,1],["dots","#2a321c",20,.012,.05,.8,.45,4]]),pn:pm("#3e4a2a",[["stripe","#e2622a",.05,0,1,.25],["band","#e2622a",.9,1]]),pR:.5,pW:1.15,scC:pm("#3e4a2a",[["band","#f08a3a",0,.3]]),scW:.22,scL:.55,hd:"#3e4a2a",hl:.22,hR:.14,eye:"#5a3a1a",leg:"#3a4024",antL:.45})};
S.Pentatomidae=M=>{hem(M,{l:1.05,R:.5,fl:.32,pk:.62,q:.38,wing:pm("#7a6a56",[["mottle","#4a3e30",30,.03,7],["mottle","#b0a490",18,.02,2],["band","#4a3e30",.82,1]]),pn:pm("#7a6a56",[["mottle","#4a3e30",14,.03,9]]),pR:.5,pW:1.2,spine:1,scC:pm("#7a6a56",[["mottle","#4a3e30",8,.04,2]]),scW:.24,scL:.55,hd:"#6a5a46",hl:.28,hR:.16,eye:"#3a2a1a",leg:pm("#7a6a56",[["bands","#3a2e22",3,0,1,.4]]),antL:.5})};
S.Reduviidae=M=>{const r=hem(M,{l:1.25,R:.24,fl:.6,q:.5,pk:.6,wing:pm("#a8a048",[["band","#6a5a2a",.7,1],["stripe","rgba(70,60,20,.6)",.015]]),pn:pm("#b8a84a",[["stripe","#6a5a2a",.05]]),pR:.22,scW:.08,scL:.2,hd:"#b8a84a",hl:.42,hR:.08,eye:"#7a2a1a",eR:.045,leg:pm("#b8a84a",[["bands","#7a3a1a",2,0,1,.25]]),antL:.95,antO:{r:.012},
  legO:{fl:.5,tl:.7,el:.7,r:.02,zs:[.32,.05,-.12]}});mir(s=>seg(r.g,V(s*.2,r.y+.06,r.pz-.1),V(s*.28,r.y+.12,r.pz-.08),.02,.003,"#6a5a2a"))};
S.Rhopalidae=M=>{hem(M,{l:1.2,R:.3,fl:.42,wing:pm("#1a1616",[["stripe","#d0281c",.025,0,.72,.22],["band","#0e0c0c",.74,1]]),pn:pm("#1a1616",[["stripe","#d0281c",.06,0,1,.22]]),pR:.3,scW:.11,hd:"#1a1616",eye:"#e0281c",eR:.055,leg:"#1a1616",antC:"#1a1616",antL:.7})};
/* bees, wasps and ants */
S.Anthophora=M=>{bee(M,{th:"#8a7a66",thFur:[.06,"#b8a68a",5],ab:pm("#2a2420",[["bands","#d8ccb4",4,.18,1,.25]]),abFur:[.04,null,3],hd:"#2a2420",hdFur:[.03,"#b8a68a",3],face:"#e8dcb0",eye:"#2fb89a",leg:"#4a4038",legFur:[.04,"#c8b89a",3],wt:"rgba(140,120,100,.32)",wp:"smoky"})};
S.Apidae=M=>{bee(M,{tR:.27,th:"#5a4a38",thFur:[.05,"#c8a870",4],al:.75,aR:.28,ab:pm("#221c16",[["bands","#e8dcc0",4,.3,1,.3]]),abFur:[.02,null,2],hd:"#221c16",face:"#efe2a0",eye:"#3a4a3a",leg:"#3a2e22",legFur:[.05,"#e2cda0",4],antL:.85,antC:"#221c16"})};
S.Bombus=M=>{bee(M,{y:.42,tR:.36,th:pm("#141210",[["band","#f2c62a",0,.55]]),thFur:[.08,null,5],al:.82,aR:.42,ab:pm("#141210",[["band","#f2c62a",.55,.75]]),abFur:[.08,null,5],hd:"#141210",hdFur:[.022,"#f2c62a",3],hR:.25,eye:"#1a1612",leg:"#141210",legFur:[.04,null,3],
  hind:{pollen:.075,pollenC:"#f0962a"},wp:"smoky",wt:"rgba(90,70,60,.4)",wl:.95})};
S.Diadasia=M=>{bee(M,{tR:.32,th:"#7a6e5e",thFur:[.07,"#c8bea8",5],al:.8,aR:.36,ab:pm("#3a342c",[["bands","#d8cdb4",4,.2,1,.35]]),abFur:[.04,null,3],hd:"#3a342c",hdFur:[.04,"#c8bea8",3],eye:"#2a2a26",leg:"#3a342c",legFur:[.06,"#d8cdb4",4],hind:{pollen:.07,pollenC:"#f2d24a"}})};
S.Xylocopa=M=>{bee(M,{y:.42,tR:.38,th:"#c8962e",thFur:[.07,"#e8b84a",5],al:.95,aR:.42,ab:pm("#c08a2a",[["rings","#8a5a1a",5,.1,1,.008]]),abFur:[.05,"#d8a63a",4],hd:"#c8962e",hdFur:[.04,"#e8b84a",3],hR:.28,eye:"#5ac85a",leg:"#a87a2a",legFur:[.04,"#e8b84a",3],wp:"smoky",wt:"rgba(140,110,60,.42)",wl:1.05})};
S.Crabronidae=M=>{wasp(M,{th:"#1e1c18",pet:.02,al:.82,aR:.32,ab:pm("#1e1c18",[["lunule","#d8e8a8",[[.08,.2,.1,.035,.15],[.08,.42,.1,.035,.15],[.08,.62,.09,.03,.15],[.07,.8,.07,.025,.1]]]]),hd:"#1e1c18",face:"#d8e8a8",hR:.24,eye:"#8ab8a0",leg:"#d8d090",wp:"clear",antL:.35})};
S.Andricus=M=>{wasp(M,{th:pm("#6a3a1e",[["dots","#4a2412",6,.03,.1,.9,.3,4]]),pet:.02,al:.6,aR:.32,aq:.5,apk:.55,aTilt:.05,ab:gl("#4a2412",90),hd:"#6a3a1e",hR:.17,eye:"#3a2a1a",leg:"#8a5a2e",wp:"clear",wl:.95,antL:.45,antO:{up:.6},ant:"thread"});
  M.prop=p=>{seg(p,V(-1.1,1.0,-.9),V(-.5,.5,-.5),.05,.04,"#6a4a2a");const gb=ell(p,.42,.4,.42,pm("#e0c8a0",[["mottle","#b8906a",14,.05,5],["dots","#c8a07a",20,.015,0,1,.5,8]]),-.62,.42,-.62,{})}};
S.Cynipidae=M=>{wasp(M,{th:"#2a1e16",pet:.02,al:.55,aR:.3,aq:.5,aTilt:.05,ab:gl("#3a2214",90),hd:"#2a1e16",hR:.16,eye:"#2a1a12",leg:"#6a4a2e",wp:"clear",wl:.9,ant:"thread",antL:.42,antO:{up:.6}});
  M.prop=p=>{leafMesh(p,"oak","#5a8a3a",2.0,-1.0,.012,-.1,.2);for(const q of[[-.55,.45],[.55,.38],[.2,-.55]]){const c=new T.Mesh(new T.ConeGeometry(.08,.3,10),tn("#d23a2a"));c.position.set(q[0],.15,q[1]);p.add(c);c.add(new T.Mesh(c.geometry,OLT))}}};
S.Formicidae=M=>{const r=wasp(M,{th:"#6a3a24",pet:.12,petC:"#6a3a24",al:.62,aR:.27,apk:.45,aY:.03,ab:pm("#2a2220",[["rings","#4a3a30",4,.1,.9,.01]],{gloss:50}),abFur:[.015,"#5a4a40",2],hd:"#2a2220",hR:.22,eye:"#1a1412",leg:"#5a3422",wings:false,ant:"elbow",antL:.55,
  legO:{fl:.38,tl:.5,el:.45}});ell(r.g,.06,.08,.05,"#6a3a24",0,r.y+.08,-.1,{thin:1})};
S.Halictidae=M=>{bee(M,{tR:.25,th:mt("#2a9a5a","#c8ffd8"),thFur:[.02,"#b8c89a",2],al:.8,aR:.25,ab:pm("#1e1a14",[["bands","#f2d84a",4,.2,1,.3]]),abFur:null,hd:mt("#2a9a5a","#c8ffd8"),hR:.21,face:"#efe080",eye:"#3a3a2a",leg:"#e8c840",legFur:null,wl:.85})};
S.Mutillidae=M=>{const r=wasp(M,{th:pm("#1c1816",[["band","#f0a030",0,1]]),thFur:[.06,"#f0a030",5],pet:.02,al:.72,aR:.36,aq:.5,aTilt:.08,ab:pm("#1c1816",[["band","#f0a030",0,.82]]),abFur:[.07,null,5],hd:"#f0a030",hdFur:[.05,"#f0a030",4],hR:.22,eye:"#1c1816",leg:"#1c1816",legO:{fur:[.025,"#3a3230",2]},wings:false,antL:.45})};
S.Pompilidae=M=>{wasp(M,{th:mt("#1a1e30","#7a9ae0"),pet:.04,al:.85,aR:.25,ab:mt("#1a1e30","#7a9ae0"),hd:mt("#1a1e30","#7a9ae0"),eye:"#1a1a20",leg:mt("#1a1e30","#7a9ae0"),wp:"pepsis",wl:1.1,ant:"thread",antC:"#e87a2a",antL:.5,antO:{curl:.5,droop:.3},legO:{fl:.44,tl:.6,spines:3,spL:.05}})};
S.Sphecidae=M=>{wasp(M,{th:"#1a1614",thFur:[.04,"#e8c060",4],pet:.25,petC:"#1a1614",aY:.06,al:.75,aR:.25,ab:pm("#c8481e",[["band","#1a1614",.5,1]],{gloss:60}),hd:"#1a1614",hdFur:[.03,"#e8c060",3],eye:"#2a2420",leg:pm("#1a1614",[["band","#c8481e",.3,1]]),wp:"amber",legO:{fl:.42,tl:.55}})};
S.Tenthredinidae=M=>{wasp(M,{th:"#1e1c18",pet:0,al:.8,aR:.3,apk:.6,aTilt:.04,ab:pm("#d8c870",[["band","#1e1c18",0,.25]]),hd:"#1e1c18",face:"#efe6c8",hR:.2,eye:"#2a2a26",leg:"#d8c870",wp:"smoky",wt:"rgba(140,130,110,.35)",ant:"thread",antL:.5,antO:{up:.5}});
  M.prop=p=>{leafMesh(p,"leaf","#7ab04a",2.0,-1.0,.012,.1,.12);for(const q of[[-.6,.32],[.55,-.2],[.45,.38]])ell(p,.16,.12,.11,pm("#d84a3a",[["fade","#f0d080",.5,1]]),q[0],.1,q[1])}};
S.Vespidae=M=>{wasp(M,{th:pm("#151310",[["stripe","#f2c62a",.04,.1,.6,.2],["spots","#f2c62a",[[.1,.85,.04,.06]]]]),pet:.03,al:.85,aR:.3,ab:pm("#f2c62a",[["band","#151310",0,.12],["bands","#151310",4,.22,1,.25],["spots","#151310",[[0,.3,.025,.05],[0,.52,.025,.05],[.1,.45,.02,.035]]]],{gloss:30}),
  hd:pm("#151310",[["band","#f2c62a",0,.6]]),face:"#f2c62a",hR:.22,eye:"#2a2420",leg:"#f2c62a",wp:"smoky",wt:"rgba(160,130,80,.38)"})};
/* butterflies and moths */
S.Danaus=M=>{lep(M,{pat:"monarch",bc:pm("#1b1410",[["dots","#f6f2e6",10,.012,.1,.6,.45,2]]),fl:1.05,hl:.85})};
S.Papilionidae=M=>{lep(M,{pat:"tiger",bc:pm("#1b1410",[["stripe","#f4d23a",.04,0,1,.2]]),hw:"tail",fl:1.12,hl:.95})};
S.Vanessa=M=>{lep(M,{pat:"painted",bc:"#4a3a2e",fur:[.05,"#8a7058",4],fl:1.0,hl:.8})};
S.Nymphalidae=M=>{lep(M,{pat:"buckeye",bc:"#5a4636",fl:.98,hl:.82})};
S.Pieridae=M=>{lep(M,{pat:"white",bc:"#3a3a36",fur:[.04,"#d8d8d0",4],fl:.95,hl:.82,antC:"#3a3a36"})};
S.Lycaenidae=M=>{lep(M,{pat:"hstreak",bc:"#5a6070",fur:[.04,"#9aa2b0",3],hw:"hstreak",fl:.78,hl:.7,eye:"#2a2e36",antO:{len:.42}})};
S.Riodinidae=M=>{lep(M,{pat:"metalmark",bc:"#6a3a1e",fl:.78,hl:.66,eye:"#3a6a3a",antO:{len:.5}})};
S.Hesperiidae=M=>{lep(M,{pat:"skipper",bc:"#a8682a",fur:[.06,"#c8843a",5],tk:1.3,al:.62,aR:.16,fw:"delta",fl:.75,hl:.58,eR:.095,eye:"#2a2a26",ant:"hook",antO:{len:.42,spread:.6,up:.75,r:.011},fo:{rest:.75,disp:.55,sweep:-.05},ho:{rest:.18,disp:.15,sweep:.5}})};
S.Noctuidae=M=>{lep(M,{moth:1,pat:"noctuid",bc:"#7a6a54",fur:[.06,"#8a7a62",5],tk:1.15,fw:"narrow",fwid:1.6,fl:.98,hl:.75,ant:"thread",antO:{len:.55,droop:.3},eye:"#3a2a1a"})};
S.Erebidae=M=>{lep(M,{moth:1,pat:"saltmarsh",th:"#f6f4ee",fur:[.07,"#ffffff",5],ab:pm("#f2b347",[["spots","#1b1714",[[0,.3,.03],[0,.5,.03],[0,.7,.03]]]]),tk:1.2,fw:"narrow",fwid:1.7,fl:1.0,hl:.78,ant:"thread",antC:"#1b1714",antO:{len:.5,droop:.25},eye:"#1b1714"})};
S.Crambidae=M=>{lep(M,{moth:1,pat:"crambid",bc:"#e8dcc4",fur:[.04,"#f0e6d4",3],fw:"delta",fl:.82,hl:.68,ant:"thread",antO:{len:.55,droop:.2},eye:"#3a2a1a",fo:{sweep:.65,rest:-.08},ho:{sweep:.7,rest:-.12}})};
S.Sphingidae=M=>{lep(M,{moth:1,pat:"sphinx",th:pm("#6b5a3c",[["stripe","#efe2b8",.05,0,1,.18],["stripe","#efe2b8",.04]]),ab:pm("#6b5a3c",[["bands","#f2f0e8",6,0,1,.35],["stripe","#3a2a1e",.06]]),tk:1.35,al:1.0,aR:.2,fur:[.04,null,4],fw:"narrow",fwid:1.2,fl:1.25,hl:.68,eR:.1,eye:"#2a2a20",ant:"club",antC:"#efe2b8",antO:{len:.42},fo:{sweep:1.0,rest:-.3,fsweep:.0},ho:{sweep:.8,rest:-.38},wf:30})};
S.Saturniidae=M=>{lep(M,{moth:1,pat:"luna",th:"#f6f6ee",ab:"#f6f6ee",fur:[.08,"#ffffff",5],abFur:[.06,"#ffffff",4],tk:1.25,al:.8,aR:.17,fl:1.15,hl:1.15,hw:"luna",eye:"#3a2a1a",ant:"feather",antC:"#c89a5a",antO:{len:.42,fw:.08,spread:.5},fo:{rest:.12,sweep:.0,disp:.15},ho:{rest:.1,sweep:.4,disp:.12},wf:9})};
/* dragonflies and damselflies */
S.Aeshnidae=M=>{odo(M,{th:pm("#4aa84a",[["stripe","#3a5a2a",.05,0,1,.2]]),ab:pm("#3a86d8",[["stripe","#1a2a3a",.04],["rings","#1a2a3a",10,0,1,.01],["band","#4aa84a",0,.08]]),face:"#8ad06a",eye:"#6a8a5a",wp:"darner",al:1.6})};
S.Libellulidae=M=>{odo(M,{th:"#d8642a",ab:pm("#e0662a",[["rings","#a83a14",10,0,1,.01],["stripe","#a83a14",.02]]),face:"#e8803a",eye:"#c85a2a",wp:"flame",al:1.3,aR:.11})};
S.Coenagrionidae=M=>{odo(M,{dam:1,th:pm("#7a6ad8",[["stripe","#141218",.06],["stripe","#141218",.03,0,1,.22]]),ab:pm("#6a5ad0",[["rings","#141218",10,0,1,.025],["band","#141218",.55,.88],["band","#7a6ad8",.9,1]]),eye:"#6a7ad8",app:1})};
/* grasshoppers, crickets and kin */
S.Acrididae=M=>{orth(M,{al:1.1,ab:pm("#8a7a5e",[["stripe","#e8d8a8",.04],["dots","#5a4a36",10,.015,0,1,.4,4]]),pn:pm("#8a7a5e",[["stripe","#efe0b0",.05]]),hd:pm("#8a7a5e",[["stripe","#efe0b0",.04]]),eye:pm("#6a5a44",[["bands","#c8b890",4,0,1,.4]]),leg:"#8a7a5e",
  teg:pm("#8a7a5e",[["dots","#4a3c2c",16,.018,0,1,.5,2]]),tegL:1.35,fem:pm("#a8987a",[["chev","#4a3c2c",3,.2,.8,.03,.2]]),tib:"#a8987a",antL:.4})};
S.Melanoplus=M=>{orth(M,{ab:pm("#7a7044",[["stripe","#5a5030",.05],["belly","#d8c870",.12]]),pn:pm("#7a7044",[["stripe","#2a2418",.04,.1,.9,.2]]),hd:"#7a7044",eye:"#5a4a2a",leg:"#7a7044",teg:pm("#7a7044",[["dots","#3a3420",6,.02,0,1,.4,3]]),tegL:.6,
  fem:pm("#8a8050",[["chev","#2a2418",3,.15,.85,.04,.25],["belly","#d8c870",.15]]),tib:"#c8302a",jumpO:{sc:"#1a1612"},antL:.35})};
S.Trimerotropis=M=>{const r=orth(M,{ab:pm("#b8aa90",[["dots","#6a5e4c",14,.015,0,1,.45,3]]),pn:pm("#b8aa90",[["mottle","#6a5e4c",10,.04,4]]),hd:pm("#b8aa90",[["dots","#6a5e4c",6,.02,0,1,.4,5]]),eye:"#7a6e5a",leg:"#b8aa90",
  teg:pm("#b8aa90",[["bands","#6a5e4c",3,.2,.9,.3],["dots","#5a4e3c",12,.015,0,1,.45,6]]),tegL:1.15,fem:pm("#c8bca4",[["bands","#4a4034",3,.2,.9,.3]]),tib:"#e8d890",antL:.35});
  wingPair(M,r.g,{x:.08,y:r.y+.14,z:.1,shape:"fly",pat:"bandwing",len:.9,sweep:1.48,fsweep:.2,rest:-.2,open:-.1,amp:.6,f:24,disp:-.15,dsweep:1.4,tilt:-.1})};
S.Rhaphidophoridae=M=>{const g=M.body,y=.5,c="#8a6a4a";blob(g,1.1,.34,-.25,y+.05,pm(c,[["rings","#5a4028",8,0,1,.012],["bands","#c8a878",8,0,1,.25]]),{segs:8,ridge:.08,pk:.55,q:.55,flat:1.25,tilt:-.08});
  blob(g,.36,.28,.38,y+.1,pm(c,[["band","#c8a878",.8,1]]),{q:.45,flat:1.15,pk:.4});blob(g,.32,.2,.62,y,"#9a7a56",{q:.5,flat:1.3,tilt:-.8});cEyes(g,.13,y+.06,.66,.04,"#1a1410",{pupil:false});
  ants(g,"thread",[.06,y+.08,.76],{len:2.1,c:"#7a5a3a",r:.013,spread:.25,up:.1,curl:.35,droop:.12,back:.25});
  legs(M,g,{y:y-.12,zs:[.42,.24],w:.12,fl:.36,tl:.48,el:.6,r:.026,m:pm(c,[["bands","#5a4028",2,0,1,.3]]),yaws:[.75,.1],spines:2});
  jump(M,g,{w:.16,y:y-.05,z:.04,fm:pm("#9a7a56",[["bands","#5a4028",3,0,1,.3]]),tm:"#8a6a4a",L:1.35,kh:.34,fR:.09});mir(s=>seg(g,V(s*.05,y+.05,-.78),V(s*.14,y+.12,-1.0),.025,.008,c))};
S.Mantidae=M=>{const g=M.body,y=.5,c="#7cb342",d="#5e9230";blob(g,1.05,.17,-.52,y,pm(c,[["rings","rgba(40,70,20,.35)",7,0,1,.01],["stripe","#8cc152",.04]]),{segs:7,ridge:.05,pk:.55,q:.55,flat:.95,tilt:.05});
  blob(g,.8,.17,-.32,y+.09,pm("#8cc152",[["stripe","rgba(40,70,20,.45)",.012,0,1,.1],["dots","#5e9230",8,.015,0,1,.3,2]]),{flat:.28,q:.6,pk:.6});blob(g,.3,.13,.1,y+.02,c,{q:.5});
  segB(g,V(0,y+.02,.2),V(0,y+.3,.74),.075,c,{q:.35,pk:.4,thin:1});const H=blob(g,.16,.13,.86,y+.36,c,{wide:1.5,flat:.95,q:.5,tilt:.5});cEyes(g,.17,y+.4,.86,.075,"#a8d870",{dx:.9,dz:.4,pr:.38});
  ants(g,"thread",[.04,y+.44,.92],{len:.55,c:d,r:.01,spread:.4,up:.4});
  mir(s=>{const a=V(s*.05,y+.24,.66),k=V(s*.1,y+.04,.82),f=V(s*.12,y+.34,1.04),t=V(s*.11,y+.12,.88);seg(g,a,k,.04,.035,c);segB(g,k,f,.055,c,{q:.5,thin:1});seg(g,f,t,.028,.015,d);for(let i=1;i<4;i++){const p=k.clone().lerp(f,i/4);seg(g,p,p.clone().add(V(-s*.02,-.04,-.02)),.008,.002,"#d8e8a8",{ol:false})}});
  legs(M,g,{y:y-.04,zs:[.08,-.06],w:.08,fl:.42,tl:.58,el:.62,r:.02,m:c,yaws:[.35,-.7]})};
S.Chrysopidae=M=>{const g=M.body,y=.46,c="#9ad870";blob(g,.75,.11,-.3,y,pm(c,[["stripe","#e8f0b0",.05]]),{segs:6,ridge:.05,q:.6,pk:.6});blob(g,.34,.13,.22,y+.02,c,{q:.5});blob(g,.18,.11,.47,y+.01,c,{q:.5});
  cEyes(g,.1,y+.03,.49,.06,"#d8a830",{dx:.9,pr:.36});ants(g,"thread",[.03,y+.07,.55],{len:.95,c:"#8ac060",r:.01,spread:.35,up:.4});legs(M,g,{y:y-.06,zs:[.3,.22,.14],w:.06,fl:.22,tl:.32,el:.6,r:.014,m:"#b8e090"});
  wingPair(M,g,{x:.04,y:y+.1,z:.28,shape:"lace",pat:"lace",len:1.2,wid:1.1,sweep:1.38,fsweep:-.05,rest:-.65,open:-.3,amp:1.1,f:12,disp:-.45,dsweep:1.2});wingPair(M,g,{x:.04,y:y+.08,z:.2,shape:"lace",pat:"lace",len:1.1,sweep:1.45,fsweep:.2,rest:-.7,open:-.3,amp:1.1,f:12,ph:.7,disp:-.5,dsweep:1.3})};
S.Myrmeleontidae=M=>{const g=M.body,y=.42,c="#5a4a3a";blob(g,1.55,.09,-.62,y,pm(c,[["rings","#c8b088",9,0,1,.012]]),{segs:9,ridge:.06,q:.4,pk:.8});blob(g,.34,.14,.24,y+.02,pm(c,[["stripe","#c8b088",.05]]),{q:.5});blob(g,.2,.12,.48,y,c,{q:.5});
  cEyes(g,.11,y+.03,.5,.065,"#3a2e24",{dx:.9,pr:.4});ants(g,"club",[.04,y+.07,.57],{len:.32,c:"#2a2018",r:.013,spread:.45,up:.5});legs(M,g,{y:y-.06,zs:[.32,.24,.16],w:.06,fl:.24,tl:.34,el:.6,r:.017,m:"#6a5a48"});
  wingPair(M,g,{x:.04,y:y+.1,z:.28,shape:"narrow",pat:"antlion",len:1.55,wid:1.1,sweep:1.42,fsweep:-.05,rest:-.45,open:-.2,amp:.9,f:12,disp:-.3,dsweep:1.35});wingPair(M,g,{x:.04,y:y+.08,z:.2,shape:"narrow",pat:"antlion",len:1.45,sweep:1.48,fsweep:.2,rest:-.5,open:-.2,amp:.9,f:12,ph:.7,disp:-.35,dsweep:1.42})};
S.Raphidiidae=M=>{const g=M.body,y=.46,c="#2a2220";blob(g,.75,.14,-.32,y,pm(c,[["rings","#a87a4a",6,0,1,.012]]),{segs:6,ridge:.05,q:.6,pk:.6});seg(g,V(0,y+.02,-.66),V(0,y+.12,-1.05),.02,.008,"#a87a4a");
  blob(g,.3,.13,.2,y+.02,c,{q:.5});segB(g,V(0,y+.02,.32),V(0,y+.14,.72),.06,pm(c,[["stripe","#a87a4a",.04]]),{q:.3,thin:1});blob(g,.3,.13,.84,y+.16,c,{flat:.6,q:.45});
  cEyes(g,.1,y+.18,.8,.055,"#4a4030",{dx:.9,pr:.4});ants(g,"thread",[.05,y+.2,.94],{len:.42,c:"#a87a4a",r:.011,spread:.4,up:.35});legs(M,g,{y:y-.06,zs:[.3,.2,.1],w:.06,fl:.24,tl:.32,el:.6,r:.016,m:"#c8945a"});
  wingPair(M,g,{x:.04,y:y+.1,z:.24,shape:"lace",pat:"snakefly",len:1.0,sweep:1.38,fsweep:-.05,rest:-.4,open:-.2,amp:.9,f:14,disp:-.3,dsweep:1.3})};
/* ---------- egg-only groups (hatch from eggs, never spawn on the map) ---------- */
S.Halonoproctidae=M=>{spider(M,{y:.42,cl:.78,cR:.36,cf:.55,ce:gl("#3a1e14",95),al:.95,aR:.44,af:.8,aTilt:0,L:.95,lr:.075,thick:1.6,el:.6,eyes:"tiny",chel:gl("#2a140c",95),
  ab:pm("#5a4a3e",[["fade","#3a2e24",.5,1],["dots","#7a6a5a",30,.01,0,1,.5,3]]),abFur:[.025,null,3],leg:gl("#3a1e14",90),spines:3,spL:.03,spC:"#1a0e08",k:[.9,.86,.86,1]});
  const g=M.body;M.prop=p=>{const d=new T.Mesh(new T.CylinderGeometry(.5,.52,.06,22),tn("#8a6e4a"));d.position.set(.9,.03,-.5);p.add(d);const lid=new T.Mesh(new T.CylinderGeometry(.48,.48,.04,22),tn("#7a6040"));lid.position.set(.9,.25,-.95);lid.rotation.x=-1.2;p.add(lid)}};
S.Thomisidae=M=>{const r=spider(M,{y:.34,cl:.55,cR:.32,cf:.6,ce:pm("#f6f0d6",[["band","#e8d27a",.7,1]]),al:.8,aR:.46,af:.7,apk:.6,aTilt:-.02,L:1.35,lr:.035,eyes:"orb",
  ab:pm("#fbf6e4",[["stripe","#d8322a",.05,.1,.9,.32],["dots","#efe2b0",14,.012,.1,.9,.4,6]]),leg:pm("#f4ecd0",[["bands","#e8c86a",3,0,1,.2]]),k:[1.32,1.28,.68,.72]})};
function harvest(M,o){const g=M.body,y=.9;ell(g,.26,.18,.3,pm(o.c,[["stripe",o.d,.12],["dots",o.s||"#efe2c0",12,.01,0,1,.4,5]]),0,y,0,{fur:null});ell(g,.13,.08,.12,o.c,0,y+.1,.22,{thin:1});
  const tur=seg(g,V(0,y+.16,.22),V(0,y+.24,.22),.04,.03,o.c);mir(s=>sEye(g,s*.03,y+.24,.24,.022,[s,.3,.5]));
  [[.95,.22],[1.0,.08],[.65,-.06],[.8,-.2]].forEach(([k,z],i)=>mir(s=>{const pv=new T.Group();pv.position.set(s*.16,y-.02,z);g.add(pv);const yaw=[1.0,.4,-.3,-.9][i];const d=V(s*Math.cos(yaw),0,Math.sin(yaw));
    const knee=d.clone().multiplyScalar(.55*k);knee.y=.38*k;const foot=d.clone().multiplyScalar(1.35*k);foot.y=-y+.02;tube(pv,[[0,0,0],[knee.x*.5,knee.y*.8,knee.z*.5],[knee.x,knee.y,knee.z],[knee.x+(foot.x-knee.x)*.5,knee.y*.4,knee.z+(foot.z-knee.z)*.5],[foot.x,foot.y,foot.z]],.016,.007,o.leg,{ts:16});
    pv.userData={s,ph:((i+(s>0?1:0))%2)*PI};M.legs.push(pv)}));
  mir(s=>seg(g,V(s*.05,y-.04,.38),V(s*.1,y-.16,.5),.02,.012,o.c))}
S.Sclerosomatidae=M=>harvest(M,{c:"#8a6a44",d:"#4a3420",leg:"#3a2a1c"});
S.Scolopendridae=M=>{const g=M.body,y=.14,n=19,L=2.4;const body=new T.Group();g.add(body);M.wig=body;const C=["#d88a2a","#c9781e"],D="#3a2418";
  for(let i=0;i<n;i++){const z=L/2-.22-i*(L-.3)/n,w=.16+.025*Math.sin(i/n*PI);const sg=blob(body,(L-.3)/n*1.15,w,z,y,pm(C[i%2],[["band",D,.78,1],["stripe","rgba(40,20,10,.35)",.04]]),{flat:.42,q:.25,pk:.5,wide:1.25});
    if(i%1===0)mir(s=>{const pv=new T.Group();pv.position.set(s*w*1.1,y-.03,z);body.add(pv);const yaw=i<n-1?.15-i*.012:-.9;const d=V(s*Math.cos(yaw),0,Math.sin(yaw));const k=d.clone().multiplyScalar(i<n-1?.18:.45);k.y=.06;const f=d.clone().multiplyScalar(i<n-1?.3:.75);f.y=-y+.015;
      seg(pv,V(),k,.022,.02,i<n-1?"#f0c040":"#e8a830");seg(pv,k,f,.018,.008,i<n-1?"#f2d060":"#e8a830");pv.userData={s,ph:i*.7+(s>0?PI:0)};M.legs.push(pv)})}
  const H=blob(g,.26,.2,L/2-.02,y+.01,"#c9461a",{flat:.5,q:.4,pk:.45,wide:1.2});mir(s=>{sEye(g,s*.1,y+.06,L/2+.04,.02,[s,.4,.6]);seg(g,V(s*.08,y-.02,L/2+.08),V(s*.16,y-.04,L/2+.2),.03,.012,"#2a140a")});
  ants(g,"thread",[.05,y+.04,L/2+.1],{len:.6,c:"#d8a040",r:.018,spread:.4,up:.1,droop:.05})};
S.Buprestidae=M=>{beetle(M,{l:1.4,R:.38,fl:.6,q:.5,pk:.42,el:pm("#2a7a5a",[["striae","rgba(240,200,90,.55)",5],["spots","#f0c040",[[.12,.35,.04,.06],[.14,.6,.04,.06],[.1,.82,.03,.05]]],["seam"]],{gloss:110,spec:0xf0d080,em:"#0a2a1a"}),
  pl:.32,pR:.34,ppk:.45,pr:mt("#b8562a","#ffd890"),hd:mt("#2a7a5a","#ffe0a0"),hl:.22,hR:.22,legC:mt("#2a6a4a","#d8f0c0"),ant:"thread",antO:{len:.35},legO:{fl:.28,tl:.34,el:.2}})};
S.Cerambycidae=M=>{beetle(M,{l:1.45,R:.33,fl:.62,q:.45,pk:.45,el:pm("#1a3a6a",[["band","#f2c43a",0,.42],["seam"],["striae","rgba(255,255,255,.15)",4]],{gloss:60}),pl:.36,pR:.26,ppk:.5,pr:pm("#1a3a6a",[["band","#f2c43a",0,.18]]),hd:"#1a2a4a",hl:.26,hR:.2,legC:"#1a2a4a",
  ant:"thread",antO:{len:1.9,r:.022,spread:.55,up:.3,curl:.2,back:1.2,droop:.05},legO:{fl:.42,tl:.56}})};
S.Elateridae=M=>{beetle(M,{l:1.4,R:.3,fl:.55,q:.38,pk:.38,el:pm("#3a2a1e",[["striae","rgba(10,6,4,.5)",6],["dots","#8a7a6a",40,.008,0,1,.45,4],["seam"]]),pl:.5,pR:.3,ppk:.7,pr:pm("#3a2a1e",[["spots","#1a1210",[[.18,.4,.07,.1]]],["ring","#efe8d8",.18,.4,.08,.015]]),hd:"#2a1e16",hl:.18,hR:.2,legC:"#2a1e16",
  ant:"saw",antO:{len:.5},legO:{fl:.32,tl:.42}})};
S.Staphylinidae=M=>{const r=beetle(M,{l:.55,R:.42,fl:.5,q:.3,pk:.5,el:gl("#121214",80),pl:.38,pR:.36,ppk:.5,pr:gl("#121214",90),hd:gl("#121214",90),hl:.3,hR:.24,mand:"#121214",legC:"#161618",ant:"club",antC:"#e8742a",antO:{len:.5},legO:{fl:.42,tl:.55,spines:3,spL:.05}});
  const g=M.body;blob(g,.8,.3,-.72,.26,pm("#1a1a1c",[["rings","#2a2a2e",5,0,1,.02]]),{segs:5,ridge:.12,flat:.55,q:.4,pk:.5,tilt:-.08})};
S.Copestylum=M=>{fly(M,{ts:1.05,th:mt("#1e2230","#a8b8e8"),thFur:[.02,"#c8c8d0",2],al:1.0,aR:.28,af:.6,apk:.45,ab:pm("#1a1c28",[["spots","#e8ecf2",[[.16,.3,.08,.05],[.16,.55,.07,.05],[.14,.78,.06,.04]]],["stripe","#3a4060",.04]],{gloss:80,spec:0xaabbee}),hd:"#2a2e3a",face:"#e8e4c0",eye:"#7a3a1a",eK:1,leg:"#1a1c28",wp:"smoky",wo:{tint:"rgba(70,60,50,.45)"},wl:.95})};
S.Gelastocoridae=M=>{const r=hem(M,{l:.95,R:.5,fl:.55,q:.32,pk:.5,wing:pm("#6a5a44",[["mottle","#3a2e22",30,.04,5],["mottle","#a8946e",16,.03,2]]),pn:pm("#7a684e",[["mottle","#3a2e22",14,.05,7]]),pR:.52,pW:1.3,scW:.2,scL:.32,hd:"#6a5a44",hl:.18,hR:.2,eye:"#c8b890",eR:.11,antL:.05,leg:pm("#6a5a44",[["bands","#3a2e22",3,0,1,.35]])});
  const R=rng(9);for(let i=0;i<14;i++)ell(r.g,.04,.03,.04,"#8a7656",(R()-.5)*.6,r.y+.2,-.5+R()*.8,{thin:1})};
S.Gerridae=M=>{const g=M.body,y=.42;blob(g,1.1,.1,-.05,y,pm("#2a2620",[["stripe","#8a8270",.03],["belly","#d8d0c0",.2]]),{flat:.7,q:.5,pk:.55});blob(g,.22,.09,.55,y+.01,"#2a2620",{q:.5});cEyes(g,.09,y+.03,.58,.05,"#5a4a3a",{dx:.9,dz:.4,pr:.42});
  ants(g,"thread",[.03,y+.04,.66],{len:.45,c:"#2a2620",r:.012,spread:.3,up:.2});
  [[.3,.55,.5,.9,.6],[.02,1.6,1.7,.1,.06],[-.1,1.3,1.4,-.5,.04]].forEach(([z,fl,tl,yaw,el],i)=>mir(s=>{const pv=new T.Group();pv.position.set(s*.07,y-.03,z);g.add(pv);const d=V(s*Math.cos(yaw),0,Math.sin(yaw));const k=d.clone().multiplyScalar(fl*.45);k.y=i?.12:.08;const f=d.clone().multiplyScalar(fl);f.y=-y+.02;
    seg(pv,V(),k,.022,.018,"#2a2620");seg(pv,k,f,.016,.008,"#3a342c");if(i)ell(pv,.06,.004,.06,new T.MeshBasicMaterial({color:0x9fc8e0,transparent:true,opacity:.5}),f.x,-y+.01,f.z,{ol:false});pv.userData={s,ph:i*PI};M.legs.push(pv)}))};
S.Membracidae=M=>{const r=hem(M,{l:1.0,R:.3,fl:.7,q:.45,pk:.55,wing:pm("#4a5a2a",[["dots","#c8d870",20,.012,0,1,.45,4]]),pn:"#5a6a2e",pR:.32,scut:false,hd:"#5a6a2e",hl:.18,hR:.18,eye:"#c84a2a",eR:.06,antL:.08,leg:"#6a7a3a"});
  const g=r.g;const h=blob(g,1.1,.16,-.05,r.y+.22,pm("#5a6a2e",[["band","#e8d860",.2,.32],["dots","#2a3418",20,.012,0,1,.45,8]]),{flat:1.2,q:.4,pk:.35,tilt:-.15});const horn=blob(g,.36,.06,.4,r.y+.46,"#5a6a2e",{q:.5,pk:.3,tilt:-.9})};
S.Megachilidae=M=>{bee(M,{tR:.3,th:pm("#2a2620",[]),thFur:[.04,"#c8b898",3],al:.85,aR:.3,ab:pm("#1e1a16",[["bands","#efe2c0",5,.12,1,.15]]),abFur:[.02,"#e8dcc0",2],hd:"#1e1a16",hR:.27,face:null,eye:"#2a2420",leg:"#2a2620",wl:.85,wp:"smoky",wo:{tint:"rgba(90,80,70,.35)"}});
  const g=M.body;ell(g,.24,.06,.36,tn("#f0a830"),0,.22,-.42,{fur:[.03,"#f0b840",3]})};
S.Scoliidae=M=>{wasp(M,{th:"#141414",thFur:[.035,"#2a2a2a",3],pet:.04,al:1.0,aR:.3,ab:pm("#141414",[["band","#d83a1a",0,.28],["band","#f2c83a",.42,.52],["band","#f2c83a",.6,.68]]),abFur:[.03,"#2a2a2a",3],hd:"#141414",hR:.22,eye:"#2a2020",leg:"#141414",wp:"dusky",wl:1.0,antL:.35,legO:{fl:.36,tl:.45,spines:3,spL:.04}})};
S.Sesiidae=M=>{lep(M,{moth:1,pat:"clear",bc:"#141414",th:pm("#141414",[["stripe","#f2c83a",.04,0,1,.2]]),ab:pm("#141414",[["bands","#f2c83a",4,.15,.95,.25]]),al:.9,aR:.13,tk:1.05,fur:[.02,null,2],abFur:[.02,null,2],fw:"narrow",hw:"narrow",fl:.85,hl:.6,fwid:.8,hwid:.7,eye:"#2a2420",ant:"club",antC:"#141414",antO:{len:.35},fo:{sweep:1.35,rest:-.08,fsweep:.2},ho:{sweep:1.25,rest:-.1},wf:44})};
S.Amelidae=M=>{const g=M.body,y=.36,c="#9a8a6a",d="#6a5a44";blob(g,.85,.15,-.42,y,pm(c,[["rings","rgba(60,40,20,.4)",6,0,1,.01],["dots",d,12,.015,0,1,.4,3]]),{segs:6,ridge:.05,pk:.55,q:.55,flat:.95,tilt:.05});
  blob(g,.4,.12,-.12,y+.08,pm("#b0a080",[["dots",d,8,.015,0,1,.3,2]]),{flat:.3,q:.6,pk:.6});blob(g,.25,.11,.12,y+.02,c,{q:.5});
  segB(g,V(0,y+.02,.2),V(0,y+.22,.6),.065,c,{q:.35,pk:.4,thin:1});blob(g,.14,.11,.7,y+.28,c,{wide:1.5,flat:.95,q:.5,tilt:.5});cEyes(g,.15,y+.32,.7,.065,"#c8b890",{dx:.9,dz:.4,pr:.38});
  ants(g,"thread",[.04,y+.36,.76],{len:.45,c:d,r:.01,spread:.4,up:.4});
  mir(s=>{const a=V(s*.05,y+.18,.54),k=V(s*.1,y+.02,.68),f=V(s*.11,y+.26,.86),t=V(s*.1,y+.08,.74);seg(g,a,k,.035,.03,c);segB(g,k,f,.05,c,{q:.5,thin:1});seg(g,f,t,.024,.012,d)});
  legs(M,g,{y:y-.04,zs:[.08,-.06],w:.08,fl:.4,tl:.55,el:.6,r:.02,m:pm(c,[["bands",d,3,0,1,.3]]),yaws:[.35,-.7]})};
S.Oecanthidae=M=>{const r=orth(M,{al:.95,aR:.17,ab:pm("#c8e0a0",[["stripe","#a8c880",.04]]),pn:"#c8e0a0",pR:.19,hd:pm("#d8e8b0",[["spots","#2a2a1a",[[.1,.3,.02,.04]]]]),hdTilt:-.2,eye:"#8aa060",leg:"#c8e0a0",fem:"#c8e0a0",tib:"#b8d090",antL:1.4,antC:"#c8d8a8",antO:{back:1.45,up:.3,spread:.2},jumpO:{L:1.2,fR:.08}});
  const g=r.g;mir(s=>{const w=blob(g,1.25,.24,-.32,r.y+.19,pm("rgba(220,240,200,1)",[["rings","#b8d090",9,0,1,.006],["stripe","#b8d090",.02]]),{x:s*.12,flat:.12,q:.6,pk:.6,roll:-s*.25});w.material.transparent=true;w.material.opacity=.75})};
S.Tettigoniidae=M=>{const r=orth(M,{al:.9,aR:.2,ab:"#7ab04a",pn:pm("#7ab04a",[["stripe","#a8d070",.03,0,1,.22]]),pR:.22,hd:"#8ac05a",hdTilt:-.7,eye:"#c8b870",leg:"#7ab04a",fem:"#8ac05a",tib:"#7ab04a",antL:1.6,antC:"#8ab060",antO:{back:1.45,up:.32,spread:.22},jumpO:{L:1.5,kh:.36,fR:.08}});
  const g=r.g;mir(s=>{const w=blob(g,1.6,.3,-.38,r.y+.26,pm("#86c050",[["rings","#5e9a34",9,0,1,.006],["stripe","#5e9a34",.012,0,1,.0],["stripe","#5e9a34",.008,0,1,.2]]),{x:s*.1,flat:.1,q:.55,pk:.55,roll:-s*1.35,yaw:-s*.02})})};
const BYTYPE={orbweaver:"Argiope",spider:"Lycosidae",jumper:"Phidippus",tarantula:"Theraphosidae",mite:"Aceria",scorpion:"Vaejovidae",springtail:"Collembola",termite:"Isoptera",beetle:"Carabidae",ladybug:"Coccinellidae",weevil:"Curculionidae",firefly:"Lampyridae",scarab:"Scarabaeidae",longhorn:"Meloidae",
  fly:"Dolichopodidae",beefly:"Bombyliidae",hoverfly:"Syrphidae",cranefly:"Tipuloidea",midge:"Tipuloidea",waterbug:"Belostomatidae",strider:"Reduviidae",hopper:"Cicadellidae",cicada:"Cicadidae",truebug:"Coreidae",aphid:"Dactylopiidae",shieldbug:"Pentatomidae",
  bee:"Apidae",bumble:"Bombus",wasp:"Vespidae",gallwasp:"Andricus",ant:"Formicidae",velvet:"Mutillidae",sawfly:"Tenthredinidae",moth:"Noctuidae",butterfly:"Vanessa",sphinx:"Sphingidae",mantis:"Mantidae",lacewing:"Chrysopidae",mayfly:"Chrysopidae",
  dragonfly:"Libellulidae",damselfly:"Coenagrionidae",grasshopper:"Acrididae",cricket:"Rhaphidophoridae",isopod:"Trichoniscidae",roach:"Pentatomidae",centipede:"Trichoniscidae",harvestman:"Theridiidae",tiny:"Carabidae"};
/* ---------- assemble, fit and animate ---------- */
const FLY=new Set(["butterfly","moth","sphinx","bee","bumble","wasp","fly","hoverfly","beefly","dragonfly","damselfly","cranefly","midge","lacewing","mayfly","sawfly","gallwasp"]);
function make(type,key,opt){opt=opt||{};const M={root:new T.Group(),body:new T.Group(),legs:[],wings:[],type};M.root.add(M.body);
  const spec=S[key]||S[BYTYPE[type]]||S.Carabidae;
  try{spec(M)}catch(e){console.warn("model",key,e);dispose(M.body);M.body=new T.Group();M.root.add(M.body);M.legs=[];M.wings=[];M.prop=null;S.Carabidae(M)}
  anim(M,0,{});M.root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(M.body);const sz=box.getSize(V());const L=Math.max(sz.z,sz.x*.85,sz.y*1.25);const k=2/L;M.body.scale.setScalar(k);
  M.off=V(-(box.min.x+box.max.x)/2*k,0,-(box.min.z+box.max.z)/2*k);M.body.position.copy(M.off);
  if(opt.props&&M.prop){const p=new T.Group();M.prop(p);M.body.add(p)}
  M.flier=FLY.has(type);M.anim=(t,st)=>anim(M,t,st||{});return M}
function anim(M,t,st){const mv=!!st.moving,fl=!!st.flying;
  for(const L of M.legs){const u=L.userData,ph=u.ph;if(u.hop){L.rotation.set(mv?Math.sin(t*14+ph)*.05:0,0,0);continue}
    if(fl){L.rotation.y=0;L.rotation.z=u.s*.3}else if(mv){L.rotation.y=Math.sin(t*14+ph)*.3;L.rotation.z=u.s*Math.max(0,Math.cos(t*14+ph))*.16}else{L.rotation.y=Math.sin(t*1.3+ph)*.02;L.rotation.z=0}}
  for(const W of M.wings){const u=W.userData;let a,sw=u.sweep;if(fl){a=u.open+(Math.sin(t*u.f+u.ph)*.5+.5)*u.amp;sw=u.fsweep}else if(st.display){a=(u.disp==null?u.rest:u.disp)+Math.sin(t*2.2)*.025;if(u.dsweep!=null)sw=u.dsweep}else a=u.rest+Math.sin(t*2.2)*.02;
    W.rotation.z=u.s*a;u.me.rotation.y=u.s*sw}
  if(M.tail)M.tail.rotation.x=Math.sin(t*1.6)*.05+(mv?Math.sin(t*9)*.04:0);
  if(M.wig)M.wig.rotation.y=Math.sin(t*(mv?6:1.5))*(mv?.12:.04);
  if(M.off)M.body.position.y=M.off.y+(fl?Math.sin(t*6)*.06:mv?Math.abs(Math.sin(t*14))*.02:Math.sin(t*2)*.008)}
/* ---------- renderers ---------- */
function lights(scene){scene.add(new T.HemisphereLight(0xfffbe8,0x4a5a3a,1.7));const d=new T.DirectionalLight(0xffffff,2.0);d.position.set(3,6,4);scene.add(d);const r=new T.DirectionalLight(0xbfe0ff,.8);r.position.set(-4,2,-3);scene.add(r)}
let snapR=null,snapS,snapC;
function snapInit(){snapR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});snapR.setPixelRatio(1);snapR.outputColorSpace=T.SRGBColorSpace;snapS=new T.Scene();lights(snapS);
  snapC=new T.PerspectiveCamera(30,1,.1,50);snapC.position.set(3.0,2.9,3.9);snapC.lookAt(0,.3,0)}
const ICON={};
function icon(type,key,size){const k=type+"|"+key+"|"+size;if(ICON[k])return ICON[k];if(!snapR)snapInit();const px=Math.min(256,size*2);snapR.setSize(px,px,false);
  const M=make(type,key,{props:size>=90});anim(M,0,{display:true});M.root.rotation.y=-.35;snapS.add(M.root);
  const sh=shadow();snapS.add(sh);snapR.setClearColor(0,0);snapR.clear();snapR.render(snapS,snapC);const url=snapR.domElement.toDataURL("image/png");snapS.remove(M.root);snapS.remove(sh);dispose(M.root);return ICON[k]=url}
let SHT=null;function shadow(){if(!SHT)SHT=cTex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,"rgba(0,0,0,.45)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,64,64)});
  const m=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.MeshBasicMaterial({map:SHT,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.005;return m}
function dispose(o){o.traverse(x=>{if(x.geometry&&!x.geometry.userData.shared&&x.geometry!==SPH)x.geometry.dispose();const m=x.material;if(m&&m.userData&&m.userData.own){if(m.map)m.map.dispose();m.dispose()}})}
/* live scene for the catch minigame: screen point -> ground point */
function Stage(canvas){const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=T.SRGBColorSpace;const S=new T.Scene();lights(S);
  const cam=new T.PerspectiveCamera(38,1,.1,100);cam.position.set(0,6.2,7.4);cam.lookAt(0,0,0);let M=null,sh=null,yaw=0,last=null;const ray=new T.Raycaster();const pl=new T.Plane(V(0,1,0),0);const tmp=V();
  function size(w,h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();this.w=w;this.h=h}
  function set(type,key,scale){if(M){S.remove(M.root);dispose(M.root)}if(sh)S.remove(sh);M=make(type,key);M.root.scale.setScalar(scale||1);S.add(M.root);sh=shadow();sh.scale.setScalar(scale||1);S.add(sh);last=null;yaw=0;return M}
  function ground(x,y,h){ray.setFromCamera({x:x/this.w*2-1,y:-(y/this.h)*2+1},cam);pl.constant=-h;return ray.ray.intersectPlane(pl,tmp)?tmp.clone():null}
  function frame(sx,sy,lift,t,st){if(!M)return;const p=this.ground(sx,sy,lift);if(p){M.root.position.copy(p);sh.position.set(p.x,.005,p.z);const k=Math.max(.35,1-lift*.12);sh.scale.setScalar(k*(M.root.scale.x));
      if(last){const dx=p.x-last.x,dz=p.z-last.z;if(dx*dx+dz*dz>1e-5){const ty=Math.atan2(dx,dz);let d=ty-yaw;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;yaw+=d*.2}}last=p.clone()}
    M.root.rotation.y=yaw;M.anim(t,st);r.render(S,cam)}
  function clear(){if(M){S.remove(M.root);dispose(M.root);M=null}if(sh){S.remove(sh);sh=null}r.clear()}
  return {size,set,ground,frame,clear,r,S,cam}}
/* turntable viewer for cards */
let VW=null;
function viewer(el,type,key){if(!VW){const c=document.createElement("canvas");const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=T.SRGBColorSpace;const S=new T.Scene();lights(S);
    const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,2.7,5.6);cam.lookAt(0,.4,0);VW={c,r,S,cam,M:null,sh:shadow(),raf:0};S.add(VW.sh)}
  if(VW.M){VW.S.remove(VW.M.root);dispose(VW.M.root)}VW.M=make(type,key,{props:true});VW.S.add(VW.M.root);el.appendChild(VW.c);VW.c.className="view3d";cancelAnimationFrame(VW.raf);let t0=performance.now(),drag=null,rot=-.6,spin=.5;
  VW.c.onpointerdown=e=>{drag=e.clientX;spin=0;VW.c.setPointerCapture(e.pointerId)};VW.c.onpointermove=e=>{if(drag!=null){rot+=(e.clientX-drag)*.012;drag=e.clientX}};VW.c.onpointerup=()=>{drag=null;spin=.35};
  const loop=ts=>{if(!VW.c.isConnected){return}const w=el.clientWidth,h=el.clientHeight;if(VW.c.width!==Math.round(w*VW.r.getPixelRatio())){VW.r.setSize(w,h,false);VW.cam.aspect=w/h;VW.cam.updateProjectionMatrix()}
    const t=(ts-t0)/1000;rot+=spin*.016;VW.M.root.rotation.y=rot;VW.M.anim(t,{display:true,flying:VW.M.flier&&Math.sin(t*.6)>.5,moving:!VW.M.flier&&Math.sin(t*.8)>.4});VW.r.render(VW.S,VW.cam);VW.raf=requestAnimationFrame(loop)};VW.raf=requestAnimationFrame(loop)}
try{const c=document.createElement("canvas");if(!(c.getContext("webgl2")||c.getContext("webgl")))throw 0;NC3D.ok=true}catch(e){NC3D.ok=false}
Object.assign(NC3D,{make,icon,Stage,viewer,specs:Object.keys(S)});
NC3D.kit={T,V,PI,mir,rng,grad,tn,gl,bs,dbl,MAT,own,cTex,pm,paint,mesh,blob,ell,seg,tube,lathe,wingGeo,WS,shadow,dispose,lights,OL,OLT,SPH};
})();
