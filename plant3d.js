/* Native Catch: stylized toon 3D models of the native host plants and fungi.
   Every host gets a model built from its growth form (tree, shrub, wildflower, grass, rush, cactus, vine,
   water plant, capped mushroom, bracket, crust, puffball, mildew), tuned by family, genus and name:
   leaf shape and color, bark, flower type and color, berries, acorns and so on. */
(function(){"use strict";
const N=window.NC3D;if(!N||!N.kit)return;const K=N.kit,T=K.T,V=K.V,PI=Math.PI;
const {tn,gl,cTex,mesh,ell,seg,tube,wingGeo,WS,dispose,lights,grad}=K;
Object.assign(WS,{
 lance:[[0,0],[.25,.07],[.6,.08],[.9,.04],[1,0],[.9,-.04],[.6,-.08],[.25,-.07]],
 heart:[[0,0],[.08,.3],[.35,.44],[.7,.3],[1,0],[.7,-.3],[.35,-.44],[.08,-.3]],
 lobed:[[0,0],[.05,.2],[.3,.5],[.4,.28],[.75,.45],[.62,.15],[1,0],[.62,-.15],[.75,-.45],[.4,-.28],[.3,-.5],[.05,-.2]],
 round:[[0,0],[.15,.3],[.5,.42],[.85,.3],[1,0],[.85,-.3],[.5,-.42],[.15,-.3]],
 holly:[[0,0],[.15,.18],[.3,.3],[.45,.22],[.6,.3],[.75,.2],[.88,.22],[1,0],[.88,-.22],[.75,-.2],[.6,-.3],[.45,-.22],[.3,-.3],[.15,-.18]],
 needle:[[0,0],[.5,.03],[1,0],[.5,-.03]],
 arrow:[[0,0],[-.28,.42],[.08,.28],[.55,.3],[1,0],[.55,-.3],[.08,-.28],[-.28,-.42]],
 petal:[[0,0],[.3,.2],[.75,.25],[1,.1],[1,-.1],[.75,-.25],[.3,-.2]],
 fan:[[0,0],[.55,.62],[.8,.4],[1,0],[.8,-.4],[.55,-.62]],
 frond:[[0,0],[.3,.05],[.7,.06],[1,0],[.7,-.06],[.3,-.05]]
});
const rnd=s=>{let a=(s>>>0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const C=(c,k)=>new T.Color(c).multiplyScalar(k).getStyle();
const MIX=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k).getStyle();
const MC={};const cache=(k,f)=>MC[k]||(MC[k]=f());
/* leaf material: midrib, side veins, darker margins */
function leafM(c,o){o=o||"";return cache("lf"+c+o,()=>{const t=cTex(64,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,C(c,.72));g.addColorStop(.5,MIX(c,"#fff6c8",.12));g.addColorStop(1,C(c,.72));x.fillStyle=g;x.fillRect(0,0,64,64);
    x.strokeStyle=MIX(c,"#fff6c8",.45);x.lineWidth=2.2;x.beginPath();x.moveTo(0,32);x.lineTo(64,32);x.stroke();x.lineWidth=1.2;for(let i=1;i<6;i++){x.beginPath();x.moveTo(i*10,32);x.lineTo(i*10+12,10);x.moveTo(i*10,32);x.lineTo(i*10+12,54);x.stroke()}
    if(o==="powder"){x.fillStyle="rgba(250,250,245,.85)";const R=rnd(9);for(let i=0;i<40;i++){x.beginPath();x.arc(R()*64,R()*64,2+R()*6,0,7);x.fill()}}
    if(o==="fuzz"){x.fillStyle="rgba(240,240,230,.35)";x.fillRect(0,0,64,64)}});
  return new T.MeshToonMaterial({map:t,gradientMap:grad,side:T.DoubleSide})})}
const flat=c=>cache("fl"+c,()=>new T.MeshToonMaterial({color:c,gradientMap:grad,side:T.DoubleSide}));
function barkM(c,kind){return cache("bk"+c+kind,()=>{const t=cTex(128,128,x=>{x.fillStyle=c;x.fillRect(0,0,128,128);const R=rnd(c.length*7+kind.length);
  if(kind==="mottle"){for(let i=0;i<34;i++){x.fillStyle=["#f2efe4","#d8d3bd","#b9b59c","#e7e0c8"][i%4];x.beginPath();x.ellipse(R()*128,R()*128,8+R()*18,6+R()*12,R()*3,0,7);x.fill()}}
  else if(kind==="ring"){x.fillStyle=C(c,.75);for(let y=0;y<128;y+=10)x.fillRect(0,y,128,3)}
  else if(kind==="smooth"){x.fillStyle=C(c,.85);for(let i=0;i<20;i++)x.fillRect(R()*128,R()*128,14,2)}
  else{x.strokeStyle=C(c,.62);x.lineWidth=3;for(let i=0;i<16;i++){const u=R()*128;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+8,40,u-8,80,u+4,128);x.stroke()}x.strokeStyle=C(c,1.18);x.lineWidth=1;for(let i=0;i<10;i++){const u=R()*128;x.beginPath();x.moveTo(u,0);x.lineTo(u+3,128);x.stroke()}}});
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,3);return new T.MeshToonMaterial({map:t,gradientMap:grad})})}
function lumpy(r,seed){const g=new T.IcosahedronGeometry(1,2);const p=g.attributes.position,R=rnd(seed);const v=V();const m={};
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.x.toFixed(3)+v.y.toFixed(3)+v.z.toFixed(3);if(m[k]==null)m[k]=.86+R()*.24;v.multiplyScalar(m[k]);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
/* one leaf card pointing out from p (yaw around y, pitch up/down, w = width scale) */
function leaf(par,shape,m,len,p,yaw,pitch,w,roll){const g=new T.Group();g.position.copy(p);g.rotation.y=yaw;const me=new T.Mesh(wingGeo(shape),m);me.scale.set(len,1,len*(w||1));me.rotation.z=pitch||0;me.rotation.x=roll||0;g.add(me);par.add(g);return g}
/* clump of foliage: a lumpy toon blob with leaf cards poking out of its surface */
function clump(par,c,p,r,o){o=o||{};const R=o.R||Math.random;const g=lumpy(1,(o.seed||1)+Math.floor(p.x*97+p.y*31));g.scale(r,r*(o.sy||.78),r);const me=mesh(par,g,tn(C(c,.92)));me.position.copy(p);
  const n=o.n==null?Math.round(10+r*26):o.n,lm=leafM(c,o.lo);for(let i=0;i<n;i++){const a=R()*PI*2,e=(R()*.9-.15);const d=V(Math.cos(a)*Math.cos(e),Math.sin(e)*(o.sy||.78),Math.sin(a)*Math.cos(e));
    leaf(par,o.shape||"leaf",lm,(o.ll||.22)*(.8+R()*.4),V().copy(p).addScaledVector(d,r*.92),Math.atan2(-d.z,d.x)+(R()-.5)*.6,e*.8+(o.droop||0)+(R()-.5)*.5,o.lw||1)}return me}
function berries(par,c,p,n,r,R,spread){const m=gl(c,90);for(let i=0;i<n;i++){const a=R()*PI*2,d=R()*(spread||r*2.2);ell(par,r,r,r,m,p.x+Math.cos(a)*d,p.y-R()*r*2,p.z+Math.sin(a)*d,{thin:1})}}
/* ---------- flower heads ---------- */
function head(par,f,p,R,s){s=(s||1)*(f.s||1);const c=f.c,cc=f.cc||"#e8b52a";const k=f.k;
  if(k==="daisy"){const n=f.n||12;for(let i=0;i<n;i++)leaf(par,"petal",flat(c),.14*s,p,i/n*PI*2,.18,f.w||.55);ell(par,.055*s,.035*s,.055*s,tn(cc),p.x,p.y+.012,p.z,{thin:1});return}
  if(k==="cup"){const n=f.n||5;for(let i=0;i<n;i++)leaf(par,f.sh||"round",flat(c),.11*s,p,i/n*PI*2+R(),.85,.9);ell(par,.03*s,.03*s,.03*s,tn(cc),p.x,p.y+.03*s,p.z,{ol:false});return}
  if(k==="star"){for(let i=0;i<5;i++)leaf(par,"petal",flat(c),.08*s,p,i/5*PI*2,-.15,.6);seg(par,p,V(p.x,p.y+.06*s,p.z),.025*s,.005,tn(cc),{ol:false});return}
  if(k==="spike"){const L=(f.L||.4)*s,n=f.n||7;for(let i=0;i<n;i++){const t=i/n,q=V(p.x,p.y+t*L,p.z),r=(.05*(1-t*.6))*s;if(f.whorl){for(let j=0;j<5;j++){const a=j/5*PI*2+i;ell(par,r*.7,r*.55,r*.7,tn(i%2?c:C(c,.85)),q.x+Math.cos(a)*r,q.y,q.z+Math.sin(a)*r,{thin:1,ol:false})}ell(par,r*.6,r*.3,r*.6,tn(f.cal||"#6f7f4a"),q.x,q.y-.01,q.z,{ol:false})}
      else for(let j=0;j<3;j++){const a=j/3*PI*2+i*1.1;ell(par,r,r*.8,r,tn(j?c:C(c,.82)),q.x+Math.cos(a)*r*.8,q.y,q.z+Math.sin(a)*r*.8,{thin:1})}}return}
  if(k==="umbel"){const n=f.n||14,r=(f.r||.11)*s;for(let i=0;i<n;i++){const a=R()*PI*2,d=Math.sqrt(R())*r;ell(par,.024*s,.02*s,.024*s,tn(i%3?c:C(c,.86)),p.x+Math.cos(a)*d,p.y+(f.dome?Math.cos(d/r*1.3)*r*.5:0)+R()*.01,p.z+Math.sin(a)*d,{ol:false})}ell(par,r*.8,.015*s,r*.8,tn(C(c,.55)),p.x,p.y-.02*s,p.z,{ol:false});return}
  if(k==="tube"){const n=f.n||4;for(let i=0;i<n;i++){const a=i/n*PI*2+R(),e=V(Math.cos(a)*.12*s,.05*s,Math.sin(a)*.12*s).add(p);seg(par,p,e,.012*s,.032*s,tn(c),{thin:1});ell(par,.035*s,.02*s,.035*s,tn(C(c,1.1)),e.x,e.y,e.z,{ol:false})}return}
  if(k==="trumpet"){const g=new T.LatheGeometry([[0,0],[.025,.02],[.04,.16],[.12,.26],[.14,.27]].map(q=>new T.Vector2(q[0]*s,q[1]*s)),14);const me=mesh(par,g,flat(c),{thin:1});me.position.copy(p);me.rotation.z=f.tilt==null?.9:f.tilt;me.rotation.y=R()*6;return}
  if(k==="coil"){const pts=[];for(let i=0;i<=10;i++){const a=i/10*PI*1.4;pts.push([p.x+Math.sin(a)*.1*s*(1-i/22),p.y+(1-Math.cos(a))*.08*s,p.z])}tube(par,pts,.014*s,.008*s,tn("#6f8a46"),{ol:false});for(let i=0;i<=10;i+=1){const q=pts[i];ell(par,.028*s,.024*s,.028*s,tn(c),q[0],q[1]+.022*s,q[2]+.01,{ol:false})}return}
  if(k==="ball"){ell(par,.07*s,.06*s,.07*s,tn(f.base||"#6f8a46"),p.x,p.y,p.z,{thin:1});const n=f.n||18;for(let i=0;i<n;i++){const a=R()*PI*2,e=R()*1.2+.2;ell(par,.02*s,.02*s,.02*s,tn(c),p.x+Math.cos(a)*Math.cos(e)*.07*s,p.y+Math.sin(e)*.07*s+.02*s,p.z+Math.sin(a)*Math.cos(e)*.07*s,{ol:false})}return}
  if(k==="plume"){for(let i=0;i<9;i++){const t=i/8;const q=V(p.x+t*.16*s,p.y+Math.sin(t*2.2)*.12*s,p.z);ell(par,.04*s*(1-t*.4),.03*s,.04*s,tn(i%2?c:C(c,.86)),q.x,q.y,q.z,{thin:1})}return}
  if(k==="pea"){for(let i=0;i<(f.n||4);i++){const a=i/(f.n||4)*PI*2+R();const q=V(p.x+Math.cos(a)*.05*s,p.y+.02*s,p.z+Math.sin(a)*.05*s);ell(par,.035*s,.04*s,.03*s,tn(c),q.x,q.y,q.z,{thin:1});leaf(par,"round",flat(cc),.06*s,q,a,1.2,.9)}return}
  if(k==="seed"){ell(par,.03*s,.09*s,.03*s,tn(c),p.x,p.y+.05*s,p.z,{thin:1});return}
}
/* ---------- growth forms ---------- */
function tree(P,o,R){const h=o.h||1.3,tr=o.tr||.11,bm=barkM(o.bark||"#6b5038",o.bk||"rough");const trunks=o.multi||1;const tops=[];
  for(let t=0;t<trunks;t++){const a=t/trunks*PI*2+R(),off=trunks>1?.12:0,lean=(o.lean||.08)+(trunks>1?.18:0);const top=V(Math.cos(a)*(off+lean),h,Math.sin(a)*(off+lean));
    tube(P,[[Math.cos(a)*off,0,Math.sin(a)*off],[Math.cos(a)*(off+lean*.4)+(R()-.5)*.08,h*.5,Math.sin(a)*(off+lean*.4)],[top.x,top.y,top.z]],tr*(trunks>1?.75:1),tr*.55,bm);tops.push(top)}
  for(let i=0;i<4;i++){const a=i/4*PI*2+R();seg(P,V(0,.05,0),V(Math.cos(a)*tr*2.2,0,Math.sin(a)*tr*2.2),tr*.8,tr*.25,bm,{thin:1})}
  const cr=o.cr||.42,sp=o.spread||.5,nb=o.nb||4,cy=h+cr*(o.cyk==null?.35:o.cyk);const cl=[];
  for(const top of tops){cl.push(V(top.x,cy,top.z));for(let i=0;i<nb;i++){const a=i/nb*PI*2+R()*.8,d=sp*(.7+R()*.4);const q=V(top.x+Math.cos(a)*d,cy-cr*(o.drop||.25)*(.5+R()),top.z+Math.sin(a)*d);seg(P,V(top.x*.6,h*.82,top.z*.6),q,tr*.45,tr*.18,bm,{thin:1});cl.push(q)}}
  const lp={shape:o.leaf||"leaf",ll:o.ll||.2,lw:o.lw,R,seed:o.seed,sy:o.sy,droop:o.droop,lo:o.lo};
  for(const q of cl)clump(P,o.lc||"#5f8a3c",q,cr*(.72+R()*.3),Object.assign({},lp));
  if(o.fruit){const f=o.fruit;for(let i=0;i<(f.n||6);i++){const q=cl[1+(i%(cl.length-1))]||cl[0];const a=R()*PI*2;const fp=V(q.x+Math.cos(a)*cr*.7,q.y-cr*.45-R()*.1,q.z+Math.sin(a)*cr*.7);
    if(f.k==="acorn"){ell(P,.04,.055,.04,tn("#8a6a32"),fp.x,fp.y-.03,fp.z,{thin:1});ell(P,.046,.03,.046,tn("#6a5030"),fp.x,fp.y+.005,fp.z,{thin:1})}
    else if(f.k==="ball"){seg(P,V(fp.x,fp.y+.14,fp.z),fp,.006,.006,tn("#6b5a3a"),{ol:false});ell(P,.055,.055,.055,tn("#8a6a3a"),fp.x,fp.y,fp.z,{thin:1})}
    else if(f.k==="catkin"){seg(P,V(fp.x,fp.y+.02,fp.z),V(fp.x+.02,fp.y-.12,fp.z),.025,.018,tn(f.c||"#c9c08a"),{thin:1})}
    else if(f.k==="samara"){leaf(P,"petal",flat(f.c||"#b9a35c"),.1,fp,R()*6,-.8,.5)}
    else if(f.k==="nut"){ell(P,.06,.06,.06,tn("#5f7a36"),fp.x,fp.y,fp.z,{thin:1})}
    else berries(P,f.c,fp,f.m||5,f.r||.025,R)}}
  if(o.flowers){for(let i=0;i<(o.flowers.n||6);i++){const q=cl[i%cl.length];const a=R()*PI*2,e=R()*.9;head(P,o.flowers,V(q.x+Math.cos(a)*cr*.85*Math.cos(e),q.y+Math.sin(e)*cr*.7,q.z+Math.sin(a)*cr*.85*Math.cos(e)),R,1)}}}
function conifer(P,o,R){const h=o.h||1.6,bm=barkM(o.bark||"#6a4a32","rough");tube(P,[[0,0,0],[0,h*.5,0],[0,h,0]],.1,.04,bm);
  if(o.col){for(let i=0;i<4;i++){const y=h*.25+i*h*.2;clump(P,o.lc,V((R()-.5)*.06,y,(R()-.5)*.06),.34-i*.05,{R,n:10,shape:"needle",ll:.12,sy:1.3})}return}
  const n=o.tiers||5;for(let i=0;i<n;i++){const t=i/n,r=.55*(1-t*.8),y=h*.25+t*h*.8;const g=new T.ConeGeometry(r,.4,10,1,false);const pp=g.attributes.position,v=V();for(let k=0;k<pp.count;k++){v.fromBufferAttribute(pp,k);if(v.y<0){const a=Math.atan2(v.z,v.x);v.y-=Math.sin(a*5)*.04+.02;pp.setXYZ(k,v.x,v.y,v.z)}}g.computeVertexNormals();
    const me=mesh(P,g,tn(C(o.lc,.9+t*.15)));me.position.set(0,y,0);me.rotation.y=R()*6}
  if(o.cones)for(let i=0;i<4;i++){const a=R()*6;ell(P,.04,.08,.04,tn("#8a6236"),Math.cos(a)*.25,h*.45+R()*.4,Math.sin(a)*.25,{thin:1})}}
function palm(P,o,R){const h=o.h||1.8;tube(P,[[0,0,0],[.06,h*.5,0],[0,h,0]],.13,.1,barkM("#8a7354","ring"));const sk=new T.CylinderGeometry(.2,.17,.5,12,1,true);const me=mesh(P,sk,tn("#b49a68"));me.position.set(0,h-.25,0);
  for(let i=0;i<12;i++){const a=i/12*PI*2+R()*.2;const g=new T.Group();g.position.set(0,h,0);g.rotation.y=a;seg(g,V(0,0,0),V(.4,.1,0),.018,.012,tn("#7a8a46"),{ol:false});leaf(g,"fan",leafM("#7a9a52"),.85,V(.38,.1,0),0,-.35+R()*.35,1.1);P.add(g)}}
function shrub(P,o,R){const n=o.ns||6,h=o.h||.8,stem=o.stem||"#6a5034",cr=o.cr||.26,tips=[];const sm=o.stemM||tn(stem);
  for(let i=0;i<n;i++){const a=i/n*PI*2+R()*.7,d=(o.w||.45)*(.55+R()*.5),th=h*(.7+R()*.35);const tip=V(Math.cos(a)*d,th,Math.sin(a)*d);
    tube(P,[[Math.cos(a)*.04,0,Math.sin(a)*.04],[Math.cos(a)*d*.45+(R()-.5)*.1,th*.5,Math.sin(a)*d*.45],[tip.x,tip.y,tip.z]],o.sr||.035,.012,sm,{ts:8});tips.push(tip)}
  if(!o.noClump)for(const t of tips)clump(P,o.lc,V(t.x*.85,t.y-cr*.25,t.z*.85),cr*(.75+R()*.35),{R,shape:o.leaf||"leaf",ll:o.ll||.15,lw:o.lw,sy:o.sy,lo:o.lo,n:o.nl});
  else for(const t of tips){for(let j=0;j<(o.nl||7);j++){const q=V().lerpVectors(V(t.x*.4,t.y*.5,t.z*.4),t,.5+j/14);leaf(P,o.leaf||"round",leafM(o.lc,o.lo),o.ll||.12,q,R()*6,.3+R()*.4,o.lw)}}
  if(o.flowers){const f=o.flowers;for(let i=0;i<(f.n||tips.length);i++){const t=tips[i%tips.length];const q=V(t.x*(.8+R()*.25)+(R()-.5)*.12,t.y+cr*.35+R()*.06,t.z*(.8+R()*.25)+(R()-.5)*.12);if(f.stalk)seg(P,V(q.x,q.y-.15,q.z),q,.008,.006,tn("#6f7f4a"),{ol:false});head(P,f,q,R,f.hs||1)}}
  if(o.fruit)for(let i=0;i<(o.fruit.n||4);i++){const t=tips[i%tips.length];berries(P,o.fruit.c,V(t.x*1.2+(R()-.5)*.1,t.y+cr*.15,t.z*1.2+(R()-.5)*.1),o.fruit.m||6,o.fruit.r||.024,R,.08)}}
function herb(P,o,R){const h=o.h||.6,lc=o.lc||"#6f9a46",lm=leafM(lc,o.lo);const nb=o.nb==null?7:o.nb;
  for(let i=0;i<nb;i++)leaf(P,o.leaf||"leaf",lm,(o.ll||.2)*(.8+R()*.4),V(0,.02,0),i/nb*PI*2+R()*.4,.35+R()*.25,o.lw);
  const ns=o.ns||3,f=o.flowers;for(let i=0;i<ns;i++){const a=i/ns*PI*2+R(),d=(o.w||.12)*(.5+R()),th=h*(.65+R()*.45);const tip=V(Math.cos(a)*d,th,Math.sin(a)*d);
    tube(P,[[0,0,0],[Math.cos(a)*d*.3,th*.5,Math.sin(a)*d*.3],[tip.x,tip.y,tip.z]],.014,.008,tn(o.stem||"#5f8040"),{ts:6,ol:false});
    for(let j=1;j<=(o.sl==null?2:o.sl);j++){const q=V().lerpVectors(V(),tip,j/((o.sl||2)+1.4));leaf(P,o.sleaf||o.leaf||"leaf",lm,(o.ll||.2)*.6,q,R()*6,.2,o.lw)}
    if(f){head(P,f,tip,R,1);if(f.more)for(let j=0;j<f.more;j++){const q=V().lerpVectors(V(),tip,.7+j*.08).add(V((R()-.5)*.12,0,(R()-.5)*.12));seg(P,V().lerpVectors(V(),tip,.6),q,.006,.005,tn("#5f8040"),{ol:false});head(P,f,q,R,.75)}}}
  if(o.fruit)berries(P,o.fruit.c,V(0,h*.55,0),o.fruit.m||6,o.fruit.r||.03,R,.15)}
function grass(P,o,R){const n=o.n||26,h=o.h||.7,c=o.lc||"#8aa456";for(let i=0;i<n;i++){const a=R()*PI*2,lean=.15+R()*.35,L=h*(.55+R()*.5);const e=V(Math.cos(a)*lean*L,L,Math.sin(a)*lean*L);
    tube(P,[[Math.cos(a)*.03,0,Math.sin(a)*.03],[e.x*.35,L*.55,e.z*.35],[e.x,e.y,e.z]],.016,.002,tn(i%3?c:C(c,.82)),{ts:5,ol:false})}
  for(let i=0;i<(o.ns||5);i++){const a=R()*PI*2,L=h*(1.05+R()*.4)*(o.tall||1);const e=V(Math.cos(a)*L*.2,L,Math.sin(a)*L*.2);tube(P,[[0,0,0],[e.x*.3,L*.6,e.z*.3],[e.x,e.y,e.z]],.009,.005,tn(o.sc||"#b8a66a"),{ts:5,ol:false});
    if(o.awn){for(let j=0;j<5;j++)seg(P,V(e.x,e.y-j*.05,e.z),V(e.x+(R()-.5)*.25,e.y-j*.05-.12,e.z+(R()-.5)*.25),.006,.002,tn(o.awn),{ol:false})}
    else for(let j=0;j<6;j++)ell(P,.022,.05,.022,tn(j%2?o.sc||"#c4b276":C(o.sc||"#c4b276",.85)),e.x+(R()-.5)*.05,e.y-j*.045,e.z+(R()-.5)*.05,{thin:1,ol:j%2===0})}}
function rush(P,o,R){const n=o.n||18,h=o.h||1,c=o.lc||"#4f7a3a";for(let i=0;i<n;i++){const a=R()*PI*2,d=R()*.12,L=h*(.7+R()*.4);const lean=o.strap?.25:.08;
    if(o.strap)leaf(P,"lance",leafM(c),L,V(Math.cos(a)*d,0,Math.sin(a)*d),a,1.25+R()*.2,.4);
    else tube(P,[[Math.cos(a)*d,0,Math.sin(a)*d],[Math.cos(a)*(d+lean*L*.5),L*.6,Math.sin(a)*(d+lean*L*.5)],[Math.cos(a)*(d+lean*L),L,Math.sin(a)*(d+lean*L)]],.016,.006,tn(i%3?c:C(c,.85)),{ts:5,ol:false})}
  for(let i=0;i<(o.heads||4);i++){const a=R()*PI*2,L=h*(o.cat?1.05:.75)*(.85+R()*.25),q=V(Math.cos(a)*.08,L,Math.sin(a)*.08);
    if(o.cat){seg(P,V(q.x,0,q.z),V(q.x,L+.12,q.z),.012,.008,tn("#6f8a46"),{ol:false});const g=K.lathe(.28,.055,{q:.25});const me=mesh(P,g,tn("#6a4426"));me.rotation.x=PI/2;me.position.set(q.x,L-.06,q.z)}
    else for(let j=0;j<5;j++)ell(P,.026,.04,.026,tn(o.hc||"#8a6a3a"),q.x+(R()-.5)*.08,q.y+(R()-.5)*.06,q.z+(R()-.5)*.08,{thin:1})}}
function cactus(P,o,R){const m=cache("pad"+o.lc,()=>{const t=cTex(128,128,x=>{x.fillStyle=o.lc;x.fillRect(0,0,128,128);const RR=rnd(5);for(let i=0;i<46;i++){const u=RR()*128,v=RR()*128;x.fillStyle="#f3e7b8";x.beginPath();x.arc(u,v,3,0,7);x.fill();x.strokeStyle="#fbf4da";x.lineWidth=1;x.beginPath();x.moveTo(u,v);x.lineTo(u+6,v-7);x.moveTo(u,v);x.lineTo(u-6,v-6);x.stroke()}});return new T.MeshToonMaterial({map:t,gradientMap:grad})});
  const pads=[[0,.32,0,0,0,1],[.2,.66,.02,.4,.3,.8],[-.18,.62,-.03,-.45,1.2,.75],[.32,.95,.03,.7,.6,.6],[-.05,.92,.05,-.1,2.2,.62]];const tops=[];
  for(const [x,y,z,rz,ry,s] of pads){const me=mesh(P,new T.SphereGeometry(1,18,12),m);me.scale.set(.22*s,.3*s,.07*s);me.position.set(x,y,z);me.rotation.set(0,ry,rz);tops.push(V(x-Math.sin(rz)*.3*s,y+Math.cos(rz)*.3*s,z))}
  for(let i=1;i<tops.length;i++){const q=tops[i];if(R()<.8){ell(P,.04,.06,.04,tn(o.fc||"#a8245a"),q.x,q.y+.02,q.z,{thin:1})}else head(P,{k:"cup",c:"#f2c63c",cc:"#c97a2a",n:8,sh:"petal"},q,R,.9)}}
function vine(P,o,R){const bm=barkM("#8a6a46","rough");seg(P,V(-.5,0,0),V(-.5,.9,0),.05,.05,bm);seg(P,V(.5,0,0),V(.5,.9,0),.05,.05,bm);seg(P,V(-.56,.8,0),V(.56,.8,0),.035,.035,bm);
  const lm=leafM(o.lc||"#5f8a3c");for(let s=0;s<3;s++){const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push([-.5+t,.8+Math.sin(t*PI*2+s)*.07-(s*.18)*Math.sin(t*PI),(s-1)*.08])}tube(P,pts,.014,.01,tn("#6f6a3a"),{ts:12,ol:false});
    for(let i=1;i<8;i++){const q=pts[i];leaf(P,o.leaf||"heart",lm,o.ll||.2,V(q[0],q[1],q[2]),R()*6,-.6+R()*.5,1)}}
  for(let i=0;i<(o.n||3);i++){const q=V(-.3+i*.3+(R()-.5)*.1,.62,(R()-.5)*.2);if(o.grape){for(let j=0;j<10;j++)ell(P,.03,.03,.03,gl(o.grape,90),q.x+(R()-.5)*.07,q.y-j*.018,q.z+(R()-.5)*.07,{thin:1})}
    else if(o.gourd){ell(P,.08,.08,.08,tn(o.gourd),q.x,q.y-.06,q.z,{thin:1})}else if(o.spiky){ell(P,.06,.09,.06,tn("#8fae58"),q.x,q.y-.08,q.z,{thin:1});for(let j=0;j<12;j++){const a=R()*6;seg(P,V(q.x,q.y-.08+(R()-.5)*.1,q.z),V(q.x+Math.cos(a)*.1,q.y-.08+(R()-.5)*.14,q.z+Math.sin(a)*.1),.006,.001,tn("#d8e4a8"),{ol:false})}}
    if(o.flowers)head(P,o.flowers,V(q.x,.88,q.z),R,.9)}}
