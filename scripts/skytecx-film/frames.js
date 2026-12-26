const {chromium}=require('playwright'),fs=require('fs');const C={chat:'purple',mail:'mint',social:'pink',dev:'blue'};(async()=>{const b=await chromium.launch();const S=__dirname;
const jobs=[];for(const l of['zh','en'])for(const s in C)jobs.push([s,l]);
await Promise.all([0,1,2,3].map(async()=>{while(jobs.length){const[s,l]=jobs.shift();const d=`${S}/fr/${s}_${l}`;fs.mkdirSync(d,{recursive:true});const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(`file://${S}/screen.html?s=${s}&l=${l}&c=${C[s]}`);await p.evaluate(()=>document.fonts.ready);
for(let i=0;i<270;i++){await p.evaluate(t=>setT(t),i/30);await p.screenshot({path:`${d}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:96})}await p.close();console.log(s,l)}}));await b.close();console.log('DONE')})()
