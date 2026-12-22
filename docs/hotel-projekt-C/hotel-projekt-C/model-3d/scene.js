import * as THREE from './node_modules/three/build/three.module.js';
import D from './maps.json' with {type:'json'};
const {M,LV,BASE}=D, H=3.5, W=59, R=43;
const rnd=(s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296))(77);
const cv=(w,h,f)=>{const c=Object.assign(document.createElement('canvas'),{width:w,height:h});f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const noise=(g,w,h,n,a,dark=1)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${dark?0:255},${dark?0:255},${dark?0:255},${rnd()*a})`;const s=1+rnd()*3;g.fillRect(rnd()*w,rnd()*h,s,s)}};
const wallTex=(base,stripe,dado,opt={})=>cv(256,448,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){g.fillStyle=stripe;g.fillRect(x,0,28,h)}
  g.fillStyle=opt.motif||'#b8923c';g.globalAlpha=.55;for(let y=20;y<310;y+=48)for(let x=46;x<w;x+=64){const o=(y/48|0)%2*0;g.beginPath();g.ellipse(x,y+o,4,9,0,0,7);g.fill();g.beginPath();g.ellipse(x-7,y+4,3,6,-.6,0,7);g.ellipse(x+7,y+4,3,6,.6,0,7);g.fill()}g.globalAlpha=1;
  if(dado){g.fillStyle=dado;g.fillRect(0,318,w,130);g.fillStyle='#c9a24a';g.fillRect(0,312,w,7);g.fillRect(0,438,w,4);for(let x=0;x<w;x+=64){g.strokeStyle='#0006';g.lineWidth=3;g.strokeRect(x+7,330,50,96);g.strokeStyle='#c9a24a88';g.lineWidth=1;g.strokeRect(x+11,334,42,88)}}
  g.fillStyle='#c9a24a';g.fillRect(0,0,w,5);noise(g,w,h,2500,.18)});
const soot=cv(256,448,(g,w,h)=>{g.fillStyle='#37302c';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*60,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rnd()>.6?'#5a4a3c88':'#0b0908bb');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,w,h)}g.fillStyle='#6d5522';g.globalAlpha=.6;g.fillRect(0,312,w,6);g.globalAlpha=1;noise(g,w,h,3000,.3)});
const plain=(c,n=2500,a=.25)=>cv(256,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<14;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*50,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#0003');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,w,h)}noise(g,w,h,n,a)});
const checker=cv(256,256,(g)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#d8cdb8':'#3a2222';g.fillRect(i*64,j*64,64,64);g.strokeStyle='#0004';g.strokeRect(i*64,j*64,64,64)}noise(g,256,256,1500,.15)});
const parquet=(a,b)=>cv(256,256,(g)=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++){const o=(i%2)*32;g.fillStyle=(i*3+j*5)%4<2?a:b;g.fillRect(j*64-o,i*32,64,32);g.fillRect(j*64-o+256,i*32,64,32);g.strokeStyle='#0008';g.strokeRect(j*64-o,i*32,64,32)}noise(g,256,256,2500,.25)});
const carpet=(c,p)=>cv(256,256,(g)=>{g.fillStyle=c;g.fillRect(0,0,256,256);g.strokeStyle=p;g.lineWidth=4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.moveTo(i*64+32,j*64+6);g.lineTo(i*64+58,j*64+32);g.lineTo(i*64+32,j*64+58);g.lineTo(i*64+6,j*64+32);g.closePath();g.stroke();g.fillStyle=p;g.fillRect(i*64+28,j*64+28,8,8)}noise(g,256,256,2500,.25)});
const mat=(map,o={})=>new THREE.MeshStandardMaterial({map,roughness:.85,...o});
const col=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
const gold=col('#c99a34',{metalness:.75,roughness:.32,emissive:'#3a2806'}), goldD=col('#8a6a24',{metalness:.6,roughness:.45});
const WM={hall:mat(wallTex('#5a1420','#4a0f1a','#3b1a12')),dine:mat(wallTex('#6b4a2a','#5d3f22','#3b1f10')),green:mat(wallTex('#24483a','#1c3b30','#2e1d12')),violet:mat(wallTex('#4a2f5a','#3e274d','#24140e')),
  soot:mat(soot),plaster:mat(plain('#8d8a80')),tile:mat(plain('#b9bfb8',1500,.12)),base:mat(wallTex('#7a6a48','#6d5e3e','#4a2f1b')),bunker:mat(plain('#6a6660',4000,.35)),attic:mat(plain('#6e5236'))};
const FM={',':mat(checker,{roughness:.45}),'.g':mat(carpet('#1d4a38','#b08d3a')),'.v':mat(carpet('#45285a','#b08d3a')),'.r':mat(carpet('#5c0f1c','#b08d3a')),':':mat(parquet('#4b3324','#3a271b')),'-':mat(plain('#6b6861')),'_':mat(plain('#8f958f',1500,.15)),
  ';':mat(parquet('#6b4527','#593819')),'~':mat(carpet('#6b4a22','#a98842')),'d':mat(parquet('#7a5a3a','#6a4c30')),b:mat(plain('#5a5650',4000,.35)),t:mat(plain('#4d4a45',4000,.35))};
const ceil=mat(plain('#8b8272',1500,.15)), ceilS=mat(plain('#221d1a')), dark=col('#0a0908');
const styleOf=(l,c)=>{ if(':^sG'.includes(c)&&l!=='pietro1')return'soot'; if(c===',')return'hall'; if(c===';')return'dine'; if(c==='_')return'tile'; if(c==='~')return'base'; if('bt'.includes(c))return'bunker'; if('-/%\\p'.includes(c))return'plaster'; if(c==='d')return'attic'; if(c==='A')return'hall'; if(c==='.')return l==='pietro1'?'green':l==='pietro2'?'violet':'hall'; return'hall'};
const WALLC=new Set('#OKXEFBSZL'), at=(l,x,y)=>M[l][y]?.[x]??'#';
const inBall=(x,y)=>y<19, inHall=(x,y)=>x>=22&&x<=40&&y>=20&&y<=36;
export const S=new THREE.Scene();
const G={}; // material uuid -> quads
const quad=(m,p,uv)=>{const g=G[m.uuid]??={m,pos:[],uv:[],n:[]};const [a,b,c,d]=p.map(v=>new THREE.Vector3(...v)),n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();for(const i of[0,1,2,0,2,3]){g.pos.push(...p[i]);g.uv.push(...uv[i]);g.n.push(n.x,n.y,n.z)}};
export const box=(m,x0,y0,z0,x1,y1,z1,par=S)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);b.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.castShadow=b.receiveShadow=true;par.add(b);return b};
function wallQuad(m,ax,az,bx,bz,y0,y1,base){const u0=(ax+az)/2,u1=u0+Math.hypot(bx-ax,bz-az)/2*(((bx+bz)>(ax+az))?1:-1);const v=y=>(y-base)/H;quad(m,[[ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az]],[[u0,v(y0)],[u1,v(y0)],[u1,v(y1)],[u0,v(y1)]])}
const winGlass=col('#9fb8dd',{emissive:'#5f7fb5',emissiveIntensity:.9});
export const opts=window.OPTS||{};
for(const l of LV){const b=BASE[l];for(let y=0;y<R;y++)for(let x=0;x<W;x++){const c=at(l,x,y);if(WALLC.has(c))continue;
  let st=styleOf(l,c); if(c==='o'||c==='p'||c==='v')st=inBall(x,y)?'soot':(x<21?'plaster':'hall'); if(l==='pietro1'&&inBall(x,y))st='soot'; if(l!=='pietro1'&&l!=='pietro2'&&x>14&&x<21&&y>23&&y<36)st='plaster'; if(x>14&&x<21&&y>23&&y<36)st='plaster'; if(c==='D'||c==='W'){st=[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>at(l,x+i,y+j)).filter(q=>!WALLC.has(q)&&q!=='D').map(q=>styleOf(l,q))[0]||'hall'}
  if(inHall(x,y))st='hall'; if(c==='w')st='tile';
  const wm=WM[st], top=(l==='strych')?b+2.6:b+H;
  for(const[i,j,ax,az,bx,bz]of[[1,0,x+1,y,x+1,y+1].map((v,k)=>v),[-1,0,x,y+1,x,y],[0,1,x+1,y+1,x,y+1],[0,-1,x,y,x+1,y]]){const n=at(l,x+i,y+j);
    if(WALLC.has(n)){wallQuad(wm,ax,az,bx,bz,b,top,b);
      if(n==='O'||n==='K'){const mx=(ax+bx)/2-i*.03,mz=(az+bz)/2-j*.03,w=.42;const g=box(winGlass,i?mx-.02:mx-w,b+.9,j?mz-.02:mz-w,i?mx+.02:mx+w,b+2.7,j?mz+.02:mz+w);g.castShadow=false;if(n==='K')for(let k=-2;k<=2;k++)box(dark,i?mx-i*.06-.02:mx+k*.18-.02,b+.85,j?mz-j*.06-.02:mz+k*.18-.02,i?mx-i*.06+.02:mx+k*.18+.02,b+2.75,j?mz-j*.06+.02:mz+k*.18+.02)}}
    if(c!=='D'&&(n==='D'||(n==='W')))wallQuad(wm,ax,az,bx,bz,b+2.4,top,b)}
  if(c==='D'){quad(goldD,[[x,b+2.4,y],[x+1,b+2.4,y],[x+1,b+2.4,y+1],[x,b+2.4,y+1]],[[0,0],[1,0],[1,1],[0,1]])}
  // floor
  const f=(m,h)=>quad(m,[[x,h,y+1],[x+1,h,y+1],[x+1,h,y],[x,h,y]],[[x/2,-(y+1)/2],[(x+1)/2,-(y+1)/2],[(x+1)/2,-y/2],[x/2,-y/2]]);
  const fk=c==='.'?(l==='pietro1'?(y<19?':':'.g'):l==='pietro2'?'.v':'.r'):c==='D'||c==='W'||c==='G'?(st==='soot'?':':st==='hall'?(l==='parter'?',':l==='pietro1'?'.g':'.v'):st==='dine'?';':st==='base'?'~':st==='tile'?'_':st==='green'?'.g':st==='violet'?'.v':'-'):c;
  if(FM[fk]&&!'o/\\%Ap'.includes(c)){f(FM[fk],b);}
  if(c==='w')f(FM['_'],b);
  if(c==='^'){box(FM[':'],x,b,y,x+1,b+1,y+1)} if(c==='s')box(FM[':'],x,b,y,x+1,b+.5,y+1);
  // slab underside + ceilings
  const up={piwnica:'parter',parter:'pietro1',pietro1:'pietro2'}[l]; const uc=up?at(up,x,y):'#'; let hasC=true,ch=top;
  if(up&&(uc==='o'||uc==='p'&&0))hasC=false; if(c==='o'&&!up)hasC=true; if('/\\%'.includes(c)||c==='A')hasC=false; if(x>14&&x<21&&y>25&&y<31&&l!=='strych')hasC=false; if(l==='pietro1'&&x>14&&x<21&&at('strych',x,y)==='-')hasC=true;
  if(inHall(x,y)&&l==='pietro1'&&at('pietro2',x,y)!=='.')hasC=false; if(opts.noCeil)hasC=false;
  if(hasC){const cm=st==='soot'?ceilS:ceil,h=ch-(up&&!WALLC.has(uc)?.18:0);quad(cm,[[x,h,y],[x+1,h,y],[x+1,h,y+1],[x,h,y+1]],[[x/2,y/2],[(x+1)/2,y/2],[(x+1)/2,(y+1)/2],[x/2,(y+1)/2]])}
  // edges with balustrade
  if(!'o/\\%Apv^s'.includes(c))for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=at(l,x+i,y+j),sideA=n==='A'&&i;if(n==='o'||n==='p'||sideA&&l!=='parter'){const cx=x+.5+i*.5,cz=y+.5+j*.5,wing=x<21;const rm=wing?col('#4a3a2a'):gold;
      quad(goldD,i>0?[[x+1,b-.18,y+1],[x+1,b-.18,y],[x+1,b,y],[x+1,b,y+1]]:i<0?[[x,b-.18,y],[x,b-.18,y+1],[x,b,y+1],[x,b,y]]:j>0?[[x,b-.18,y+1],[x+1,b-.18,y+1],[x+1,b,y+1],[x,b,y+1]]:[[x+1,b-.18,y],[x,b-.18,y],[x,b,y],[x+1,b,y]],[[0,0],[1,0],[1,1],[0,1]]);
      if(n==='o'||n==='p'||sideA){box(rm,i?cx-.05:x,b+.98,j?cz-.05:y,i?cx+.05:x+1,b+1.06,j?cz+.05:y+1);for(let k=0;k<4;k++){const o=(k+.5)/4;const p=new THREE.Mesh(new THREE.CylinderGeometry(.022,.035,.98,6),rm);p.position.set(i?cx:x+o,b+.49,j?cz:y+o);p.castShadow=true;S.add(p)}}}}
}}
for(const g of Object.values(G)){const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(g.pos,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(g.uv,2));bg.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));g.m.side=THREE.DoubleSide;const m=new THREE.Mesh(bg,g.m);m.castShadow=m.receiveShadow=true;S.add(m)}
// ---- main flights
const red=col('#6e0f1e',{roughness:.95}), marble=col('#cbbfa8',{roughness:.5});
function flight(x,b,solid){const n=20;for(let i=0;i<n;i++){const z1=30-i*.35,h=(i+1)*3.5/n;box(marble,x,solid?b:b+Math.max(0,h-.5),z1-.35,x+3,b+h,z1);box(red,x+.55,b+h,z1-.36,x+2.45,b+h+.025,z1);box(gold,x+.55,b+h+.01,z1-.03,x+2.45,b+h+.04,z1)}
  for(const sx of[x+.08,x+2.92]){const L=Math.hypot(7,3.5),r=box(gold,-.05,-.05,-L/2,.05,.05,L/2);r.position.set(sx,b+1.75+1.05,26.5);r.rotation.x=Math.atan2(3.5,7);for(let i=0;i<20;i++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.022,.035,1,6),gold);p.position.set(sx,b+(i+1)*.175+.5,30-i*.35-.18);p.castShadow=true;S.add(p)}
   const k=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),gold);k.position.set(sx,b+1.4,30.05);S.add(k);box(goldD,sx-.1,b,29.95,sx+.1,b+1.25,30.15)}}
flight(25,0,1);flight(35,0,1);flight(35,3.5,0);
// ---- service stairwell
const conc=mat(plain('#77736a'));
for(const b of[-3.5,0,3.5]){for(let i=0;i<10;i++){const h=(i+1)*.175;box(conc,15,b+h-.25,30.5+.5-(i+1)*.5,17,b+h,31-i*.5);box(conc,19,b+1.75+h-.25,26+i*.5,21,b+1.75+h,26+(i+1)*.5)}
  box(conc,15,b+1.55,24,21,b+1.75,26);
  for(const[sx,s,h0]of[[17,-1,0],[19,1,1.75]]){const L=Math.hypot(5,1.75),r=box(col('#3a2f26'),-.04,-.04,-L/2,.04,.04,L/2);r.position.set(sx,b+h0+.875+1,28.5);r.rotation.x=(s<0?1:-1)*Math.atan2(1.75,5);for(let i=0;i<10;i++){const zz=26.25+i*.5,hh=b+h0+(s<0?(31-zz)/5*1.75:(zz-26)/5*1.75);box(col('#3a2f26'),sx-.015,hh,zz-.015,sx+.015,hh+1,zz+.015)}}}
for(let i=0;i<7;i++)box(col(i%2?'#6b5236':'#7a6042'),17,3.42,26.05+i*.7,19,3.5,26.05+i*.7+.62);
// ---- grand doors
export function grand(open){const g=new THREE.Group();const wine=mat(cv(256,512,(q,w,h)=>{q.fillStyle='#3d0a14';q.fillRect(0,0,w,h);noise(q,w,h,2500,.25);const s=q.createLinearGradient(0,h,0,h*.45);s.addColorStop(0,'#050303ee');s.addColorStop(1,'#0000');q.fillStyle=s;q.fillRect(0,0,w,h)}),{roughness:.5});
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(31.5+s*2.45,0,19.8);p.rotation.y=open?s*1.75:0;const sx=-s;const a=(m,x0,y0,z0,x1,y1,z1)=>box(m,Math.min(sx*x0,sx*x1),y0,z0,Math.max(sx*x0,sx*x1),y1,z1,p);
    a(wine,0,.02,-.07,2.44,3.5,.07);for(const[y0,y1]of[[.25,1.15],[1.4,3.25]])for(const z of[-.09,.075]){a(gold,.25,y0,z,2.2,y0+.05,z+.02);a(gold,.25,y1-.05,z,2.2,y1,z+.02);a(gold,.25,y0,z,.3,y1,z+.02);a(gold,2.15,y0,z,2.2,y1,z+.02);const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.02,32),goldD);m.rotation.x=Math.PI/2;m.scale.y=1;m.position.set(sx*1.22,(y0+y1)/2,z+.01);p.add(m)}
    for(const z of[-.16,.16]){const k=new THREE.Mesh(new THREE.SphereGeometry(.1,20,16),gold);k.position.set(sx*2.28,1.25,z);k.castShadow=true;p.add(k)}g.add(p)}
  for(const s of[-1,1]){box(gold,31.5+s*2.62-.14,0,19.86,31.5+s*2.62+.14,3.75,20.3,g);box(goldD,31.5+s*2.62-.22,0,19.86,31.5+s*2.62+.22,.4,20.36,g)}
  box(gold,28.6,3.6,19.86,34.4,3.85,20.35,g);box(goldD,28.9,3.85,19.86,34.1,4.0,20.28,g);
  const sh=new THREE.Shape();sh.moveTo(-2.5,0);sh.quadraticCurveTo(-2.2,1,-.9,1.05);sh.quadraticCurveTo(0,1.9,.9,1.05);sh.quadraticCurveTo(2.2,1,2.5,0);const e=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),goldD);e.position.set(31.5,4,19.95);g.add(e);
  const o=new THREE.Mesh(new THREE.TorusGeometry(.42,.07,10,32),gold);o.position.set(31.5,4.6,20.12);g.add(o);const ck=new THREE.Mesh(new THREE.CircleGeometry(.4,32),col('#e8dcc0',{emissive:'#332a18'}));ck.position.set(31.5,4.6,20.1);g.add(ck);box(dark,31.48,4.6,20.11,31.52,4.95,20.13,g);const mn=box(dark,-.015,0,0,.015,.25,.02,g);mn.position.set(31.47,4.7,20.12);mn.rotation.z=.2;
  S.add(g);return g}
export function tape(pts){for(const[a,b]of pts){const t=cv(512,32,(q)=>{q.fillStyle='#d8d8d0';q.fillRect(0,0,512,32);q.fillStyle='#1c3f8f';for(let i=0;i<4;i++){q.fillRect(i*128,0,12,32)}q.font='bold 22px sans-serif';for(let i=0;i<4;i++)q.fillText('POLICJA',i*128+20,24)});const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B);t.repeat.set(L/2.4,1);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,.09),new THREE.MeshStandardMaterial({map:t,side:2}));m.position.copy(A).add(B).multiplyScalar(.5);m.rotation.set(0,-Math.atan2(B.z-A.z,B.x-A.x),0);m.rotateZ(Math.asin((B.y-A.y)/L));S.add(m)}}
// ---- chandelier
function chand(x,y,z,s,top,m=gold){const g=new THREE.Group();g.position.set(x,y,z);const cr=new THREE.MeshStandardMaterial({color:'#dfe8ef',roughness:.1,metalness:.1,emissive:'#4a4636',emissiveIntensity:.6});for(const[r,h,n]of[[1.1,0,16],[.75,.45,12],[.4,.85,8]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r*s,.035*s,8,40),m);t.rotation.x=Math.PI/2;t.position.y=h*s;g.add(t);for(let i=0;i<n;i++){const a=i/n*6.283;const c=new THREE.Mesh(new THREE.ConeGeometry(.045*s,.28*s,6),cr);c.rotation.x=Math.PI;c.position.set(Math.cos(a)*r*s,(h-.17)*s,Math.sin(a)*r*s);g.add(c);if(i%2){const k=new THREE.Mesh(new THREE.CylinderGeometry(.03*s,.03*s,.18*s,8),col('#efe6cc',{emissive:'#554a2a'}));k.position.set(Math.cos(a)*r*s,(h+.12)*s,Math.sin(a)*r*s);g.add(k)}}}
  const b=new THREE.Mesh(new THREE.SphereGeometry(.16*s,16,12),m);b.position.y=-.2*s;g.add(b);const rod=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,top-y,6),m);rod.position.y=(top-y)/2;g.add(rod);g.traverse(o=>o.castShadow=true);S.add(g)}
chand(31.5,6.2,27,1.7,10.5);chand(31.5,4.4,11.5,1.15,7,goldD);
// ---- curtains
const velvet=mat(cv(256,128,(q,w,h)=>{for(let x=0;x<w;x++){const v=.5+.5*Math.sin(x/w*6.283*8);q.fillStyle=`rgb(${40+90*v},${4+10*v},${10+16*v})`;q.fillRect(x,0,1,h)}}),{roughness:.95,side:2});
export function curtain(x0,x1,y0,y1,z,ax='x',m=velvet){const n=60,g=new THREE.PlaneGeometry(x1-x0,y1-y0,n,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.09*Math.sin(p.getX(i)*9));g.computeVertexNormals();const t=m.clone();t.map=m.map.clone();t.map.repeat.set((x1-x0)/2.8,1);const c=new THREE.Mesh(g,t);if(ax==='x')c.position.set((x0+x1)/2,(y0+y1)/2,z);else{c.rotation.y=Math.PI/2;c.position.set(z,(y0+y1)/2,(x0+x1)/2)}c.castShadow=c.receiveShadow=true;S.add(c);return c}
curtain(25,30.95,1,5.2,3);curtain(32.15,38,1,5.2,3);curtain(25,38,4.7,5.9,5.75);box(goldD,25,4.66,5.8,38,4.74,5.86);
curtain(23,24,.2,3.2,36.8);curtain(26,27,.2,3.2,36.8);
box(col('#2a1a12'),24.9,0,5.95,38.1,1.0,6.02);box(goldD,24.9,.93,5.93,38.1,1.03,6.05);for(let i=0;i<13;i++)box(goldD,24.95+i*1.09,.12,6.0,25+i*1.09,.88,6.04);
// emergency door
box(col('#262b27',{metalness:.5,roughness:.6}),30.7,1,.98,32.3,3.2,1.05);box(col('#888',{metalness:.7}),30.9,1.95,1.05,32.1,2.05,1.15);const ex=box(col('#1d7a3c',{emissive:'#1fae50',emissiveIntensity:1.2}),31,3.35,1.0,32,3.65,1.06);
// main door + windows
for(const s of[-1,1])box(col('#4a1a14'),31.5+(s<0?-1.5:0.02),0,41.2,31.5+(s<0?-.02:1.5),2.4,41.3);
for(let i=0;i<4;i++)box(winGlass,31.5-3.4+i*1.8,7.6,36.93,31.5-3.4+i*1.8+1.2,9.9,36.97).castShadow=false;
// columns
for(const[x,z]of[[28.35,20.6],[34.65,20.6],[25,34],[38,34]]){const h=x>27&&x<36?10.4:3.32;const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.23,h,20),marble);c.position.set(x,h/2,z);c.castShadow=true;S.add(c);for(const y of[.15,h-.15]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.3,20),gold);r.position.set(x,y,z);S.add(r)}}
// red carpet on axis
box(red,30.5,.004,20.3,32.5,.018,36.8);for(const x of[30.5,32.42])box(gold,x,.005,20.3,x+.08,.021,36.8);
// reception
box(col('#4a2a18',{roughness:.4}),38.1,0,33,38.9,1.05,37);box(marble,38,1.05,32.95,39,1.12,37);for(let i=0;i<4;i++)box(gold,38.05,.2,33.12+i,38.09,.9,33.88+i);const bell=new THREE.Mesh(new THREE.SphereGeometry(.09,16,8,0,6.3,0,1.57),gold);bell.position.set(38.4,1.12,34);S.add(bell);
box(col('#3a2014'),40.8,1.3,33.2,40.95,2.4,34.6);for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(gold,40.75,1.45+j*.32,33.35+i*.25,40.79,1.58+j*.32,33.4+i*.25);
// elevator doors
for(const b of[0,3.5,7]){box(gold,40.9,b,20.35,41,b+2.5,22.65);box(goldD,40.86,b+.05,20.6,40.92,b+2.3,22.4);box(dark,40.84,b+.05,21.48,40.87,b+2.3,21.52)}
// ---- dolls
const COST=[['#2b2038','#6b4a86','hat'],['#e8e4da','#c0392b','cap'],['#6b1f24','#e2c25a','brim'],['#7a5230','#caa56a','brim'],['#c98aa6','#e8c9d6','cone'],['#8f969c','#5a6066','helm'],['#e9e6dc','#d9c36a','halo'],['#a31f1f','#2a1010','horn'],['#b3261e','#111','dots'],['#d9a520','#1a1a1a','ant'],['#4a4a4a','#c9b8a6','ear'],['#2f6b3a','#b3261e','cone'],['#1f3a6b','#c9a24a','cap'],['#c9851f','#2a2a2a','helm'],['#cfd3d6','#7a8a9a','helm'],['#161616','#3a3a3a','cyl'],['#8fb0c9','#e6eef2','halo'],['#efeae0','#efeae0','chef'],['#121212','#6b1f24','brim'],['#7b3f8c','#d8b0e0','cone']];
const burlap=(c,k)=>cv(128,128,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){g.fillStyle=i%8?'#0002':'#fff1';g.fillRect(i,0,2,h);g.fillRect(0,i,w,2)}for(let i=0;i<9;i++){const x=rnd()*w,y=rnd()*h,r=12+rnd()*34,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(12,8,6,'+k+')');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,w,h)}const q=g.createLinearGradient(0,h*.45,0,h);q.addColorStop(0,'#0000');q.addColorStop(1,'rgba(8,5,4,.85)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const cloth=mat(burlap('#8d7452',.5),{roughness:1}), hair=['#3a2818','#6b4a24','#1f1712','#7a3a1c'].map(c=>col(c,{roughness:1}));
const DC={},dcol=c=>{const k=new THREE.Color(c),hsl={};k.getHSL(hsl);k.setHSL(hsl.h,hsl.s*.62,hsl.l*.62);return DC[c]??=mat(burlap('#'+k.getHexString(),.75),{roughness:1})};
export function doll(x,z,y,ry,i,pose='dance',lift=0){const[c1,c2,hat]=COST[i%20],g=new THREE.Group();g.position.set(x,y+lift,z);g.rotation.y=ry;const A=dcol(c1),B=dcol(c2),HM=hair[i%4];const add=(geo,m,px,py,pz,rx=0,rz=0,par=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.rotation.set(rx,0,rz);o.castShadow=true;par.add(o);return o};
  const sit=pose==='sit';const by=sit?.62:.62;add(new THREE.CylinderGeometry(.11,.2,.42,12),A,0,by+.1,0);add(new THREE.SphereGeometry(.135,16,14),cloth,.015,by+.47,0,0,(i*37%10-5)*.07);for(let k=0;k<11;k++){const a=k/11*6.283;if(Math.sin(a)<.75)add(new THREE.CapsuleGeometry(.022,.13+(k*7%5)*.018,3,6),HM,.015+Math.cos(a)*.13,by+.43,Math.sin(a)*.12-.01,0,Math.cos(a)*.12)}
  if(sit){for(const s of[-1,1]){add(new THREE.CapsuleGeometry(.05,.25,4,8),cloth,s*.08,by-.08,.17,1.45);add(new THREE.CapsuleGeometry(.045,.22,4,8),cloth,s*.08,by-.28,.33,.1)}}else for(const s of[-1,1])add(new THREE.CapsuleGeometry(.055,.42,4,8),cloth,s*.085,.28,0,0,s*.05);
  const arm=(s,rz,rx=0)=>{const p=new THREE.Group();p.position.set(s*.12,by+.27,0);p.rotation.set(rx,0,rz);g.add(p);add(new THREE.CapsuleGeometry(.045,.3,4,8),A,0,-.18,0,0,0,p);add(new THREE.SphereGeometry(.05,8,8),cloth,0,-.38,0,0,0,p)};
  if(pose==='boy'){arm(-1,-.15);arm(1,.35,-1.5)}else if(sit){arm(-1,-.2,-1.1);arm(1,.2,-1.1)}else{const v=i%5;arm(-1,-[2.5,.35,.2,2.1,.9][v],-[.3,.9,.1,.5,.2][v]);arm(1,[2.3,.3,1.9,.25,.7][v],-[.2,1.0,.4,.1,.9][v])}
  for(const s of[-1,1])add(new THREE.CylinderGeometry(.027,.027,.012,14),col('#050505',{roughness:.15}),.015+s*.05,by+.485,.128,1.5708);add(new THREE.BoxGeometry(.1,.005,.008),col('#1a0c08'),.015,by+.415,.126);for(let k=0;k<5;k++)add(new THREE.BoxGeometry(.004,.028,.008),col('#1a0c08'),-.03+k*.0225,by+.415,.127);
  const hy=by+.58;if(hat==='hat'){add(new THREE.CylinderGeometry(.22,.22,.015,20),A,0,hy,0);add(new THREE.ConeGeometry(.12,.32,14),A,0,hy+.16,0)}else if(hat==='brim'){add(new THREE.CylinderGeometry(.21,.21,.015,20),A,0,hy,0);add(new THREE.CylinderGeometry(.1,.11,.13,14),A,0,hy+.07,0)}else if(hat==='cone')add(new THREE.ConeGeometry(.1,.3,14),B,0,hy+.12,0);else if(hat==='helm')add(new THREE.SphereGeometry(.155,16,10,0,6.3,0,1.6),A,.015,hy-.09,0);else if(hat==='halo')add(new THREE.TorusGeometry(.1,.012,8,20),gold,0,hy+.1,0,1.4);else if(hat==='horn')for(const s of[-1,1])add(new THREE.ConeGeometry(.03,.1,8),A,s*.08,hy+.01,0,0,-s*.3);else if(hat==='ant')for(const s of[-1,1]){add(new THREE.CylinderGeometry(.006,.006,.14),B,s*.05,hy+.05,0,0,-s*.3);add(new THREE.SphereGeometry(.025),A,s*.075,hy+.12,0)}else if(hat==='ear')for(const s of[-1,1])add(new THREE.ConeGeometry(.045,.1,4),A,s*.08,hy,0);else if(hat==='cyl'){add(new THREE.CylinderGeometry(.17,.17,.015,20),A,0,hy,0);add(new THREE.CylinderGeometry(.095,.095,.24,14),A,0,hy+.12,0)}else if(hat==='chef'){add(new THREE.CylinderGeometry(.09,.09,.12,14),A,0,hy+.02,0);add(new THREE.SphereGeometry(.13,12,10),A,0,hy+.13,0)}else if(hat==='cap')add(new THREE.CylinderGeometry(.12,.13,.08,14),B,0,hy,0);else for(let k=0;k<6;k++)add(new THREE.SphereGeometry(.035,8,6),B,Math.cos(k)*.14,by+.05+k%3*.08,Math.sin(k)*.14);
  g.scale.setScalar(1.05);S.add(g);return g}
[[29.4,15.6,.6],[28.6,12.6,1.2],[29.3,9.4,.3],[33.8,16.2,-.5],[35.2,14.2,-1.4],[33.6,12.2,-.3],[36.6,11.4,2.4],[34.4,9.3,-.8],[37.2,16.2,-2.2]].forEach(([x,z,r],i)=>doll(x,z,0,r,i));
const lin=mat(burlap('#8f8570',.6),{roughness:1});box(lin,25,.74,9,27,.78,17);box(lin,24.95,.4,8.95,25,.77,17.05);box(lin,27,.4,8.95,27.05,.77,17.05);box(col('#4a3020'),25.3,0,9.3,26.7,.74,16.7);
for(let i=0;i<5;i++)for(const s of[0,1]){const z=9.8+i*1.6,x=s?27.75:24.25,k=9+i*2+s;box(goldD,x-.22,.42,z-.22,x+.22,.47,z+.22);box(goldD,s?x+.19:x-.22,.47,z-.22,s?x+.22:x-.19,1.05,z+.22);for(const[a,b]of[[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]])box(goldD,x+a-.02,0,z+b-.02,x+a+.02,.42,z+b+.02);if(i===2&&s)continue;doll(x,z,-.08,s?-1.57:1.57,k,'sit')}
for(let i=0;i<10;i++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.16,.12,.025,20),col('#e9e4d8',{roughness:.3}));p.position.set(i%2?26.6:25.4,.795,9.8+(i>>1)*1.6);S.add(p);const f=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),col('#4a3a2a'));f.scale.y=.4;f.position.copy(p.position).y+=.02;S.add(f)}
export function boy(released){doll(31.5,5.3,1,0,18,'boy');const r=released?1.45:.62,bx=released?31.8:31.68,bz=released?5.5:5.75;const by=1+1.1+r;const b=new THREE.Mesh(new THREE.SphereGeometry(.2,24,18),col('#b01218',{roughness:.3,emissive:'#2a0103'}));b.scale.y=1.15;b.position.set(bx,by,bz);b.castShadow=true;S.add(b);const k=new THREE.Mesh(new THREE.ConeGeometry(.03,.05,8),b.material);k.position.set(bx,by-.24,bz);S.add(k);const e=released?new THREE.Vector3(bx+.12,by-1.15,bz+.05):new THREE.Vector3(31.66,1.95,5.68);const cu=new THREE.QuadraticBezierCurve3(new THREE.Vector3(bx,by-.25,bz),new THREE.Vector3(bx+(released?-.12:.05),by-.7,bz+.05),e);S.add(new THREE.Mesh(new THREE.TubeGeometry(cu,20,.006,5),col('#ddd')))}
// ---- cellar props
box(col('#4a2f1c'),7,-3.5,24,9,-1.2,24.65);box(col('#3a2415'),7.98,-3.45,24.65,8.02,-1.25,24.67);for(const x of[7.85,8.15]){const k=new THREE.Mesh(new THREE.SphereGeometry(.045,12,10),gold);k.position.set(x,-2.4,24.7);S.add(k)}
for(let i=0;i<12;i++){const x=2+(i%4)*.55+rnd()*.2,z=25+(i/4|0)*.7;const y=-3.5+(i%3)*.0;box(col('#5a3a20'),x,y+.42,z,x+.42,y+.46,z+.42);box(col('#5a3a20'),x,y+.46,z,x+.04,y+.95,z+.42);for(const[a,b]of[[0,0],[.38,0],[0,.38],[.38,.38]])box(col('#4a2f18'),x+a,y,z+b,x+a+.04,y+.42,z+b+.04)}
for(const[x,y,z,w,h,d,c]of[[11,-3.5,25,1.6,.9,1.1,'#6b5236'],[11.3,-2.6,25.1,1,.7,.8,'#7a6042'],[12.4,-3.5,27.5,1.2,1.4,.8,'#54402a'],[1.4,-3.5,29.5,.8,1.1,1.6,'#5d4a34']])box(col(c),x,y,z,x+w,y+h,z+d);
const pipe=col('#7a5a44',{metalness:.5,roughness:.6});for(const[z,y,r]of[[30.6,-.45,.1],[31.1,-.5,.07]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(r,r,13,12),pipe);p.rotation.z=Math.PI/2;p.position.set(7.5,y,z);p.castShadow=true;S.add(p)}
{const t=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,2.4,24),pipe);t.rotation.z=Math.PI/2;t.position.set(7,-2.2,39.3);S.add(t)}
// ---- base props
box(col('#5a3a22'),43,.72,39.4,48.6,.78,40.7);for(const x of[43.1,48.4])box(col('#4a2f1a'),x,0,39.5,x+.1,.72,40.6);
export function crt(x,z,s,tex,y=.78){box(col('#c8bfa4'),x-s*.62,y,z-.05,x+s*.62,y+s,z+s*.8);const m=new THREE.Mesh(new THREE.PlaneGeometry(s*1.0,s*.76),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y+s*.54,z-.06);m.rotation.y=Math.PI;S.add(m)}
// kids corridor doors (closed / one ajar)
for(const[x,z,a]of[[4,31,0],[11,31,0],[4,35,0],[11,35,.5]]){const g=new THREE.Group();const zz=z===31?31.9:34.1;g.position.set(x,3.5,zz);const d=box(col('#8f8468',{roughness:.6}),0,0,-.03,1,2.35,.03,g);const k=new THREE.Mesh(new THREE.SphereGeometry(.05,12,10),gold);k.position.set(.88,1.05,z===31?.07:-.07);g.add(k);g.rotation.y=z===31?a:-a;S.add(g)}
box(winGlass,.98,4.4,32.3,1.02,6.2,33.7);
S.fog=new THREE.FogExp2('#07090d',.0);
window.READY=true;
export {THREE,gold,red};