function water(P,o,R){const g=new T.CircleGeometry(.85,28);g.rotateX(-PI/2);const me=new T.Mesh(g,gl("#5f9fb2",120));me.position.y=.01;P.add(me);const rimg=new T.TorusGeometry(.85,.05,6,28);rimg.rotateX(PI/2);const rm=mesh(P,rimg,tn("#7a6a4a"),{thin:1});rm.position.y=.01;
  if(o.duck){for(let i=0;i<70;i++){const a=R()*PI*2,d=Math.sqrt(R())*.75;ell(P,.035,.006,.03,tn(i%2?"#7fbf3a":"#6aaa30"),Math.cos(a)*d,.02,Math.sin(a)*d,{ol:false})}}
  else{for(let i=0;i<7;i++){const a=R()*PI*2,d=R()*.4,q=V(Math.cos(a)*d,.5+R()*.25,Math.sin(a)*d);seg(P,V(q.x*.5,0,q.z*.5),q,.014,.01,tn("#5f8a3c"),{ol:false});leaf(P,o.leaf||"arrow",leafM(o.lc||"#5f9a40"),.28,q,R()*6,.25,.9)}
    for(let i=0;i<3;i++){const a=R()*6,q=V(Math.cos(a)*.3,.78+R()*.1,Math.sin(a)*.3);seg(P,V(q.x*.4,0,q.z*.4),q,.01,.008,tn("#5f8a3c"),{ol:false});head(P,o.flowers||{k:"cup",c:"#f7f5ee",cc:"#e8c33a",n:3},q,R,.8)}}}
