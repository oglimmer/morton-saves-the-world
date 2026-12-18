const world=document.querySelector('#world').getContext('2d')
const ui=document.querySelector('#ui').getContext('2d')
const screenEl=document.querySelector('#screen'),nav=document.querySelector('nav'),main=document.querySelector('main')
const atlas=new Image()
atlas.src='assets/places.png'
let audio,muted=false
const sounds={
 jump:[280,640,.14],die:[680,42,.61],shot:[170,25,.1],hit:[210,45,.13],
 blast:[112,20,.43],fuse:[580,410,.13],poke:[135,187,.058],pickup:[780,1310,.14],
 door:[330,493,.18],win:[380,1210,.6],empty:[95,75,.09],trap:[80,400,.12]
}
function unlock(){
 if(!window.AudioContext||muted)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
function sound(type){
 if(muted||!audio)return
 const [start,end,len]=sounds[type],now=audio.currentTime
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.type=['die','shot','blast','hit'].includes(type)?'sawtooth':'square'
 osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+len)
 gain.gain.setValueAtTime(.043,now);gain.gain.exponentialRampToValueAtTime(.0001,now+len)
 osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+len)
}
const game=new Adventure(sound)
const bindings={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'f',
 PadLeft:'l',PadRight:'r',PadUp:'u',PadDown:'d',PadJump:'u',PadFire:'f'}
// Latch taps that start and end between two physics frames.
const fingers=new Map(),held=new Map(),taps=new Set()
let modal='title',backTo='title',shown,focusId,buttons=[],clock=0
const gameplay=()=>!modal&&['play','ready'].includes(game.mode)
const fullscreen=!!document.fullscreenEnabled
function release(){held.clear();fingers.clear();taps.clear()}
function sync(){
 const mode=modal||game.mode
 if(mode===shown)return
 if(!(gameplay()&&['ready','play'].includes(shown)))release()
 focusId=null;shown=mode
 main.classList.toggle('playing',gameplay())
 const cover=modal==='title'||(modal==='help'&&backTo==='title')
 screenEl.classList.toggle('cover',cover)
 if(cover)world.clearRect(0,0,384,216)
 buttons=menuButtons(mode,muted,fullscreen)
 nav.replaceChildren()
 for(const b of buttons){
   const el=document.createElement('button')
   el.textContent=b.label||({sound:muted?'Unmute':'Mute',full:'Toggle fullscreen',pause:'Pause'})[b.id]
   el.style.cssText='left:'+b.x/7.68+'%;top:'+b.y/4.32+'%;width:'+b.w/7.68+'%;height:'+b.h/4.32+'%'
   el.onpointerenter=()=>focusId=b.id
   el.onpointerleave=()=>focusId=null
   el.onfocus=()=>focusId=b.id
   el.onclick=()=>act(b.id)
   nav.append(el)
 }
}
function act(id){
 unlock()
 switch(id){
  case 'start':game.start(0);modal=null;break
  case 'resume':modal=null;break
  case 'pause':if(gameplay())modal='paused';break
  case 'home':modal='title';break
  case 'retry':game.start(game.stage,game.initialScore);modal=null;break
  case 'help':backTo=modal;modal='help';break
  case 'back':modal=backTo;break
  case 'continue':game.start(game.stage+1,game.stock.score);modal=null;break
  case 'sound':
    muted=!muted;unlock()
    buttons.find(b=>b.id==='sound').icon=muted?'mute':'sound'
    nav.children[buttons.findIndex(b=>b.id==='sound')].textContent=muted?'Unmute':'Mute'
    break
  case 'full':
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
    else main.requestFullscreen().catch(()=>{})
    break
 }
 if(id!=='full')sound('door')
 sync()
}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 const key=bindings[e.code]
 if(!key&&!['Escape','Enter','KeyP','KeyM'].includes(e.code))return
 e.preventDefault()
 if(e.repeat)return
 unlock()
 if(e.code==='KeyM'){act('sound');return}
 if(e.code==='Escape'||e.code==='KeyP'){
  if(modal==='help')act('back')
  else if(modal==='paused')act('resume')
  else if(gameplay())act('pause')
  return
 }
 if(gameplay()){
  if(key){held.set(e.code,key);taps.add(key)}
 }else{
  const opts=buttons.filter(b=>!b.small)
  if(!opts.length)return
  const index=opts.findIndex(b=>b.id===focusId)
  if(e.code==='Enter'||key==='f')act(focusId||opts[0].id)
  else if(key==='u'||key==='d'){
    focusId=opts[(Math.max(0,index)+(key==='d'?1:-1)+opts.length)%opts.length].id
    sound('poke')
  }
 }
})
window.addEventListener('keyup',e=>held.delete(e.code))
for(const el of document.querySelectorAll('#pad button')){
 el.onpointerdown=e=>{
  e.preventDefault();unlock();el.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,el.dataset.key)
  taps.add(el.dataset.key)
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>fingers.delete(e.pointerId)
}
function blurGame(){
 release()
 if(gameplay()&&game.mode==='play')act('pause')
}
window.addEventListener('blur',blurGame)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame()})
// Controller: turn pad state into the same keydown/keyup events the keyboard sends.
const padDown=new Map()
function padKey(id,on,code){
 if(on===padDown.has(id))return
 if(on)padDown.set(id,code);else{code=padDown.get(id);padDown.delete(id)}
 window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
}
function pollPads(){
 for(const p of navigator.getGamepads?.()??[]){
  if(!p)continue
  const b=i=>!!p.buttons[i]?.pressed,x=p.axes[0]??0,y=p.axes[1]??0
  padKey(p.index+'l',b(14)||x<-.5,'PadLeft')
  padKey(p.index+'r',b(15)||x>.5,'PadRight')
  padKey(p.index+'u',b(12)||y<-.5,'PadUp')
  padKey(p.index+'d',b(13)||y>.5,'PadDown')
  padKey(p.index+'a',b(0),gameplay()?'PadJump':'Enter') // A: jump in game, confirm in menus
  padKey(p.index+'f',b(1)||b(2)||b(5)||b(7),'PadFire') // B, X, RB, RT
  padKey(p.index+'s',b(9),'Escape') // Start: pause
 }
}
let prev=0,lag=0
function frame(now){
 pollPads()
 lag+=Math.min(100,now-prev);prev=now
 while(lag>=1000/60){
  lag-=1000/60;clock++
  if(!modal){
   const k={}
   for(const key of held.values())k[key]=true
   for(const key of fingers.values())k[key]=true
   for(const key of taps)k[key]=true
   taps.clear()
   game.step(k)
   sync()
  }
 }
 if(!screenEl.classList.contains('cover'))drawWorld(world,game,modal?game.age:clock,atlas)
 overlay(ui,game,shown,clock,buttons,focusId)
 requestAnimationFrame(frame)
}
sync()
requestAnimationFrame(frame)
