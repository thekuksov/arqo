// Draws Arqo's own character and icons. Original artwork, no outside images. Run: node tools/make-art.mjs
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const A='native/ios-app/Poki/';
const crcT=new Int32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n});
const crc=b=>{let c=-1;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(c^-1)>>>0};
function png(file,w,h,px,alpha){const n=alpha?4:3,raw=Buffer.alloc(h*(w*n+1));for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<n;c++)raw[y*(w*n+1)+1+x*n+c]=Math.max(0,Math.min(255,Math.round(px[(y*w+x)*4+c])));
 const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(b.length+8);o.writeUInt32BE(d.length,0);b.copy(o,4);o.writeUInt32BE(crc(b),b.length+4);return o};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=alpha?6:2;
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))]))}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),hex=h=>[h>>16&255,h>>8&255,h&255],clamp=t=>Math.max(0,Math.min(1,t));
// Signed distances, in units of the picture's side.
const rr=(x,y,cx,cy,hw,hh,r)=>{const a=Math.abs(x-cx)-hw+r,b=Math.abs(y-cy)-hh+r;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r};
const seg=(x,y,x1,y1,x2,y2,r)=>{const dx=x2-x1,dy=y2-y1,t=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1));return Math.hypot(x-x1-t*dx,y-y1-t*dy)-r};
// Arc-like stroke: a quadratic curve cut into short pieces.
const curve=(x,y,p,r)=>{let m=9,q=[p[0],p[1]];for(let i=1;i<=12;i++){const t=i/12,u=1-t,n=[u*u*p[0]+2*u*t*p[2]+t*t*p[4],u*u*p[1]+2*u*t*p[3]+t*t*p[5]];m=Math.min(m,seg(x,y,q[0],q[1],n[0],n[1],r));q=n}return m};
const INK=hex(0x14122B),WHITE=[255,255,255];
// brow: left and right [inner y shift, outer y shift]; eyes: open|shut|happy; look: pupil shift; mouth: curve depth or 'o'.
const F={ready:{l:[0,0],r:[-.045,-.02],m:.05},thinking:{l:[.01,0],r:[-.08,-.03],look:[.02,-.03],m:.0},'on-your-phone':{l:[0,0],r:[-.05,-.02],look:[0,.03],m:.03},checking:{l:[.025,-.01],r:[-.07,-.02],look:[.03,0],m:.0},
'needs-you':{l:[-.06,-.01],r:[-.06,-.01],m:'o'},'your-turn':{l:[-.05,-.02],r:[-.07,-.03],m:.06},done:{l:[-.04,-.02],r:[-.04,-.02],eyes:'happy',m:.09},tripped:{l:[-.05,.02],r:[-.05,.02],m:-.05},paused:{l:[.02,.02],r:[.02,.02],eyes:'shut',m:.02},
'cant-reach':{l:[-.04,.02],r:[.02,-.01],look:[-.03,0],m:-.03},listening:{l:[-.05,-.03],r:[-.07,-.04],m:.03},speaking:{l:[-.01,0],r:[-.06,-.02],m:'o'},hello:{l:[-.03,-.01],r:[-.08,-.03],m:.08}};
const EY=.485,EX=[.37,.63],EW=.058,EH=.082;
function face(name,S,{ground,lids=false,zoom=1,cx=.5,cy=.5,W=S,H=S}={}){const f=F[name],px=new Float64Array(W*H*4),aa=1/(S*zoom);
 const night=name==='paused',top=hex(night?0x6C6AA8:0xA78BFF),bot=hex(night?0x3C3A78:0x5B4BFF);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=((i+.5)/S-cx*W/S)/zoom+.5,y=((j+.5)/S-cy*H/S)/zoom+.5;let c=[0,0,0],a=0;
  if(ground){const g=mix(ground[0],ground[1],clamp((j/H)*.75+(i/W)*.25));c=g;a=1}
  const put=(d,col,o=1)=>{const k=clamp(.5-d/aa)*o;if(k<=0)return;const na=k+a*(1-k);c=c.map((v,n)=>(col[n]*k+v*a*(1-k))/na);a=na};
  put(rr(x,y,.5,.52,.37,.35,.23),mix(top,bot,clamp((y-.17)/.7)));
  const L=f.look||[0,0];
  EX.forEach((ex,s)=>{if(!lids){if(f.eyes==='shut')put(curve(x,y,[ex-.055,EY,ex,EY+.05,ex+.055,EY],.013),WHITE);
    else if(f.eyes==='happy')put(curve(x,y,[ex-.058,EY+.03,ex,EY-.075,ex+.058,EY+.03],.017),WHITE);
    else{const d=(Math.hypot((x-ex)/EW,(y-EY)/EH)-1)*Math.min(EW,EH);put(d,WHITE);const pd=Math.hypot(x-ex-L[0]*.7,y-EY-L[1]*.9-.008)-.034;put(Math.max(pd,d),INK);put(Math.hypot(x-ex-L[0]*.7-.012,y-EY-L[1]*.9+.006)-.010,WHITE)}}
   const b=s?f.r:f.l,q=s?1:-1,by=.345;put(curve(x,y,[ex-q*.075,by+b[0]+.008,ex,by+(b[0]+b[1])/2-.035,ex+q*.08,by+b[1]+.012],.021),INK)});
  if(f.m==='o')put((Math.hypot((x-.5)/.034,(y-.665)/.042)-1)*.034,INK);else put(curve(x,y,[.415,.65-f.m*.25,.5,.65+f.m*1.0,.585,.65-f.m*.25],.0135),INK);
  px.set([...c,a*255],(j*W+i)*4)}return px}