/* ---------- fungi ---------- */
function logSub(P,R,c){const m=barkM(c||"#6e5236","rough");const g=new T.CylinderGeometry(.22,.24,1.6,14);g.rotateZ(PI/2);const me=mesh(P,g,m);me.position.set(0,.2,0);
  const ring=cache("ringtex",()=>new T.MeshToonMaterial({map:cTex(64,64,x=>{x.fillStyle="#d8b98a";x.fillRect(0,0,64,64);x.strokeStyle="#a9844e";x.lineWidth=2;for(let r=4;r<32;r+=5){x.beginPath();x.arc(32,32,r,0,7);x.stroke()}}),gradientMap:grad}));
  for(const s of[-1,1]){const d=new T.CircleGeometry(.215,14);const dm=new T.Mesh(d,ring);dm.position.set(s*.801,.2,0);dm.rotation.y=s*PI/2;P.add(dm)}
  for(let i=0;i<6;i++){const a=R()*6;ell(P,.05,.03,.05,tn("#4f7a3a"),(R()-.5)*1.2,.2+Math.cos(a)*.22,Math.sin(a)*.22,{ol:false})}return me}
function capTex(c,o){return cache("cap"+c+JSON.stringify(o||{}),()=>new T.MeshToonMaterial({gradientMap:grad,map:cTex(128,128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,o.top||C(c,.8));g.addColorStop(.55,c);g.addColorStop(1,o.edge||MIX(c,"#fff",.2));x.fillStyle=g;x.fillRect(0,0,128,128);const R=rnd(3);
    if(o.patch){x.fillStyle=o.patch;for(let i=0;i<20;i++){x.beginPath();x.ellipse(R()*128,R()*90,4+R()*7,3+R()*5,R()*3,0,7);x.fill()}}
    if(o.scale){x.fillStyle=o.scale;for(let i=0;i<60;i++){const u=R()*128,v=R()*120;x.beginPath();x.moveTo(u,v);x.lineTo(u+5,v+9);x.lineTo(u-5,v+9);x.fill()}}
    if(o.stri){x.strokeStyle=o.stri;x.lineWidth=1.5;for(let i=0;i<40;i++){x.beginPath();x.moveTo(i*3.2,40);x.lineTo(i*3.2,128);x.stroke()}}
    if(o.ink){x.fillStyle="#2a2624";x.fillRect(0,108,128,20)}})}))}
