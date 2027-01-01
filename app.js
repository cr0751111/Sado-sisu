const $=s=>document.querySelector(s),sky=$('#sky'),intro=$('#intro'),play=$('#play')
let timer,ctx,sound=false
function ding(freq=800){
 if(!sound)return
 const oscillator=ctx.createOscillator(),gain=ctx.createGain()
 oscillator.frequency.value=freq
 gain.gain.value=.075
 gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.45)
 oscillator.connect(gain).connect(ctx.destination)
 oscillator.start();oscillator.stop(ctx.currentTime+.48)
}
$('.audio').onclick=e=>{
 ctx ||= new AudioContext();ctx.resume();sound=!sound
 e.currentTarget.setAttribute('aria-pressed',sound);ding()
}
for(let i=0;i<82;i++){
 const f=document.createElement('i'),star=i%6===0,size=star?10+Math.random()*20:2+Math.random()*6
 f.style.cssText='top:'+Math.random()*100+'%;left:'+Math.random()*100+'%;width:'+size+'px;height:'+size*(star?1:2.7)+'px;transform:rotate('+(star?0:Math.random()*140)+'deg);opacity:'+(Math.random()*.65+.24)+';animation-delay:-'+Math.random()*5+'s;filter:blur('+(star?0:Math.random()*3)+'px)'
 if(star)f.className='star'
 sky.append(f)
}
for(const [x,y,r,s] of [[7,24,-20,.98],[84,55,19,1.15],[10,81,15,.5],[82,12,12,.55]]){
 sky.insertAdjacentHTML('beforeend','<svg class="heart" viewBox="0 0 120 110" style="left:'+x+'%;top:'+y+'%;transform:rotate('+r+'deg) scale('+s+');animation-delay:-'+x/10+'s"><use href="#heart"/></svg>')
}
function burst(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 for(let j=0;j<58;j++){
 const f=document.createElement('b');f.className='flake'
 f.style.cssText='position:fixed;pointer-events:none;z-index:6;top:-20px;width:7px;height:15px;left:'+Math.random()*100+'%;background:'+['#fbe3ae','#fff','#abecff'][j%3]
 document.body.append(f)
 f.animate([{transform:'translateY(-10vh)'},{transform:'translate(60px,110vh) rotate(600deg)'}],{duration:1500+Math.random()*1700,delay:Math.random()*450}).finished.then(()=>f.remove())
 }
}
function reveal(){
 if(intro.hidden)return
 intro.style.opacity=0;intro.style.pointerEvents='none'
 document.querySelectorAll('main,header').forEach(el=>el.inert=false)
 setTimeout(()=>intro.hidden=true,550)
}
document.querySelectorAll('main,header').forEach(el=>el.inert=true)
$('#intro button').onclick=reveal
setTimeout(reveal,location.hash?0:6450)
window.onpointermove=e=>{
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 document.body.style.setProperty("--turn",(e.clientX/innerWidth-.5)*10+"deg")
 document.body.style.setProperty('--x',(e.clientX/innerWidth-.5)*22+'px')
 document.body.style.setProperty('--y',(e.clientY/innerHeight-.5)*13+'px')
}
function route(){
 clearInterval(timer)
 const page=['#cake','#games','#wishes'].includes(location.hash)?location.hash:'#home'
 document.querySelectorAll('section').forEach(el=>el.hidden='#'+el.id!==page)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===page))
 if(page==='#games')menu();if(page==='#wishes')showNote(0)
 window.scrollTo(0,0);ding(580)
}
window.onhashchange=route
$('#blow').onclick=()=>{
 const next=$('#cat').getAttribute('src')==='vanilla.webp'
 $('#cat').src=next?'chocolate.webp':'vanilla.webp'
 $('#cakeTitle').textContent=next?'Salgirah mubarak!':'Cake kis ka hai?'
 $('#joke').textContent=next?'Ek candle bujhai thi, yeh paanch aur le aayi! Chalo, chocolate wala tumhara. Pehla slice mera.':'Billi keh rahi hai ke candle tum bujhao, cake woh sambhaal legi.'
 $('#blow').textContent=next?'Phir se →':'Make a wish ✧'
 if(next)burst();ding(1000)
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches) $('.photo').animate([{transform:'perspective(700px) rotateY(-85deg)'},{transform:'perspective(700px) rotateY(0deg)'}],{duration:520,easing:'ease-out'})
}
function menu(){
 clearInterval(timer)
 play.innerHTML='<button class="cta glass" id="debug">&lt;/&gt; Debug the Gift</button><p>Teen bugs theek karo aur apna gift kholo.</p><button class="cta glass" id="pairs">Memory Match</button><p>Chhay joray dhoondo. Dekhein kitni turns lagti hain!</p><button class="cta glass" id="rush">Heart Rush</button><p>15 seconds mein kitne dil pakar sakti ho?</p>'
 $('#debug').onclick=()=>debugGift(0);$('#pairs').onclick=memory;$('#rush').onclick=rush
}
function screen(content){
 play.innerHTML='<div role="status" id="status"></div>'+content+'<button class="glass cta" id="back">← Games</button>'
 $('#back').onclick=menu
}
function memory(){
 screen('<div class="grid"></div>')
 let deck=Array.from('♡✧☾♬♧☀'.repeat(2)),open=[],moves=0,pairs=0
 for(let i=11;i>0;i--){let k=Math.floor(Math.random()*(i+1));[deck[k],deck[i]]=[deck[i],deck[k]]}
 const status=$('#status')
 status.textContent='Match 6 pairs'
 deck.forEach((v,i)=>{
 const b=document.createElement('button');b.className='glass';b.textContent='?'
 b.onclick=()=>{
 if(open.length===2||open.includes(b))return
 b.textContent=v;open.push(b);ding(750)
 if(open.length===2){
 moves++
 if(open[0].textContent===v){pairs++;open.forEach(x=>x.disabled=true);open=[]}
 else setTimeout(()=>{open.forEach(x=>x.textContent='?');open=[]},700)
 status.textContent=pairs+' / 6 pairs · '+moves+' turns'
 if(pairs===6){burst();status.textContent='Kamaal, Sadia! '+moves+' turns mein sab mil gaye.'}
 }
 }
 $('.grid').append(b)
 })
}
function rush(){
 screen('<div id="arena"><button id="target" aria-label="Catch heart"><svg viewBox="0 0 120 110"><use href="#heart"/></svg></button></div>')
 const t=$('#target'),area=$('#arena'),end=performance.now()+15000
 let score=0
 function jump(){t.style.left=Math.random()*(area.clientWidth-52)+'px';t.style.top=Math.random()*198+'px'}
 function tick(){
 let left=Math.ceil((end-performance.now())/1000)
 $('#status').textContent=score+(score===1?' heart · ':' hearts · ')+left+'s'
 if(left<=0){clearInterval(timer);$('#status').textContent='Sadia, tum ne '+score+' dil jeet liye!';area.innerHTML='<button class="cta glass" id="again">Play again</button>';$('#again').onclick=rush;burst()}
 }
 t.onclick=()=>{if(performance.now()<end){score++;jump();ding(900);tick()}}
 jump();tick();timer=setInterval(tick,150)
}
const notes=[
 ['Class ki baat thi…','Sadia, agar pehle din koi mujhe batata ke is class mein mujhe ek behn bhi milne wali hai, toh main hans deta.','Socha tha notes milenge, assignments ki tension hogi aur semester guzar jayega. Phir pata hi nahi chala kab tumhein “behn” kehna itna apna sa lagne laga.','01  /  04'],
 ['Ek baat suno,','Class mein jab hansi rokni ho na, tum meri taraf bilkul mat dekha karo. Meri apni badi mushkil se rukti hai.','Aur haan, aaj tumhari salgirah hai toh ek din ke liye maan leta hoon ke tum mujh se behtar developer ho. Kal se phir is pe behas hogi.','02  /  04'],
 ['Dil se ek dua','Allah tumhein woh khushi de jo kisi project ke pehli baar sahi chalne par milti hai, aur woh sukoon bhi jo aakhri paper ke baad milta hai.','Kabhi apni mehnat pe shak ho toh mujhe yaad dilana. Main tumhein bataunga ke mujhe apni behn par kitna fakhr hai. Allah tumhare har achhe iraade mein barkat de. Ameen.','03  /  04'],
 ['Salgirah mubarak!','Sadia, kal ko class khatam ho jayegi, sab ki apni apni masroofiyat hogi. Lekin tumhara “Bhai, ek baat suno” kabhi purana nahi hoga.','Munh boli behn ho, aur dil se behn ho. Kabhi koi pareshani ho ya bas koi achhi khabar sunani ho, tumhara bhai hamesha sunne ke liye haazir hai.','Tumhara bhai, Muzammil']
]
let current=0
function showNote(n){
 current=n
 const [title,a,b,sign]=notes[n]
 $('#note').innerHTML='<h1>'+title+'</h1><p>'+a+'</p><p>'+b+'</p><h2>'+sign+'</h2>'
 $('#dots').innerHTML=notes.map((_,i)=>'<i class="'+(i===n?'lit':'')+'"></i>').join('')
 $('#prev').disabled=n===0
 $('#next').textContent=n===3?'Cake kaatain →':'Agla safha →'
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#note').animate([{opacity:0,transform:'perspective(900px) rotateY(-16deg) translateX(15px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
}
$('#prev').onclick=()=>{if(current)showNote(current-1)}
$('#next').onclick=()=>{ding();if(current===3)location.hash='cake';else showNote(current+1)}
let start
$('.letters').addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
$('.letters').addEventListener('touchend',e=>{
 const end=e.changedTouches[0]
 if(!start||Math.abs(end.clientY-start.clientY)>50)return
 if(end.clientX-start.clientX>65)$('#prev').click()
 if(end.clientX-start.clientX< -65)$('#next').click()
 start=null
})
const bugs=[
 ['Pehla slice Sadia ka hai. Uska naam print karo.',"const queue = ['Sadia', 'Bhai'];\nconsole.log(queue[ ? ]);",['1','0','2'],1,'JavaScript mein pehla index 0 hota hai.'],
 ['Cake mein 2 slices aur add karo. Jawab 5 aana chahiye.',"const slices = '3';\nconsole.log( ? + 2);",['slices','String(slices)','Number(slices)'],2,'String ko number mein badalna hai.'],
 ['Gift tab khulega jab dono tests pass hon.',"const cake = true, dua = true;\nif (cake ? dua) openGift();",['&&','!==','=== false &&'],0,'Dono conditions ke liye logical AND use karo.']
]
function debugGift(i){
 if(i===bugs.length){
 screen('<div class="voucher"><small>ONE BIRTHDAY PASS</small><h2>Free roast pass</h2><p>Sadia, Aaj ke liye tumhein meri taraf se ek khaas haq milta hai. Meri koi bhi ek purani coding ghalti yaad dila kar hans sakti ho. Main safai bhi nahi dunga!</p><strong>Signed, Muzammil</strong></div>')
 burst();ding(950);return
 }
 const [prompt,code,options,correct,hint]=bugs[i]
 screen('<p>'+prompt+'</p><pre></pre><div id="answers"></div><p id="hint" aria-live="polite"></p>')
 $('#status').textContent='gift.js  /  '+(i+1)+' of 3'
 $('#play pre').textContent=code
 options.forEach((label,k)=>{
 const btn=document.createElement('button');btn.textContent=label;btn.className='glass choice'
 btn.onclick=()=>{if(k===correct){ding(660);debugGift(i+1)}else{$('#hint').textContent=hint;btn.disabled=true;ding(230)}}
 $('#answers').append(btn)
 })
}
route()