const day=[hex(0x2B1F6B),hex(0x0E0B2A)],nt=[hex(0x15123A),hex(0x07061A)],icon=[hex(0x1B1446),hex(0x4A2BD6)];
for(const m of Object.keys(F)){const g=m==='paused'?nt:day;png(A+`Bear/PokiBear-${m}.png`,768,768,face(m,768,{ground:g,zoom:.86}));png(A+`Bear/PokiBearSmall-${m}.png`,192,192,face(m,192,{ground:g,zoom:.86}));png(A+`Bear/PokiBearCutSmall-${m}.png`,256,256,face(m,256),true);
 if(['cant-reach','hello','paused','thinking','tripped'].includes(m))png(A+`Bear/PokiBearCut-${m}.png`,768,768,face(m,768),true);
 if(!['done','paused','your-turn'].includes(m))png(A+`Bear/PokiBearLids-${m}.png`,256,256,face(m,256,{lids:true}),true)}
const act={checking:'checking',done:'done',needs:'needs-you',paused:'paused',phone:'on-your-phone',ready:'ready',thinking:'thinking',tripped:'tripped',turn:'your-turn'};
for(const[k,m]of Object.entries(act))png(A+`ActivityBears/ActivityBear-${k}.png`,408,408,face(m,408),true);
png(A+'Chat/PokiFace.png',256,256,face('ready',256,{ground:day,zoom:.86}));
png(A+'LaunchArt/LaunchBear.png',1024,714,face('hello',714,{W:1024,H:714}),true);
png('docs/images/poki-app-icon.png',1024,1024,face('ready',1024,{ground:icon,zoom:.88}));
for(const s of[120,180,512])png(`docs/images/runner/poki-runner-icon-${s}.png`,s,s,face('on-your-phone',s,{ground:icon,zoom:.8}));
for(const s of[1024,120,152,167,180])png(`docs/images/runner/AppIcon-${s}.png`,s,s,face('on-your-phone',s,{ground:icon,zoom:.8}));
// The home page's light for the launch screen, at rest.
for(const[f,pg,st]of[['LaunchBackdrop',0xF8F7FC,[[.43,0xF8F7FC],[.58,0xF1EDFC],[.78,0xC9BEFC],[1,0x7B66FF]]],['LaunchBackdropDark',0x07060D,[[.43,0x07060D],[.6,0x100B2A],[.8,0x3B2CB4],[1,0x5B4BFF]]]]){const w=402,h=874,o=new Float64Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=y/(h-1)-.018*Math.sin(x/w*5.2+.6);let c=hex(pg);for(let i=0;i<st.length;i++){const[a,A1]=st[i];if(v>=a){const n=st[i+1]||st[i],t=n[0]>a?clamp((v-a)/(n[0]-a)):0;c=mix(hex(A1),hex(n[1]),t*t*(3-2*t))}}for(let k=0;k<3;k++)o[(y*w+x)*4+k]=c[k]+((x*7+y*13)%5-2)*.2}
 png(A+`LaunchArt/${f}.png`,w,h,o)}
// Eye boxes for BlinkingFace's table.
console.log(EX.map(ex=>[ex-EW-.006,EY-EH-.006,2*EW+.012,2*EH+.012].map(v=>v.toFixed(4)).join(' ')).join(' | '));
// One sheet to look at.
{const n=Object.keys(F),s=192,W=s*7,H=s*2,o=new Float64Array(W*H*4).fill(255);n.forEach((m,i)=>{const p=face(m,s,{ground:m==='paused'?nt:day,zoom:.86}),X=(i%7)*s,Y=(i/7|0)*s;for(let y=0;y<s;y++)for(let x=0;x<s;x++)for(let c=0;c<4;c++)o[((Y+y)*W+X+x)*4+c]=p[(y*s+x)*4+c]});png('../arqo-faces-preview.png',W,H,o)}