const CAPS={dome:[[0,1],[.45,.96],[.8,.78],[1,.45],[1.02,.3],[.9,.28]],flat:[[0,1],[.5,.97],[.9,.82],[1.05,.6],[1,.52],[.9,.55]],bell:[[0,1],[.35,.98],[.62,.85],[.82,.55],[.95,.15],[.98,0],[.88,.02]],
  cone:[[0,1.1],[.3,.9],[.6,.6],[.85,.25],[.9,.12],[.8,.12]],funnel:[[0,.62],[.4,.72],[.8,.9],[1.05,.95],[1.08,.88],[.9,.8]],shaggy:[[0,1.6],[.42,1.55],[.6,1.3],[.62,.6],[.6,.05],[.5,.02]],
  umbo:[[0,1.08],[.18,1.02],[.4,.9],[.8,.82],[1.05,.6],[1.02,.52],[.9,.55]],navel:[[0,.82],[.3,.88],[.7,.98],[1,.9],[1,.82],[.9,.8]]};
function mush(P,o,R){const n=o.n||1;if(o.sub==="log")logSub(P,R);if(o.sub==="chips"){for(let i=0;i<40;i++){const me=new T.Mesh(new T.BoxGeometry(.12,.02,.05),tn(i%2?"#b08452":"#9a7044"));me.position.set((R()-.5)*1.2,.01+R()*.02,(R()-.5)*1.2);me.rotation.y=R()*6;P.add(me)}}
  for(let i=0;i<n;i++){const a=i/n*PI*2+R(),d=n>1?(.12+R()*.25)*(o.spread||1):0;const s=(o.s||1)*(i?(.55+R()*.4):1);const base=V(Math.cos(a)*d,o.sub==="log"?.4:0,Math.sin(a)*d);const sh=(o.sh||.45)*s;
    const stem=tube(P,[[base.x,base.y,base.z],[base.x+(R()-.5)*.04,base.y+sh*.5,base.z],[base.x+(R()-.5)*.05,base.y+sh,base.z+(R()-.5)*.04]],(o.sw||.07)*s*(o.bulb?1.4:1),(o.sw||.07)*s*.8,tn(o.stem||"#efe8d8"),{ts:6});
    const cw=(o.cw||.32)*s,prof=CAPS[o.cap||"dome"].map(p=>new T.Vector2(p[0]*cw,p[1]*cw*(o.ch||.7)));const g=new T.LatheGeometry(prof.slice().reverse(),22);const me=mesh(P,g,capTex(o.c,o.tex||{}));me.position.set(base.x,base.y+sh-cw*.25,base.z);me.rotation.set((R()-.5)*.25,R()*6,(R()-.5)*.25);
    const gd=new T.CircleGeometry(cw*.98,20);gd.rotateX(PI/2);const gm=new T.Mesh(gd,cache("gill"+(o.gill||"#e8d9c0"),()=>new T.MeshToonMaterial({gradientMap:grad,side:T.DoubleSide,map:cTex(64,64,x=>{x.fillStyle=o.gill||"#e8d9c0";x.fillRect(0,0,64,64);x.strokeStyle=C(o.gill||"#e8d9c0",.7);x.lineWidth=1;for(let k=0;k<40;k++){const a=k/40*PI*2;x.beginPath();x.moveTo(32,32);x.lineTo(32+Math.cos(a)*32,32+Math.sin(a)*32);x.stroke()}})})));
    gm.position.set(0,prof[prof.length-1].y-.004,0);me.add(gm);
    if(o.ring){const rg=new T.TorusGeometry((o.sw||.07)*s*1.1,.015*s,6,16);rg.rotateX(PI/2);const rm=mesh(P,rg,tn("#f3eee0"),{thin:1});rm.position.set(base.x,base.y+sh*.72,base.z)}
    if(o.volva)ell(P,(o.sw||.07)*s*1.8,.06*s,(o.sw||.07)*s*1.8,tn("#f0ece2"),base.x,base.y+.03,base.z,{thin:1})}
  if(o.grass)for(let i=0;i<14;i++){const a=R()*6,d=.3+R()*.5,L=.15+R()*.2;tube(P,[[Math.cos(a)*d,0,Math.sin(a)*d],[Math.cos(a)*(d+.03),L*.6,Math.sin(a)*d],[Math.cos(a)*(d+.07),L,Math.sin(a)*(d+.04)]],.012,.002,tn("#7fa24c"),{ts:4,ol:false})}}
function zoneTex(cs,o){o=o||{};return cache("zone"+cs.join()+JSON.stringify(o),()=>new T.MeshToonMaterial({gradientMap:grad,map:cTex(128,128,x=>{const n=o.n||cs.length*3;for(let i=n;i>0;i--){x.fillStyle=cs[i%cs.length];x.beginPath();x.arc(64,0,i/n*128,0,PI);x.fill()}if(o.rim){x.strokeStyle=o.rim;x.lineWidth=7;x.beginPath();x.arc(64,0,124,0,PI);x.stroke()}
  if(o.hair){x.strokeStyle="rgba(255,255,255,.25)";x.lineWidth=1;const R=rnd(4);for(let i=0;i<120;i++){const a=R()*PI,r=R()*124;x.beginPath();x.moveTo(64+Math.cos(a)*r,Math.sin(a)*r);x.lineTo(64+Math.cos(a)*(r+5),Math.sin(a)*(r+5));x.stroke()}}})}))}
function shelfGeo(r,t){const g=new T.CylinderGeometry(r,r,t,22,1,false,-PI/2,PI);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++){uv.setXY(i,.5+p.getX(i)/(2*r),Math.max(0,p.getZ(i))/r)}return g}
function bracket(P,o,R){logSub(P,R,o.log);const n=o.n||5;for(let i=0;i<n;i++){const t=(i/(n-1||1)-.5)*1.1,s=(o.s||1)*(.65+R()*.5),r=.2*s;const me=mesh(P,shelfGeo(r,(o.th||.05)*s),o.zm,{thin:1});me.position.set(t,.24+(i%2)*.12+(o.stack?(i%3)*.1:0),.2);me.rotation.set(-.05+(R()-.5)*.15,0,(R()-.5)*.3);
    const u=new T.Mesh(shelfGeo(r*.96,.004),tn(o.under||"#efe4cc"));u.position.y=-(o.th||.05)*s/2-.003;me.add(u)}
  if(o.both)for(let i=0;i<3;i++){const me=mesh(P,shelfGeo(.16,.04),o.zm,{thin:1});me.position.set(-.5+i*.45,.3,-.2);me.rotation.y=PI}}
function crust(P,o,R){logSub(P,R,o.log);for(let i=0;i<(o.n||7);i++){const g=new T.CircleGeometry(.12+R()*.12,12);const p=g.attributes.position;for(let k=1;k<p.count;k++){const f=.8+R()*.35;p.setXY(k,p.getX(k)*f,p.getY(k)*f)}
    const me=new T.Mesh(g,cache("crust"+o.c,()=>new T.MeshToonMaterial({gradientMap:grad,side:T.DoubleSide,map:cTex(64,64,x=>{x.fillStyle=o.c;x.fillRect(0,0,64,64);const RR=rnd(6);x.fillStyle=o.c2||C(o.c,.8);for(let j=0;j<30;j++){x.beginPath();x.arc(RR()*64,RR()*64,2+RR()*4,0,7);x.fill()}})})));
    const a=-.2+R()*1.6,x=(R()-.5)*1.3;me.position.set(x,.2+Math.sin(a)*.232,Math.cos(a)*.232);me.lookAt(x,.2+Math.sin(a)*2,Math.cos(a)*2);P.add(me)}}
function puff(P,o,R){if(o.stilt){for(let i=0;i<(o.n||3);i++){const a=i*2.1+R(),d=i?.25:0,s=i?.7:1;const b=V(Math.cos(a)*d,0,Math.sin(a)*d);tube(P,[[b.x,0,b.z],[b.x+.02,.4*s,b.z],[b.x,.8*s,b.z]],.04*s,.03*s,barkM("#8a7656","rough"),{ts:6});ell(P,.13*s,.09*s,.13*s,tn("#9a8064"),b.x,.85*s,b.z)}return}
  const m=cache("puffm",()=>new T.MeshToonMaterial({gradientMap:grad,map:cTex(64,64,x=>{x.fillStyle="#f4f0e4";x.fillRect(0,0,64,64);const RR=rnd(2);x.fillStyle="#dcd4bf";for(let j=0;j<40;j++){x.beginPath();x.arc(RR()*64,RR()*64,1.5+RR()*2.5,0,7);x.fill()}})}));
  for(let i=0;i<(o.n||1);i++){const s=i?.45:1,a=i*2.4,d=i?.55:0;const me=mesh(P,K.SPH.clone(),m);me.scale.set(.45*s,.36*s,.45*s);me.position.set(Math.cos(a)*d,.33*s,Math.sin(a)*d)}
  for(let i=0;i<12;i++){const a=R()*6,d=.45+R()*.4,L=.12+R()*.2;tube(P,[[Math.cos(a)*d,0,Math.sin(a)*d],[Math.cos(a)*d,L*.6,Math.sin(a)*d+.02],[Math.cos(a)*(d+.06),L,Math.sin(a)*d]],.012,.002,tn("#8fae58"),{ts:4,ol:false})}}
function mildew(P,o,R){const lm=leafM(o.lc||"#6f9a46","powder");tube(P,[[0,0,0],[.03,.25,0],[0,.5,0]],.03,.015,tn("#5f8040"),{ts:6});for(let i=0;i<7;i++){const y=.08+i*.065;leaf(P,o.leaf||"leaf",lm,(o.ll||.32)*1.5*(1-i*.08),V(0,y,0),i*2.4,.25-i*.03,(o.lw||1)*1.3)}}
function broom(P,o,R){const bm=barkM("#5e4632","rough");tube(P,[[-.7,.2,0],[0,.35,0],[.6,.5,.1]],.07,.04,bm);const c=V(.05,.5,0);for(let i=0;i<60;i++){const a=R()*6,e=R()*1.4-.2;const q=V(c.x+Math.cos(a)*Math.cos(e)*.32,c.y+Math.sin(e)*.3,c.z+Math.sin(a)*Math.cos(e)*.32);seg(P,c,q,.01,.005,tn("#6e5a3e"),{ol:false});if(i%2)leaf(P,"holly",leafM("#8a9a5a","powder"),.07,q,R()*6,.2)}
  for(let i=0;i<10;i++){const t=-.6+i*.13;leaf(P,"holly",leafM("#3f5f2c"),.14,V(t,.27+t*.15,0),R()*6,.3)}}
