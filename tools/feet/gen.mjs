import {contours} from 'd3-contour';import fs from 'fs';import {createRequire} from 'module';
const require=createRequire(import.meta.url),T=require('./foot3.js'),M=T.M;
const L=[0.4548,0.4289,0.1555,1.6145],W=8.01,H=11,S=+(process.argv[2]||4.3),ROT=+(process.argv[3]||0);
let seed=+(process.argv[4]||7);function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}function R(a,b){return a+rnd()*(b-a)}
const cr=Math.cos(ROT),sr=Math.sin(ROT);
function toW(x,y){const a=x*cr-y*sr,b=x*sr+y*cr;return[W/2+S*a,H/2-S*b]}
function toT(X,Y){const a=(X-W/2)/S,b=-(Y-H/2)/S;return[a*cr+b*sr,-a*sr+b*cr]}
// lattice copies; centre of each foot ~ (0,-.05) in its own frame
let cs=[];for(let i=-8;i<=8;i++)for(let j=-5;j<=5;j++)for(let k=0;k<2;k++){
 const ox=i*L[0]+j*L[2]-M[0],oy=i*L[1]+j*L[3]-M[1]; // centre the pair lattice on the origin
 const cx=k?2*M[0]-0+ox:ox,cy=k?2*M[1]+.05+oy:oy-.05;cs.push({ox,oy,r:k,f:T.makeFoot(R),c:toW(cx,cy)})}
const KP=[[0,-.52],[-.15,.5],[.21,.37],[-.29,.15],[.32,.09],[.14,-.25],[-.15,-.25],[0,0]];
cs.forEach(c=>{c.k=KP.map(q=>{let x=q[0],y=q[1];if(c.r){x=2*M[0]-x;y=2*M[1]-y}return toW(x+c.ox,y+c.oy)})});
function frameA(set){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;set.forEach(c=>c.k.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}));const bw=x1-x0,bh=y1-y0,fw=Math.max(bw,bh*W/H);return fw*fw*H/W}
cs.forEach(c=>c.d=Math.hypot(c.c[0]-W/2,c.c[1]-H/2));cs.sort((a,b)=>a.d-b.d);const sel=[cs[0]];
while(sel.length<12){let b=null,ba=1e18;cs.forEach(c=>{if(sel.includes(c))return;if(!sel.some(q=>Math.hypot(q.c[0]-c.c[0],q.c[1]-c.c[1])<S*1.05))return;const a=frameA(sel.concat([c]))+c.d*.01;if(a<ba){ba=a;b=c}});sel.push(b)}
function sc(c,x,y){x-=c.ox;y-=c.oy;if(c.r){x=2*M[0]-x;y=2*M[1]-y}return c.f.score(x,y)}
const KX=sel.flatMap(c=>c.k.map(q=>q[0])),KY=sel.flatMap(c=>c.k.map(q=>q[1])),h=.02,X0=Math.min(...KX)-1.5,Y0=Math.min(...KY)-1.5,nx=Math.ceil((Math.max(...KX)+1.5-X0)/h),ny=Math.ceil((Math.max(...KY)+1.5-Y0)/h),N=nx*ny,K=sel.length;
const SC=new Float32Array(N*K),lab=new Int16Array(N),OUT=.004;
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=j*nx+i,[x,y]=toT(X0+i*h,Y0+j*h);let bv=OUT,bi=-1;
 for(let k=0;k<K;k++){const c=sel[k];let v=9;if(Math.abs(toW(0,0)[0]-0)>=0){const dx=x-c.ox-M[0],dy=y-c.oy-M[1];if(dx*dx+dy*dy<1.4)v=sc(c,x,y)}SC[p*K+k]=v;if(v<bv){bv=v;bi=k}}lab[p]=bi}
// holes: outside pixels not connected to the border get no "outside" option
const reach=new Uint8Array(N),st=[];for(let i=0;i<nx;i++){st.push(i,(ny-1)*nx+i)}for(let j=0;j<ny;j++){st.push(j*nx,j*nx+nx-1)}
while(st.length){const p=st.pop();if(reach[p]||lab[p]!==-1)continue;reach[p]=1;const i=p%nx,j=(p/nx)|0;if(i>0)st.push(p-1);if(i<nx-1)st.push(p+1);if(j>0)st.push(p-nx);if(j<ny-1)st.push(p+nx)}
const pieces=[];
function rdp(P,e){if(P.length<3)return P;let a=P[0],b=P[P.length-1],m=0,mi=0;for(let i=1;i<P.length-1;i++){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9,d=Math.abs((P[i][0]-a[0])*dy-(P[i][1]-a[1])*dx)/l;if(d>m){m=d;mi=i}}
 if(m<e)return[a,b];return rdp(P.slice(0,mi+1),e).slice(0,-1).concat(rdp(P.slice(mi),e))}
