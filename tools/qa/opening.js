// node tools/qa/opening.js <url> <device|desk> <png prefix> : the opening inside the game
const {chromium,devices}=require('playwright');(async()=>{const [url,dev,pre]=process.argv.slice(2);const mob=dev!=='desk';const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});const c=await b.newContext(mob?{...devices[dev+' landscape']}:{viewport:{width:1280,height:800}});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts.g|ERR_/.test(m.text()))er.push(m.text())});
await p.goto(url);const st=()=>p.evaluate(()=>({mode:game.mode,t:+OF.t.toFixed(2),warm:+OF.warm.toFixed(0),au:OF.au?+OF.au.currentTime.toFixed(2):null,paused:OF.au&&OF.au.paused,sound,bgm:!!musTimer,btn:!OF.btn.hidden,err:OF.err,q:QMAX,lite:!!game.lite,dpr:DPR}));
await p.waitForTimeout(6000);console.log('muted  ',JSON.stringify(await st()));await p.screenshot({path:pre+'1.png'});
const tap=s=>mob?p.tap(s):p.click(s);
await tap('.ofsndbtn');await p.waitForTimeout(5000);console.log('sound  ',JSON.stringify(await st()));await p.screenshot({path:pre+'2.png'});
await p.evaluate(()=>toggleSound());await p.waitForTimeout(700);console.log('off    ',JSON.stringify(await st()));
await p.evaluate(()=>toggleSound());await p.waitForTimeout(1500);console.log('on     ',JSON.stringify(await st()));
await p.evaluate(()=>{OF.t=60;OF.au.currentTime=60});await p.waitForTimeout(1500);console.log('late   ',JSON.stringify(await st()));
for(const[n,sec,to]of[['guests ',82.5,'5'],['dragon ',114.5,'6'],['last   ',122.5,'7']]){await p.evaluate(v=>{OF.t=v;OF.au.currentTime=v},sec);await p.waitForTimeout(2500);console.log(n,JSON.stringify(await st()));await p.screenshot({path:pre+to+'.png'})}
if(mob)await p.tap('#game',{position:{x:200,y:100}});else await p.keyboard.press('Enter');await p.waitForTimeout(2300);console.log('skip   ',JSON.stringify(await st()));await p.screenshot({path:pre+'3.png'});
if(mob)await p.tap('#game',{position:{x:200,y:100}});else await p.keyboard.press('Enter');await p.waitForTimeout(900);console.log('menu   ',JSON.stringify(await st()));await p.screenshot({path:pre+'4.png'});
if((await st()).mode!=='menu')console.log('NOT MENU');await (mob?p.tap('[data-act=opening]'):p.click('[data-act=opening]'));await p.waitForTimeout(2500);console.log('again  ',JSON.stringify(await st()));
await p.evaluate(()=>{OF.t=OF.film.LEN+5});await p.waitForTimeout(2500);console.log('by self',JSON.stringify(await st()));
await p.evaluate(()=>{game.p1Char='ninja';game.p2Char='staff';startMatch(true,false,false)});await p.waitForTimeout(1500);console.log('fight  ',JSON.stringify(await st()),'errors',er.length,er.slice(0,3));await b.close()})()