/* ---------- host recipes ---------- */
const NAMES={};
function recipe(id){const a=window.NC_DATA&&NC_DATA.S[id];if(!a)return {form:"herb",lc:"#6f9a46"};const n=a[0].toLowerCase(),f=a[4]||"",g=a[5]||"",kind=a[2];const has=w=>n.includes(w);
  if(kind==="f"){
    if(f==="Erysiphaceae")return has("broom")?{form:"broom"}:{form:"mildew",lc:has("plane")?"#7fa04a":has("oak")?"#3f5f2c":"#6f9a46",leaf:has("plane")?"lobed":has("clover")?"round":"leaf"};
    if(has("puffball")&&f==="Battarreaceae")return {form:"puff",stilt:1};
    if(has("puffball"))return {form:"puff",n:2};
    if(has("chip cherries"))return {form:"mush",sub:"chips",n:7,s:.25,c:"#c8402a",cap:"dome",stem:"#e8c0a0"};
    if(has("crust")||has("giraffe")||has("spreading tooth")||has("netted"))return {form:"crust",c:has("giraffe")?"#d9a85a":has("ochre")?"#d9a24a":has("hairy")?"#e6c36a":"#e8dcc0",c2:has("giraffe")?"#8a5a2a":null};
    if(has("sulphur"))return {form:"bracket",stack:1,n:6,s:1.1,th:.07,zm:zoneTex(["#f28a1a","#f7b41e","#f9c74a"],{rim:"#ffd94a"}),under:"#f7e05a"};
    if(has("turkey"))return {form:"bracket",n:7,s:.85,th:.025,zm:zoneTex(["#6a4a36","#c9b088","#3e4a62","#e9ddc0","#8a6a4a"],{n:10,rim:"#f4ecd8",hair:1}),both:1};
    if(g==="Ganoderma"||has("artist")||has("resinous")||has("brownflesh"))return {form:"bracket",n:3,s:1.5,th:.12,zm:zoneTex(has("artist")?["#5a4232","#7a5a3e"]:["#7a2a1a","#a8482a","#c9682a"],{rim:"#f4ead6"}),under:"#f4ecdc"};
    if(has("purplepore"))return {form:"bracket",n:8,s:.7,th:.02,zm:zoneTex(["#d8d0c0","#bfb6a6"],{hair:1}),under:"#8a5aa8"};
    if(has("bracket")||has("polypore")||has("trametes")||has("rosette"))return {form:"bracket",n:6,s:.85,th:.04,zm:zoneTex(has("mustard")?["#c99a2a","#e0b83a"]:has("smoky")?["#8a8278","#c4bcae"]:has("rosette")?["#e8c8bc","#f2e0d6"]:has("shaggy")?["#8a5a2a","#b07a3a"]:has("deer")?["#b08a5a","#d4b88a"]:["#c8c2b0","#e4dece"],{hair:1,rim:"#f2ecdc"}),under:has("purple")?"#8a5aa8":"#efe4cc"};
    if(has("shaggy mane"))return {form:"mush",n:3,cap:"shaggy",c:"#f4f0e6",tex:{scale:"#c9b48e",ink:1,top:"#c9a66a"},sh:.2,sw:.05,cw:.2,ch:1,gill:"#3a3230",grass:1};
    if(has("inkcap")||has("mica")||has("brittlestem")||has("conecap")||g==="Coprinellus")return {form:"mush",n:6,cap:has("conecap")?"cone":"bell",c:has("mica")?"#c98a4a":has("brittle")?"#d8c8b0":has("pleated")?"#c9b8a0":"#bfa48a",tex:{stri:"rgba(80,60,40,.35)"},s:.55,sh:.6,sw:.035,cw:.2,ch:1,gill:"#5a4a40",spread:.8,sub:has("mica")?"log":null};
    if(has("amanita"))return {form:"mush",n:2,cap:"dome",c:"#f2eee4",tex:{patch:"#fffdf8"},ring:1,volva:1,bulb:1,sh:.5,cw:.36,gill:"#fbf8f2"};
    if(has("parasol"))return {form:"mush",n:3,cap:"umbo",c:"#f2df3a",tex:{scale:"#d6b820",top:"#c9a51a"},ring:1,sh:.7,sw:.04,cw:.3,gill:"#f6ec9a"};
    if(has("jack"))return {form:"mush",n:7,cap:"funnel",c:"#e8761a",tex:{top:"#d0601a"},stem:"#e8862a",gill:"#f0922a",sh:.45,spread:.6};
    if(has("milkcap"))return {form:"mush",n:2,cap:"funnel",c:"#e8a62a",tex:{top:"#d48a1a"},gill:"#f4dca0",sh:.32,cw:.36};
    if(has("blewit"))return {form:"mush",n:3,cap:"flat",c:"#9a7ab0",tex:{top:"#7a5a8a"},stem:"#b49ac4",gill:"#c8b0d8",sh:.3,cw:.38};
    if(has("brownit"))return {form:"mush",n:3,cap:"flat",c:"#9a7a5a",gill:"#c8aa88",stem:"#bba48a",sh:.3,cw:.36};
    if(has("splitgill"))return {form:"bracket",n:9,s:.45,th:.02,zm:zoneTex(["#e8e4dc","#d8d2c6"],{hair:1}),under:"#cbb8a8"};
    if(has("navel"))return {form:"mush",n:5,cap:"navel",c:"#f0956a",s:.45,sh:.5,sw:.03,gill:"#f4b090",spread:.6,grass:1};
    if(has("agaricus")||has("meadow"))return {form:"mush",n:2,cap:"dome",c:has("meadow")?"#f4f0e8":"#d8c6a8",tex:{scale:has("meadow")?null:"#a8865a"},ring:1,gill:"#a85a6a",sh:.32,sw:.09,cw:.38,grass:1};
    if(has("fieldcap"))return {form:"mush",n:4,cap:"dome",c:has("yellow")?"#f2d23a":"#d8c89a",gill:"#8a6a4a",sh:.45,sw:.04,cw:.24,grass:1,spread:.8};
    return {form:"mush",n:4,cap:"umbo",c:"#b08a62",gill:"#8a6a5a",sh:.45,sw:.045,cw:.25,grass:1}}
  const R=x=>x;
  /* trees */
  if(f==="Fagaceae"){if(has("scrub"))return {form:"shrub",lc:"#4f6e34",leaf:"holly",ll:.12,ns:7,h:.9,cr:.26,fruit:{c:"#8a6a32",n:3,m:2,r:.035}};
    const valley=has("valley");return {form:"tree",lc:valley?"#6d8f3e":"#3f5f2c",leaf:valley?"oak":"holly",ll:valley?.22:.16,bark:valley?"#6e6a62":"#5a4a3c",h:1.1,tr:.15,cr:.42,spread:.62,nb:5,fruit:{k:"acorn",n:8}}}
  if(f==="Platanaceae")return {form:"tree",lc:"#7fa04a",leaf:"lobed",ll:.26,bark:"#cfc8b0",bk:"mottle",h:1.35,tr:.12,lean:.22,cr:.4,fruit:{k:"ball",n:6}};
  if(g==="Salix")return {form:"tree",multi:3,lc:"#86a258",leaf:"lance",ll:.24,lw:.9,bark:"#5e5242",h:1,tr:.08,cr:.34,spread:.35,nb:2,sy:1.1,droop:-.4,fruit:{k:"catkin",n:5,c:"#d8d29a"}};
  if(g==="Populus")return {form:"tree",lc:"#8cb04a",leaf:"heart",ll:.2,bark:"#8a8070",h:1.6,tr:.13,cr:.36,spread:.38,nb:4,sy:1.15,fruit:{k:"catkin",n:4,c:"#f0ece0"}};
  if(f==="Oleaceae")return {form:"tree",lc:"#6f9a46",leaf:"leaf",ll:.18,bark:"#7a6e5e",h:1.3,tr:.1,cr:.38,fruit:{k:"samara",n:8}};
  if(f==="Juglandaceae")return {form:"tree",lc:"#6a9440",leaf:"lance",ll:.2,bark:"#4a3c30",h:1.1,tr:.13,cr:.44,spread:.6,fruit:{k:"nut",n:6}};
  if(f==="Betulaceae")return {form:"tree",lc:"#5f8a3c",leaf:"round",ll:.18,bark:"#9a948a",bk:"smooth",h:1.5,tr:.1,cr:.36,sy:1.1,fruit:{k:"catkin",n:5,c:"#7a5a3a"}};
  if(f==="Sapindaceae"){if(has("buckeye"))return {form:"tree",lc:"#7aa648",leaf:"lance",ll:.22,bark:"#a8a49a",bk:"smooth",h:.8,tr:.12,cr:.42,spread:.6,flowers:{k:"spike",c:"#f8f2ea",L:.3,n:8,s:1.1}};
    return {form:"tree",lc:has("box")?"#86ae52":"#77a24a",leaf:"lobed",ll:.24,bark:"#7a6e5e",h:1.3,tr:.1,cr:.4,fruit:{k:"samara",n:8,c:"#c9b46a"}}}
  if(f==="Viburnaceae")return {form:"tree",multi:2,lc:"#6f9442",leaf:"lance",ll:.18,bark:"#8a7a62",h:.8,tr:.07,cr:.36,flowers:{k:"umbel",c:"#f4ecc0",n:20,r:.13},fruit:{c:"#4a5a8a",n:4,m:10,r:.022}};
  if(f==="Pinaceae")return {form:"conifer",lc:"#3f6a3a",h:1.7,cones:1};
  if(f==="Cupressaceae")return has("cedar")?{form:"conifer",lc:"#4f7a3e",h:1.6,tiers:6}:{form:"conifer",lc:has("juniper")?"#7a9a6a":"#3f6a42",h:1.3,col:1};
  if(f==="Arecaceae")return {form:"palm"};
  /* shrubs */
  if(f==="Anacardiaceae")return {form:"shrub",lc:"#4f7a3a",leaf:"leaf",ll:.18,h:1,cr:.3,w:.5,flowers:{k:"umbel",c:has("sugar")?"#f2c8d0":"#f4f0e0",n:6,r:.08},fruit:has("sugar")?{c:"#b8405a",n:3}:null};
  if(has("chamise"))return {form:"shrub",lc:"#5d7440",leaf:"needle",ll:.1,lw:1,h:.95,ns:8,cr:.22,flowers:{k:"umbel",c:"#f6f2e8",n:8,r:.07,dome:1}};
  if(has("toyon"))return {form:"shrub",lc:"#456e33",leaf:"leaf",ll:.18,h:1.05,cr:.3,fruit:{c:"#d8282a",n:6,m:8}};
  if(has("cherry"))return {form:"shrub",lc:"#3f6a2c",leaf:"holly",ll:.15,h:1,cr:.3,fruit:{c:"#7a1a2a",n:4,m:3,r:.04}};
  if(f==="Rhamnaceae"){const cean=g==="Ceanothus";return {form:"shrub",lc:cean?"#3f6430":"#4c7838",leaf:"round",ll:.12,h:.9,cr:.27,flowers:cean?{k:"umbel",c:has("white")||has("hoary")?"#e8eef8":"#7a8ad8",n:7,r:.08,dome:1}:null,fruit:cean?null:{c:has("redberry")?"#c42a2a":"#2a1e1a",n:4,m:4,r:.03}}}
  if(f==="Ericaceae")return {form:"shrub",lc:"#8fa088",leaf:"round",ll:.11,stemM:gl("#8a2a1a",80),sr:.05,h:.9,cr:.26,flowers:{k:"umbel",c:"#f8e2e6",n:6,r:.05},fruit:{c:"#a8542a",n:3,m:5}};
  if(f==="Lamiaceae"){const col=has("black")?"#c9c0e8":has("purple")?"#9a7ad0":has("white")?"#f2f0ff":has("hummingbird")?"#c2306a":"#5a6ad8";const lc=has("white")?"#c3cdbc":has("black")?"#5f7448":"#9aaa8a";
    if(has("chia")||has("hummingbird"))return {form:"herb",lc,ll:.24,h:.6,ns:4,leaf:"leaf",flowers:{k:"spike",whorl:1,c:col,n:5,L:.3}};
    return {form:"shrub",lc,leaf:"leaf",ll:.14,lo:"fuzz",h:.85,cr:.24,flowers:{k:"spike",whorl:1,c:col,n:5,L:.32,stalk:1}}}
  if(f==="Asteraceae"){
    if(has("brittlebush"))return {form:"shrub",lc:"#b9c4a4",leaf:"round",ll:.14,lo:"fuzz",h:.7,cr:.28,flowers:{k:"daisy",c:"#f6c51a",cc:"#d89a18",stalk:1,n:12,hs:1}};
    if(has("coyote")||has("baccharis")||has("mule")||has("desert broom")||has("arrowweed"))return {form:"shrub",lc:has("mule")?"#6a9346":"#5e8a3c",leaf:has("mule")||has("willow")||has("arrow")?"lance":"round",ll:.12,h:has("mule")?1.1:.8,cr:.26,ns:7,flowers:{k:"umbel",c:"#f4f0dc",n:8,r:.06}};
    if(has("sagebrush")||has("wormwood")||has("mugwort")||has("tarragon")||has("bursage")||has("ragweed"))return {form:"shrub",lc:"#a8b49a",leaf:"needle",ll:.1,lo:"fuzz",h:.75,cr:.24,ns:7,flowers:{k:"spike",c:"#c8c49a",n:4,L:.16,s:.6}};
    if(has("goldenbush")||has("rabbitbrush")||has("brickell"))return {form:"shrub",lc:"#6f8f48",leaf:"needle",ll:.1,h:.7,cr:.24,flowers:{k:"umbel",c:"#f2c42a",n:9,r:.06,dome:1}};
    if(has("everlasting")||has("cudweed")||has("rabbit tobacco")||has("cottonbatting"))return {form:"herb",lc:"#b8c0a8",lo:"fuzz",ll:.16,leaf:"lance",h:.5,ns:4,flowers:{k:"umbel",c:"#f4f0e4",n:10,r:.06,dome:1}};
    if(has("yarrow"))return {form:"herb",lc:"#7f9a56",leaf:"needle",ll:.18,h:.55,ns:3,flowers:{k:"umbel",c:has("golden")?"#f4c42a":"#f8f6ee",n:22,r:.11}};
    if(has("goldenrod"))return {form:"herb",lc:"#6f9a46",leaf:"lance",ll:.16,h:.7,ns:4,flowers:{k:"plume",c:"#f2c41a"}};
    if(has("thistle"))return {form:"herb",lc:"#9aa88a",leaf:"holly",ll:.24,lo:"fuzz",h:.75,ns:3,flowers:{k:"ball",c:"#c86ab8",base:"#9aa88a",n:26}};
    if(has("aster")||has("fleabane"))return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.14,h:.55,ns:4,flowers:{k:"daisy",c:has("cliff")||has("california aster")?"#d8c8f0":"#f4dcef",cc:"#f0c42a",n:16,more:2}};
    if(has("tidy"))return {form:"herb",lc:"#7f9a56",leaf:"needle",ll:.16,h:.35,ns:4,flowers:{k:"daisy",c:"#f6d22a",cc:"#e8c84a",n:12}};
    if(has("horseweed")||has("pigweed"))return {form:"herb",lc:"#7f9a56",leaf:"lance",ll:.12,h:.9,ns:2,sl:4,flowers:{k:"umbel",c:"#e8e4c8",n:12,r:.08}};
    return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.16,h:.6,ns:4,flowers:{k:"daisy",c:"#f4c21a",cc:"#b8781a",n:has("sunflower")?16:12,s:has("sunflower")?1.6:1}}}
  if(f==="Malvaceae"){if(has("flannel"))return {form:"shrub",lc:"#7f9a56",leaf:"lobed",lo:"fuzz",ll:.16,h:1,cr:.28,flowers:{k:"cup",c:"#f6c21a",cc:"#e8902a",n:5,hs:1.6}};
    const c=has("apricot")?"#f29a4a":has("alkali")?"#f4ecdc":has("indian")?"#f2b82a":"#f0a8c4";return {form:has("bush")?"shrub":"herb",lc:"#8a9e72",leaf:"lobed",lo:"fuzz",ll:.16,h:.65,cr:.24,ns:4,flowers:{k:"cup",c,cc:"#e8d27a",n:5,more:1,stalk:1}}}
  if(f==="Fabaceae"){if(has("lupine")){const c=has("arroyo")||has("sky")||has("miniature")||has("collared")?"#5a6ad8":has("silver")||has("longleaf")||has("chick")?"#a88ad8":"#7a5ac8";const bush=has("bush")||has("silver");
      return {form:bush?"shrub":"herb",lc:"#7f9a6a",lo:bush?"fuzz":"",leaf:"lance",ll:.14,h:bush?.85:.55,ns:5,cr:.24,flowers:{k:"spike",c,n:8,L:.3,stalk:1}}}
    if(has("indigo")||has("leadplant"))return {form:"shrub",lc:"#6f9446",leaf:"leaf",ll:.1,h:.95,cr:.24,flowers:{k:"spike",c:"#5a2a8a",n:9,L:.25}};
    if(has("deerweed")||has("lotus")||has("trefoil"))return {form:"herb",lc:"#6f9446",leaf:"round",ll:.08,h:.5,ns:6,sl:4,flowers:{k:"pea",c:"#f2c41a",cc:"#e8742a",n:4,more:2}};
    if(has("clover"))return {form:"herb",lc:"#6f9446",leaf:"round",ll:.08,h:.3,ns:5,flowers:{k:"ball",c:has("tomcat")?"#c86aa8":"#f2d24a",n:20}};
    return {form:"herb",lc:"#8a9e72",leaf:"round",ll:.08,h:.45,ns:5,sl:4,flowers:{k:"pea",c:"#f2ecd8",cc:"#c9c0a0",n:5,more:1}}}
  if(f==="Polygonaceae"){if(has("dock"))return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.28,h:.9,ns:2,flowers:{k:"spike",c:"#a8542a",n:10,L:.4}};
    return {form:"shrub",lc:"#7c8f5c",leaf:"needle",ll:.08,h:.6,ns:8,cr:.2,flowers:{k:"umbel",c:has("lace")?"#f4d8e0":has("woolly")?"#f8f4e8":"#f2e8ea",n:14,r:.08,dome:1,stalk:1,hs:1.1}}}
  if(f==="Grossulariaceae")return {form:"shrub",lc:"#6f9a46",leaf:"lobed",ll:.12,h:.8,cr:.24,flowers:{k:"tube",c:"#f2c41a",n:4},fruit:{c:"#d84a2a",n:3,m:4}};
  if(f==="Phrymaceae")return {form:"shrub",lc:"#4f7a3a",leaf:"lance",ll:.12,h:.7,cr:.22,flowers:{k:"cup",c:has("san diego")?"#f2c48a":"#f08a2a",cc:"#f8d66a",n:5,sh:"petal",hs:1.1}};
  if(f==="Boraginaceae"){if(has("yerba santa")||has("poodle"))return {form:"shrub",lc:"#5f7448",leaf:"lance",ll:.2,h:.95,cr:.24,flowers:{k:"umbel",c:"#a88ad8",n:9,r:.07,stalk:1}};
    const c=has("fiddleneck")?"#f29a1a":has("cryptantha")||has("woolly")?"#f8f6ee":has("bluebell")?"#3a6ad8":has("fiesta")?"#5a5ad8":"#a890e0";return {form:"herb",lc:"#7f9a56",lo:"fuzz",leaf:"lance",ll:.16,h:.5,ns:4,flowers:{k:"coil",c}}}
  if(f==="Nyctaginaceae")return {form:"shrub",lc:"#6f9446",leaf:"heart",ll:.1,h:.5,cr:.22,flowers:{k:"trumpet",c:"#e85aa8",tilt:.6,hs:.6}};
  if(f==="Amaranthaceae")return {form:has("saltbush")?"shrub":"herb",lc:"#a9b3a0",leaf:"round",ll:.12,lo:"fuzz",h:.6,cr:.24,ns:4,flowers:{k:"spike",c:"#b8b88a",n:6,L:.2}};
  /* herbs and wildflowers */
  if(f==="Onagraceae"){if(has("fuchsia"))return {form:"herb",lc:"#9aa88a",lo:"fuzz",leaf:"lance",ll:.12,h:.45,ns:5,flowers:{k:"tube",c:"#e83a2a",n:3}};
    if(g==="Clarkia")return {form:"herb",lc:"#7f9a56",leaf:"lance",ll:.14,h:.5,ns:4,flowers:{k:"cup",c:has("speckled")?"#e8a8d8":"#d84ab0",cc:"#f4e8f2",n:4,sh:"petal",more:1}};
    if(has("willowherb"))return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.14,h:.7,ns:3,flowers:{k:"cup",c:"#e88ab8",n:4,s:.6,more:2}};
    return {form:"herb",lc:"#7f9a56",leaf:"lance",ll:.18,h:has("tall")?.85:.4,ns:4,flowers:{k:"cup",c:has("booth")?"#f4ecdc":"#f6d22a",cc:"#e8c03a",n:4,sh:"heart",s:has("tall")?1.4:1}}}
  if(f==="Papaveraceae")return {form:"herb",lc:"#9ab4a4",leaf:"needle",ll:.18,h:.45,ns:4,flowers:{k:"cup",c:"#f5901a",cc:"#f6c43a",n:4,sh:"heart",s:1.3}};
  if(f==="Plantaginaceae"){if(has("plantain"))return {form:"herb",lc:"#7f9a56",lo:"fuzz",leaf:"lance",ll:.18,h:.35,ns:5,sl:0,flowers:{k:"spike",c:"#d8d0a8",n:7,L:.14}};
    return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.18,h:.75,ns:3,flowers:{k:"tube",c:has("scarlet")?"#e83a2a":"#e85aa0",n:5,more:2}}}
  if(f==="Polemoniaceae")return {form:"herb",lc:"#7f9a56",leaf:"needle",ll:.14,h:.5,ns:4,flowers:has("phlox")?{k:"star",c:"#f4c8e0",cc:"#f8f0f4"}:{k:"ball",c:has("bird")?"#b8a8f0":"#8a9af0",base:"#7f9a56"}};
  if(f==="Solanaceae"){if(has("datura"))return {form:"herb",lc:"#5f8040",leaf:"heart",ll:.28,h:.5,ns:3,flowers:{k:"trumpet",c:"#f8f6f2",s:1.4}};
    return {form:"herb",lc:"#5f8a3c",leaf:"leaf",ll:.16,h:.55,ns:4,flowers:{k:"star",c:has("blue")||has("purple")?"#9a7ad8":"#f6f4f0",cc:"#f2c42a",more:1},fruit:{c:has("black")?"#1e1a22":"#e8c84a",m:5}}}
  if(f==="Verbenaceae")return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.14,h:has("frogfruit")?.2:.65,ns:4,flowers:has("frogfruit")?{k:"ball",c:"#f4e0f0",base:"#a8546a"}:{k:"spike",c:"#8a6ad8",n:7,L:.2,more:1}};
  if(f==="Apiaceae")return {form:"herb",lc:"#5f8a3c",leaf:"lobed",ll:.14,h:.4,ns:4,flowers:{k:"umbel",c:has("sanicle")?"#f2d24a":"#f6f2e8",n:16,r:.08}};
  if(f==="Apocynaceae")return {form:"herb",lc:has("woolly")?"#b8c0a8":"#6f9446",lo:has("woolly")?"fuzz":"",leaf:"lance",ll:.2,h:.75,ns:3,sl:3,flowers:{k:"umbel",c:has("woolly")?"#f2e8d0":"#f0c8d8",n:16,r:.1,dome:1}};
  if(f==="Brassicaceae")return {form:"herb",lc:"#6f9446",leaf:"lance",ll:.16,h:.6,ns:4,flowers:{k:"spike",c:has("wallflower")?"#f29a1a":has("cress")||has("pepperweed")?"#f8f6ee":"#f4d22a",n:6,L:.15,more:1}};
  if(f==="Urticaceae")return {form:"herb",lc:"#4f7a3a",leaf:"holly",ll:.18,h:.8,ns:3,sl:4,flowers:{k:"spike",c:"#9aa86a",n:6,L:.15}};
  if(f==="Orobanchaceae")return {form:"herb",lc:"#9a8a7a",leaf:"needle",ll:.12,h:.3,ns:5,flowers:{k:"spike",c:"#c84aa8",n:5,L:.12}};
  if(f==="Convolvulaceae")return {form:"vine",lc:"#5f8a3c",leaf:"arrow",ll:.16,n:3,flowers:{k:"trumpet",c:"#f8f4f8",tilt:.3}};
  if(f==="Cucurbitaceae")return {form:"vine",lc:"#6f9a46",leaf:"lobed",ll:.24,n:3,spiky:has("manroot")||has("cucumber"),gourd:has("gourd")||has("squash")?"#d8c03a":null,flowers:{k:"cup",c:"#f6c21a",cc:"#e89a2a",n:5}};
  if(f==="Vitaceae")return {form:"vine",lc:"#6f9a46",leaf:"lobed",ll:.24,n:3,grape:"#5a3a6a"};
  if(f==="Cactaceae")return {form:"cactus",lc:"#6f9a56"};
  if(f==="Poaceae"){const tall=has("giant")||has("deer");return {form:"grass",h:tall?1:.6,n:tall?36:24,lc:has("salt")?"#8aa07a":"#8aa456",tall:tall?1.25:1,awn:has("needle")?"#b88aa8":null,sc:has("deer")?"#c8b89a":"#c4b276"}}
  if(f==="Typhaceae")return {form:"rush",strap:1,cat:1,h:1.3,lc:"#6a8a46"};
  if(f==="Cyperaceae"||f==="Juncaceae")return {form:"rush",h:has("bulrush")||has("clubrush")?1.2:.7,lc:"#4f7a3a",hc:f==="Juncaceae"?"#8a6a3a":"#7a5a3a",heads:has("flatsedge")?6:4};
  if(f==="Araceae")return {form:"water",duck:1};
  if(f==="Alismataceae")return {form:"water",leaf:"arrow"};
  if(f==="Saururaceae")return {form:"herb",lc:"#6f9a46",leaf:"heart",ll:.22,h:.4,ns:4,flowers:{k:"daisy",c:"#f8f6ee",cc:"#e8d8a8",n:7,w:.7}};
  return {form:"herb",lc:"#6f9446",leaf:"leaf",ll:.16,h:.5,ns:4,flowers:{k:"daisy",c:"#f4d22a",cc:"#b8781a"}}}
