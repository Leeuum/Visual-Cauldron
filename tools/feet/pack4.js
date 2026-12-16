var src=require('fs').readFileSync('pack3.js','utf8').split('var best=')[0];eval(src);
var B=null,BS=-9,t0=Date.now();
while(Date.now()-t0<24000){var best=[.3+Math.random()*.15,(Math.random()-.5)*.8,(Math.random()-.5)*.6,1.55+Math.random()*.35],bs=score(best,18),step=.06;
 for(var it=0;it<160;it++){var P=best.map(v=>v+(Math.random()-.5)*step);var s=score(P,18);if(s>bs){bs=s;best=P}if(it%50==49)step*=.6}
 if(bs>BS){BS=bs;B=best}}
console.log(JSON.stringify(B.map(v=>+v.toFixed(4))),BS.toFixed(3),score(B,40).toFixed(3));
