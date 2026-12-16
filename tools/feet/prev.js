const fs=require('fs'),D=JSON.parse(fs.readFileSync('pieces.json')),k=40;
let s='<body style="margin:0;background:#fff"><svg width="600" height="760" viewBox="-100 -100 600 760"><image href="foot.jpg" x="0" y="0" width="'+D.W*k+'" height="'+D.H*k+'" opacity=".5"/>';
D.pieces.forEach((p,i)=>{s+='<path d="M'+p.p.map(q=>(q[0]*k).toFixed(1)+','+(q[1]*k).toFixed(1)).join('L')+'Z" fill="hsla('+i*30+',60%,60%,.45)" stroke="#000" stroke-width="1.5"/>'});
fs.writeFileSync('prev.html',s+'</svg>');
require('playwright').chromium.launch().then(async b=>{const p=await b.newPage({viewport:{width:600,height:760}});await p.goto('file://'+__dirname+'/prev.html');await p.screenshot({path:__dirname+'/prev.png'});await b.close()});