const FORMS={tree,conifer,palm,shrub,herb,grass,rush,cactus,vine,water,mush,bracket,crust,puff,mildew,broom};
const TALL={tree:1,conifer:1,palm:1};
function make(id,opt){opt=opt||{};const o=recipe(+id);const R=rnd(+id*7+3);const root=new T.Group();const P=new T.Group();root.add(P);try{(FORMS[o.form]||herb)(P,o,R)}catch(e){console.warn("host model",id,e);while(P.children.length)P.remove(P.children[0]);herb(P,{lc:"#6f9446"},R)}
  root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(P);const sz=box.getSize(V());const L=Math.max(sz.y,sz.x*.8,sz.z*.8);const k=(opt.size||2)/L;P.scale.setScalar(k);P.position.set(-(box.min.x+box.max.x)/2*k,-box.min.y*k,-(box.min.z+box.max.z)/2*k);
  const M={root,o,tall:!!TALL[o.form],fungus:o.form==="mush"||o.form==="bracket"||o.form==="crust"||o.form==="puff",anim(t){P.rotation.z=Math.sin(t*1.1+id%7)*(M.fungus?0:.018);P.rotation.x=Math.sin(t*.8+id%5)*(M.fungus?0:.012)}};return M}
/* icons */
let snapR=null,snapS,snapC;const ICON={};
function icon(id,size){const k=id+"|"+size;if(ICON[k])return ICON[k];if(!snapR){snapR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});snapR.setPixelRatio(1);snapR.outputColorSpace=T.SRGBColorSpace;snapS=new T.Scene();lights(snapS);snapC=new T.PerspectiveCamera(30,1,.1,50);snapC.position.set(3.2,3.1,4.2);snapC.lookAt(0,.85,0)}
  const px=Math.min(256,size*2);snapR.setSize(px,px,false);const M=make(id);M.root.rotation.y=-.4;snapS.add(M.root);const sh=K.shadow();sh.scale.setScalar(1.1);snapS.add(sh);snapR.setClearColor(0,0);snapR.clear();snapR.render(snapS,snapC);const url=snapR.domElement.toDataURL("image/png");snapS.remove(M.root);snapS.remove(sh);dispose(M.root);return ICON[k]=url}