for(let k=0;k<K;k++){const v=new Float64Array(N);
 for(let p=0;p<N;p++){let o=reach[p]||lab[p]!==-1?OUT:1e9;for(let q=0;q<K;q++)if(q!==k)o=Math.min(o,SC[p*K+q]);v[p]=o-SC[p*K+k]}
 const mp=contours().size([nx,ny]).thresholds([0])(v)[0];let best=null,ba=0;
 mp.coordinates.forEach(poly=>{const r=poly[0];let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];if(Math.abs(a)>ba){ba=Math.abs(a);best=r}});
 let pts=best.map(q=>[X0+(q[0]-.5)*h,Y0+(q[1]-.5)*h]);pts.pop();
 // rdp on closed ring: split at farthest pair
 {let fi=0,fd=0;pts.forEach((q,i)=>{const d=Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1]);if(d>fd){fd=d;fi=i}});pts=rdp(pts.slice(0,fi+1),.006).slice(0,-1).concat(rdp(pts.slice(fi).concat([pts[0]]),.006).slice(0,-1))}
 pieces.push(pts.map(q=>[+q[0].toFixed(3),+q[1].toFixed(3)]));}
// collision discs: greedy largest inscribed circles
function inside(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>y)!=(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c}
function bd(P,x,y){let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const ax=P[j][0],ay=P[j][1],dx=P[i][0]-ax,dy=P[i][1]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-ax-dx*t,y-ay-dy*t))}return m}
const out=pieces.map(P=>{let cx=0,cy=0,A=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const f=P[j][0]*P[i][1]-P[i][0]*P[j][1];A+=f;cx+=(P[j][0]+P[i][0])*f;cy+=(P[j][1]+P[i][1])*f}A/=2;cx/=6*A;cy/=6*A;
 let xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),cand=[];for(let x=Math.min(...xs);x<Math.max(...xs);x+=.08)for(let y=Math.min(...ys);y<Math.max(...ys);y+=.08)if(inside(P,x,y))cand.push([x,y,bd(P,x,y)]);
 const D=[];for(let n=0;n<7;n++){let b=null;cand.forEach(c=>{if(D.some(d=>Math.hypot(c[0]-d[0],c[1]-d[1])<d[2]*.9))return;if(!b||c[2]>b[2])b=c});if(!b||(D.length&&b[2]<D[0][2]*.4))break;D.push(b)}
 return{p:P,c:[+cx.toFixed(3),+cy.toFixed(3)],a:+Math.abs(A).toFixed(3),d:D.map(d=>[+(d[0]-cx).toFixed(3),+(d[1]-cy).toFixed(3),+(d[2]*.95).toFixed(3)])}});
{const all=out.flatMap(o=>o.p),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),bw=x1-x0,bh=y1-y0,m=.02;
 let fw=Math.max(bw,bh*W/H)*(1+m),fh=fw*H/W,fx=(x0+x1)/2-fw/2,fy=(y0+y1)/2-fh/2,k=W/fw;
 const tr=q=>[+((q[0]-fx)*k).toFixed(3),+((q[1]-fy)*k).toFixed(3)];
 let tot=0;out.forEach(o=>{o.p=o.p.map(tr);o.c=tr(o.c);o.d=o.d.map(d=>[+(d[0]*k).toFixed(3),+(d[1]*k).toFixed(3),+(d[2]*k).toFixed(3)]);o.a=+(o.a*k*k).toFixed(3);tot+=o.a});
 console.log('fill',(tot/(W*H)).toFixed(3))}
fs.writeFileSync('pieces.json',JSON.stringify({W,H,pieces:out}));
const all=out.flatMap(o=>o.p),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
console.log('pts',all.length,'bbox',Math.min(...xs).toFixed(2),Math.max(...xs).toFixed(2),Math.min(...ys).toFixed(2),Math.max(...ys).toFixed(2),'areas',out.map(o=>o.a).join(' '));
