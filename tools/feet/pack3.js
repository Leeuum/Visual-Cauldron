var T=require('./foot3.js'),M=T.M,F=T.makeFoot();
function ins(x,y){return F.score(x,y)<0}
function score(P,n){var ux=P[0],uy=P[1],vx=P[2],vy=P[3],cov=0,ov=0;
 for(var a=0;a<n;a++)for(var b=0;b<n;b++){var x=(a+.5)/n*ux+(b+.5)/n*vx,y=(a+.5)/n*uy+(b+.5)/n*vy,c=0;
  for(var i=-2;i<=2;i++)for(var j=-2;j<=2;j++){var X=x-i*ux-j*vx,Y=y-i*uy-j*vy;if(Math.abs(X-M[0])>1.2||Math.abs(Y-M[1])>1.2)continue;
   if(ins(X,Y))c++;if(ins(2*M[0]-X,2*M[1]-Y))c++}
  if(c>=1)cov++;if(c>=2)ov++}
 return(cov-2.5*ov)/(n*n)}
var best=[.45,.08,.3,1.7],bs=score(best,26),step=.08;
var t0=Date.now();for(var it=0;Date.now()-t0<20000;it++){var P=best.map(v=>v+(Math.random()-.5)*step);var s=score(P,26);if(s>bs){bs=s;best=P}if(it%300==299)step*=.7}
console.log(JSON.stringify(best.map(v=>+v.toFixed(4))),bs.toFixed(3));