/* turntable viewer for host cards */
let VW=null;
function viewer(el,id){if(!VW){const c=document.createElement("canvas");const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=T.SRGBColorSpace;const S=new T.Scene();lights(S);
    const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,2.6,6.2);cam.lookAt(0,.9,0);VW={c,r,S,cam,M:null,sh:K.shadow(),raf:0};VW.sh.scale.setScalar(1.2);S.add(VW.sh)}
  if(VW.M){VW.S.remove(VW.M.root);dispose(VW.M.root)}VW.M=make(id);VW.S.add(VW.M.root);el.appendChild(VW.c);VW.c.className="view3d";cancelAnimationFrame(VW.raf);let t0=performance.now(),drag=null,rot=-.6,spin=.4;
  VW.c.onpointerdown=e=>{drag=e.clientX;spin=0;VW.c.setPointerCapture(e.pointerId)};VW.c.onpointermove=e=>{if(drag!=null){rot+=(e.clientX-drag)*.012;drag=e.clientX}};VW.c.onpointerup=()=>{drag=null;spin=.3};
  const loop=ts=>{if(!VW.c.isConnected)return;const w=el.clientWidth,h=el.clientHeight;if(VW.c.width!==Math.round(w*VW.r.getPixelRatio())){VW.r.setSize(w,h,false);VW.cam.aspect=w/h;VW.cam.updateProjectionMatrix()}
    const t=(ts-t0)/1000;rot+=spin*.016;VW.M.root.rotation.y=rot;VW.M.anim(t);VW.r.render(VW.S,VW.cam);VW.raf=requestAnimationFrame(loop)};VW.raf=requestAnimationFrame(loop)}
/* ---------- the catch scene: habitat ground plus the host and a few neighbours, seen from above ---------- */
const GROUND={
 R:{base:"#7a6448",spots:["#5f4a34","#8a7456","#6a7a3e","#4f6a32"],leaves:["#9a7a3a","#b08a42","#6f8a3a"],water:1},
 S:{base:"#b89e74",spots:["#a88a62","#cbb48a","#8a7a5a","#d8c8a2"],pebbles:1,leaves:["#7a8a5a","#9aa070"]},
 W:{base:"#6e5638",spots:["#5a4430","#86684a"],leaves:["#9a6a2a","#b8873a","#7a5a2a","#5f6a32"],dense:1},
 O:{base:"#a89a6a",spots:["#8a8a52","#b8a872","#c8b47a","#7a8a46"],blades:"#9aa456"},
 G:{base:"#5f8a3c",spots:["#4f7a32","#6f9a46","#7aa452"],blades:"#6f9a46"},
 M:{base:"#8a5a34",spots:["#a86a3a","#6a4428","#b87a44"],chips:1}};
const GT={};
function groundTex(kind){if(GT[kind])return GT[kind];const g=GROUND[kind]||GROUND.O;const R=rnd(kind.charCodeAt(0));const t=cTex(1024,1024,x=>{x.fillStyle=g.base;x.fillRect(0,0,1024,1024);
  for(let i=0;i<900;i++){x.fillStyle=g.spots[i%g.spots.length];x.globalAlpha=.35+R()*.4;x.beginPath();x.ellipse(R()*1024,R()*1024,6+R()*26,4+R()*16,R()*3,0,7);x.fill()}x.globalAlpha=1;
  if(g.pebbles)for(let i=0;i<260;i++){const u=R()*1024,v=R()*1024,r=3+R()*9;x.fillStyle=["#cfc4ae","#a89c86","#e0d6c0"][i%3];x.beginPath();x.ellipse(u,v,r,r*.7,R()*3,0,7);x.fill();x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.ellipse(u+2,v+3,r,r*.5,0,0,7);x.fill()}
  if(g.chips)for(let i=0;i<500;i++){x.save();x.translate(R()*1024,R()*1024);x.rotate(R()*3);x.fillStyle=["#c08a52","#9a6a3a","#d8a46a"][i%3];x.fillRect(-14,-4,28,8);x.restore()}
  if(g.leaves)for(let i=0;i<(g.dense?520:220);i++){x.save();x.translate(R()*1024,R()*1024);x.rotate(R()*6.3);const s=8+R()*16;x.fillStyle=g.leaves[i%g.leaves.length];x.beginPath();x.ellipse(0,0,s,s*.45,0,0,7);x.fill();x.strokeStyle="rgba(60,40,20,.5)";x.lineWidth=1.2;x.beginPath();x.moveTo(-s,0);x.lineTo(s,0);x.stroke();x.restore()}
  if(g.blades){x.strokeStyle=g.blades;x.lineWidth=2;for(let i=0;i<2600;i++){const u=R()*1024,v=R()*1024;x.globalAlpha=.4+R()*.5;x.beginPath();x.moveTo(u,v);x.lineTo(u+(R()-.5)*8,v-8-R()*12);x.stroke()}x.globalAlpha=1}
  if(g.water){const wg=x.createLinearGradient(0,0,0,240);wg.addColorStop(0,"rgba(90,150,170,.95)");wg.addColorStop(1,"rgba(90,150,170,0)");x.fillStyle=wg;x.fillRect(0,0,1024,240)}});
  t.wrapS=t.wrapT=T.RepeatWrapping;return GT[kind]=t}
