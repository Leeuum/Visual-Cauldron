// Foot = smooth sole (heel, arch, ball) + five finger-like toes on a slanted toe line.
// A partner foot turned 180° about the toe line's midpoint puts its toes exactly in the gaps (slots alternate).
function circ(px,py,cx,cy,r){return Math.hypot(px-cx,py-cy)-r}
function caps(px,py,ax,ay,bx,by,r){var dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-dx*t,py-ay-dy*t)-r}
function smin(a,b,k){var h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
var P0=[-.215,.37],EL=Math.hypot(1,-.32),E=[1/EL,-.32/EL],NN=[.32/EL,1/EL],LT=.5;
var SL=[.14,.075,.095,.08,.09,.09,.08,.095,.075,.14],HT=[.105,.088,.078,.068,.058];// slot widths (sum .96 of LT); toe lengths big..little
var M=[P0[0]+E[0]*LT/2,P0[1]+E[1]*LT/2];        // pair centre: partner = this foot turned 180° about M
function makeFoot(R){
 R=R||function(){return 1};var toes=[],c=.02*LT,k=0;
 for(var i=0;i<10;i++){var w=SL[i]*LT;if(i%2==0){var cx=P0[0]+E[0]*(c+w/2),cy=P0[1]+E[1]*(c+w/2),h=HT[k]*R(.9,1.12),r=w/2*.86*R(.95,1.03);
   toes.push([cx-NN[0]*.03,cy-NN[1]*.03,cx+NN[0]*(h-r),cy+NN[1]*(h-r),r]);k++}c+=w}
 var hs=R(.97,1.04),ar=R(.95,1.08);
 function body(x,y){
  var d=circ(x,y,-.005,-.37*hs,.15);
  d=smin(d,caps(x,y,.025,-.3,.035,.07,.122*ar),.12);
  d=smin(d,caps(x,y,-.135,.2,.17,.105,.138),.1);
  return d}
 function toe(x,y){var t=1e9;toes.forEach(function(q){t=Math.min(t,caps(x,y,q[0],q[1],q[2],q[3],q[4]))});return t}
 return{body:body,toe:toe,score:function(x,y){var t=toe(x,y);if(t<0)return t-1;return Math.min(smin(body(x,y),t,.02),t)}};
}
module.exports={makeFoot:makeFoot,M:M};