function hostScene(stage,hostId,others,kind,fog){const S=stage.S,cam=stage.cam;if(stage._hs){S.remove(stage._hs);dispose(stage._hs);stage._hs=null}
  const grp=new T.Group();stage._hs=grp;S.add(grp);
  const gm=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshToonMaterial({map:groundTex(kind),gradientMap:grad}));gm.material.userData.own=1;gm.material.map.repeat.set(6,6);gm.rotation.x=-PI/2;gm.position.y=-.002;grp.add(gm);
  S.fog=new T.Fog(fog||"#cfe0d0",14,30);S.background=new T.Color(fog||"#cfe0d0");
  cam.updateMatrixWorld(true);const W=stage.w,H=stage.h;const at=(u,v)=>stage.ground(W*u,H*v,0)||V(0,0,0);
  const spots=[[.74,.24,2.4],[.18,.2,1.6],[.08,.62,1.3],[.94,.64,1.4],[.42,.13,1.2]];const ids=[hostId].concat(others||[]).filter(Boolean);const M=[];
  ids.slice(0,spots.length).forEach((id,i)=>{const [u,v,sz]=spots[i];const m=make(id,{size:sz*(i?1:1.05)});const p=at(u,v);m.root.position.copy(p);m.root.rotation.y=(id%10)/10*6;grp.add(m.root);const sh=K.shadow();sh.scale.setScalar(sz*.75);sh.position.set(m.root.position.x,.004,m.root.position.z);grp.add(sh);M.push(m)});
  stage._hm=M;return M}
function wrapStage(){const old=N.Stage;N.Stage=function(canvas){const st=old(canvas);const f0=st.frame,c0=st.clear;
  st.scene=function(hostId,others,kind,fog){return hostScene(this,hostId,others,kind,fog)};
  st.frame=function(sx,sy,lift,t,s){if(this._hm)for(const m of this._hm)m.anim(t);return f0.call(this,sx,sy,lift,t,s)};
  st.clear=function(){if(this._hs){this.S.remove(this._hs);dispose(this._hs);this._hs=null;this._hm=null;this.S.fog=null;this.S.background=null}return c0.call(this)};return st}}
wrapStage();
function lazy(root,size){const L=[...root.querySelectorAll("img[data-hi]")];let i=0;const step=()=>{const t0=performance.now();while(i<L.length&&performance.now()-t0<30){const im=L[i++];if(!im.isConnected)continue;try{im.src=icon(+im.dataset.hi,size||64)}catch(e){console.warn(e);return}}if(i<L.length)setTimeout(step,16)};setTimeout(step,0)}
function makeRecipe(o,seed,size){const R=rnd(seed||7);const root=new T.Group();const P=new T.Group();root.add(P);(FORMS[o.form]||herb)(P,o,R);root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(P);const sz=box.getSize(V());const L=Math.max(sz.y,sz.x*.8,sz.z*.8);const k=(size||2)/L;P.scale.setScalar(k);P.position.set(-(box.min.x+box.max.x)/2*k,-box.min.y*k,-(box.min.z+box.max.z)/2*k);return root}
/* raid site models (map scale: ~20 units tall) */
function raidModel(kind,tier,seed){const g=new T.Group();const R=rnd(seed||5);
  if(kind==="boss"){const keys=["Theraphosidae","Pompilidae","Mantidae","Belostomatidae","Vaejovidae","Scolopendridae","Asilidae"];const k=keys[(seed||0)%keys.length];const ty={Theraphosidae:"tarantula",Pompilidae:"wasp",Mantidae:"mantis",Belostomatidae:"waterbug",Vaejovidae:"scorpion",Scolopendridae:"centipede",Asilidae:"fly"}[k];
    const M=N.make(ty,k);M.root.scale.setScalar(7+tier*1.5);g.add(M.root);g.userData.M=M;return g}
  if(kind==="plant"){g.add(makeRecipe({form:"herb",lc:"#6a8a3a",leaf:"lobed",ll:.4,h:1.6,ns:9,sl:4,flowers:{k:"umbel",c:"#f2d22a",n:20,r:.14,more:2}},seed,20+tier*4));return g}
  if(kind==="fungus"){g.add(makeRecipe({form:"bracket",stack:1,n:8,s:1.4,th:.08,zm:zoneTex(["#f28a1a","#f7b41e","#f9c74a"],{rim:"#ffd94a"}),under:"#f7e05a",both:1},seed,18+tier*3));return g}
  if(kind==="carcass"){const m=makeRecipe({form:"crust",c:"#d8cfb8",c2:"#a89878",n:4,log:"#5a4630"},seed,22+tier*3);g.add(m);for(let i=0;i<5;i++){const b=new T.Mesh(new T.CapsuleGeometry(.35,2.2,4,8),tn("#f2ecdc"));b.position.set(-4+i*2,1.2,3.2);b.rotation.set(PI/2,0,.6*(i%2?1:-1));g.add(b)}return g}
  if(kind==="bloom"){for(let i=0;i<7;i++){const a=i/7*PI*2,d=i?6:0;const m=makeRecipe(i%2?{form:"herb",lc:"#9ab4a4",leaf:"needle",ll:.18,h:.45,ns:5,flowers:{k:"cup",c:"#f5901a",cc:"#f6c43a",n:4,sh:"heart",s:1.3}}:{form:"herb",lc:"#7f9a6a",leaf:"lance",ll:.14,h:.55,ns:5,flowers:{k:"spike",c:"#5a6ad8",n:8,L:.3}},seed+i,9+tier*1.5);m.position.set(Math.cos(a)*d,0,Math.sin(a)*d);g.add(m)}return g}
  return g}
/* eggs: toon 3D eggs, icons and the hatch animation */
const EGGC={"2":["#9ad08a","#5a9a4a"],"5":["#5ab0e0","#2a6a9a"],"10":["#b07ae0","#6a3a9a"]};
function egg(kind){const [c,d]=EGGC[kind]||EGGC["2"];const prof=[];for(let i=0;i<=20;i++){const t=i/20,a=t*PI;const r=Math.sin(a)*(.62-.12*Math.cos(a)*-1)*(1-.1*t);prof.push(new T.Vector2(Math.max(.001,r*.9),-Math.cos(a)*.85+.85))}prof.reverse();
  const m=new T.MeshToonMaterial({gradientMap:grad,map:cTex(128,128,x=>{x.fillStyle="#fbf6ea";x.fillRect(0,0,128,128);const R=rnd(+kind*13);x.fillStyle=c;for(let i=0;i<16;i++){x.beginPath();x.ellipse(R()*128,R()*128,6+R()*10,5+R()*8,R()*3,0,7);x.fill()}x.fillStyle=d;for(let i=0;i<20;i++){x.beginPath();x.arc(R()*128,R()*128,2+R()*3,0,7);x.fill()}x.fillStyle=c;x.fillRect(0,60,128,8)})});m.userData.own=1;
  const g=new T.Group();mesh(g,new T.LatheGeometry(prof,28),m);return g}
const EICON={};let eR=null,eS,eC;
function eggIcon(kind,size){const k=kind+"|"+size;if(EICON[k])return EICON[k];if(!eR){eR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});eR.setPixelRatio(1);eR.outputColorSpace=T.SRGBColorSpace;eS=new T.Scene();lights(eS);eC=new T.PerspectiveCamera(30,1,.1,50);eC.position.set(0,2.2,4.6);eC.lookAt(0,.8,0)}
  const px=Math.min(256,size*2);eR.setSize(px,px,false);const e=egg(kind);e.rotation.z=.12;eS.add(e);const sh=K.shadow();sh.scale.setScalar(.6);eS.add(sh);eR.setClearColor(0,0);eR.clear();eR.render(eS,eC);const url=eR.domElement.toDataURL("image/png");eS.remove(e);eS.remove(sh);dispose(e);return EICON[k]=url}
function hatch(el,kind,type,key,done){const c=document.createElement("canvas");c.className="view3d";el.appendChild(c);const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=T.SRGBColorSpace;
  const S=new T.Scene();lights(S);const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,2.4,5.6);cam.lookAt(0,.7,0);const e=egg(kind);S.add(e);const sh=K.shadow();sh.scale.setScalar(.9);S.add(sh);
  let M=null,t0=performance.now(),stage=0,top=null,bot=null;const parts=[];
  const loop=ts=>{if(!c.isConnected){r.dispose();return}const w=el.clientWidth,h=el.clientHeight;if(c.width!==Math.round(w*r.getPixelRatio())){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}const t=(ts-t0)/1000;
    if(stage===0){const k=Math.min(1,t/2.2);e.rotation.z=Math.sin(t*(8+k*14))*(.08+k*.22);e.position.y=Math.abs(Math.sin(t*6))*.05*k;if(t>2.4){stage=1;S.remove(e);
        for(const sgn of[1,-1]){const half=egg(kind);half.scale.y=.5;half.position.y=sgn>0?.85:0;half.userData.v=V((sgn)*.9,sgn>0?2.4:.4,.2);S.add(half);parts.push(half)}
        for(let i=0;i<14;i++){const sp=new T.Mesh(new T.SphereGeometry(.05,6,4),new T.MeshBasicMaterial({color:i%2?0xfff4c0:0xffffff}));sp.position.set(0,.8,0);sp.userData.v=V((Math.random()-.5)*4,2+Math.random()*2,(Math.random()-.5)*4);S.add(sp);parts.push(sp)}
        try{M=N.make(type,key);M.root.scale.setScalar(.01);S.add(M.root)}catch(_){}}}
    else{const dt=.016;for(const p of parts){p.position.addScaledVector(p.userData.v,dt);p.userData.v.y-=6*dt;if(p.position.y<0){p.position.y=0;p.userData.v.set(0,0,0)}}
      if(M){const k=Math.min(1,(t-2.4)/.6);M.root.scale.setScalar(.2+k*1.05*(1+Math.sin(Math.min(1,k)*PI)*.15));M.root.rotation.y=t*.8;M.anim(t,{display:true,flying:M.flier&&t>3.4,moving:!M.flier&&t>3.4})}
      if(stage===1&&t>3.2){stage=2;done&&done()}}
    r.render(S,cam);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
window.NCHost={make,icon,viewer,recipe,groundTex,lazy,makeRecipe,raidModel,egg,eggIcon,hatch};
/* flat icon fallback swap like bug icons: cached render or a quick placeholder, then swap */
})();
