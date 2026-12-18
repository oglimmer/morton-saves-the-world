const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const near=(x,y,n)=>Math.abs(x-y)<=n
const limit=(n,min,max)=>Math.max(min,Math.min(max,n))
const copy=v=>JSON.parse(JSON.stringify(v))
const switchTicks=8
const fuseTicks=90
const switchProgress=o=>o.used?1-(o.motionTicks||0)/switchTicks:0
const emptyKeys={l:false,r:false,u:false,d:false,f:false}
const gags={
 spikes:'Freshly skewered!',press:'Travel size Morton!',dart:'Express delivery!',
 fall:'Mind the last step!',guard:'Personal space!',bomb:'Wrong end of the fuse!',
 beam:'Medium rare!',rock:'Flat as a crumpet!',retry:'Another fine mess!'
}
class Adventure {
 constructor(sound=()=>{}){
  this.sound=sound
  this.start(0)
 }
 start(stage,points=0){
  this.stage=stage
  this.initialScore=points
  this.room=null
  this.stock={life:5,ammo:5,tnt:3,score:points,targets:0}
  this.cleared={}
  this.checkpoint=null
  this.enter(stage*8)
 }
 enter(i,back=false,restored=false){
  if(this.room&&!restored)this.cleared[this.index]=this.room
  this.index=i
  this.room=this.cleared[i]||copy(rooms[i])
  const r=this.room
  if(!r.entry){
   const [side,v]=i%8?rooms[i-1].exit:['r',184]
   r.entry=[{r:'l',u:'d',d:'u'}[side],v]
   for(const [s,n] of [r.entry,r.exit]){
    if(s==='u')r.climbs.push({x:n,y:14,end:64,portal:true})
    if(s==='d')r.climbs.push({x:n,y:184,end:224,portal:true})
   }
   for(const e of r.enemies)Object.assign(e,{dir:1,stun:0})
   r.rock=i===0?{x:33,y:184}:null
  }
  const [side,v]=back?r.exit:r.entry
  this.p={x:i===0&&!back?94:side==='l'?16:side==='r'?368:v,y:side==='u'?64:side==='d'?184:v,
   dir:side==='r'||v>192?-1:1,vy:0,walk:0,ground:true,coyote:5,cool:0,pose:0}
  this.shots=[];this.dust=[];this.bomb=null;this.shake=0;this.age=0;this.note=null
  this.mode=i===0&&!back?'ready':'play'
  this.last={...emptyKeys}
  if(!back&&i%2===0&&(!this.checkpoint||i>this.checkpoint.index)){
    this.checkpoint=copy({index:i,stock:this.stock,cleared:this.cleared})
    if(i%8)this.say('Checkpoint!',85)
  }
  if(!restored&&i%8)this.sound('door')
 }
 restore(){
   const cp=copy(this.checkpoint)
   cp.stock.life=this.stock.life
   this.stock=cp.stock;this.cleared=cp.cleared
   this.enter(cp.index,false,true)
   this.say('Try again!',55)
 }
 say(msg,t=100){this.note={msg,t}}
 transition(back){
  const i=this.index,r=this.room
  if(back&&i%8===0)return false
  if(!back){
   const objective=r.items.find(a=>!a.used&&['pow','relay'].includes(a.type))
   if(objective){
    this.say(objective.type==='pow'?'Free the airman first!':'Poke the red relay!',60)
    return false
   }
   if(i%8===7){
    this.stock.score+=1000+100*this.stock.life
    this.mode=i===31?'win':'next'
    this.sound('win')
    return true
   }
  }
  this.enter(i+(back?-1:1),back)
  return true
 }
 kill(cause){
   if(!['play','ready'].includes(this.mode))return
   this.stock.life--
   this.cause=cause;this.dead=0;this.mode='dead';this.shake=8
   this.sound('die')
   this.burst(this.p.x,this.p.y-10,15,'#fff6b8')
 }
 burst(x,y,n,color){
  for(let i=0;i<n;i++)this.dust.push({x,y,vx:Math.random()*4-2,vy:-Math.random()*4,t:16+Math.random()*15,color})
 }
 trigger(a){
  if(a.timer!=null||a.type==='beam')return
  a.timer=0; this.sound('trap')
 }
 activate(o){
  o.used=true
  if(o.type==='switch'||o.type==='relay')o.motionTicks=switchTicks
  if(o.type==='switch'){
    for(const w of this.room.walls)if(w.type==='gate')w.gone=true
    this.say('Gate open!')
  }else if(o.type==='relay'||o.type==='pow'){
    this.stock.targets++
    this.say((o.type==='relay'?'Relays off ':'Airmen free ')+this.stock.targets+'/3')
    this.stock.score+=500
  }else if(o.type==='crate'){
    this.stock.ammo+=2;this.stock.tnt++
    this.say('+2 bullets  +1 TNT',75)
  }else{
    const points=o.type==='gem'?100:350
    this.stock.score+=points;this.burst(o.x,o.y-8,8,gold)
  }
  this.sound('pickup')
 }
 smash(e){
  e.gone=true; this.stock.score+=150; this.burst(e.x,e.y-12,16,'#f59657')
  this.sound('hit')
 }
 action(action){
  const p=this.p,s=this.stock,r=this.room
  if(p.cool>0||p.ladder)return
  p.pose=13;p.cool=18;p.action=action
  if(action==='shoot'){
   if(!s.ammo){this.say('Click! No bullets');this.sound('empty');return}
   s.ammo--; this.sound('shot');this.shake=3
   this.shots.push({x:p.x+p.dir*6,y:p.y-12,v:p.dir*5})
  }else if(action==='bomb'){
   if(!p.ground||this.bomb)return
   if(!s.tnt){this.say('No TNT! Retry from pause');this.sound('empty');return}
   s.tnt--;this.bomb={x:p.x+p.dir*4,y:p.y,t:fuseTicks,dir:p.dir};this.sound('fuse')
  }else{
   this.sound('poke')
   const reaches=o=>near(p.y,o.y,13)&&(o.x-p.x)*p.dir>=-3&&(o.x-p.x)*p.dir<=39
   for(const o of r.items)if(!o.used&&reaches(o)&&['switch','relay'].includes(o.type))this.activate(o)
   for(const a of r.traps)if(reaches({...a,x:a.x+(p.dir===1?0:a.w)}))this.trigger(a)
   for(const e of r.enemies)if(!e.gone&&reaches(e))e.stun=140
  }
 }
 explode(){
  const b=this.bomb,r=this.room
  this.sound('blast');this.shake=14; this.burst(b.x,b.y-5,54,'#ffb545');this.bomb=null
  for(const w of r.walls){
   if(w.type==='brick'&&!w.gone&&near(w.y,b.y,18)&&near(w.x+w.w/2,b.x,52)){
    w.gone=true; this.burst(w.x,w.y-25,24,'#ad8275')
   }
  }
  for(const e of r.enemies)if(!e.gone&&distance(e,b)<56)this.smash(e)
  if(distance(this.p,b)<54)this.kill('bomb')
 }
 solids(){
   const r=this.room
   return r.floors.concat(
    r.traps.filter(a=>a.type==='pit'&&!(a.timer>=11)),
    r.walls.filter(w=>!w.gone).map(w=>({x:w.x,y:w.y-48,w:w.w,h:w.type==='crawl'?35:48}))
   )
 }
 move(k){
  const p=this.p, r=this.room, last=this.last, solids=this.solids()
  const dx=Number(k.r)-Number(k.l),dy=Number(k.d)-Number(k.u)
  const climbable=r.climbs.find(a=>near(p.x,a.x,dy>0?5:9)&&p.y>=a.y-1&&p.y<=a.end+1&&
    ((dy<0&&p.y>a.y+1)||(dy>0&&p.y<a.end-1)))
  if(!k.f&&dy&&climbable&&!p.ladder&&(dy<0||!dx)&&(p.vy>=0||!last.u))p.ladder=climbable
  if(p.ladder){
    const l=p.ladder
    p.duck=false;p.ground=false;p.vy=0;p.coyote=0;p.x=l.x
    if(!k.f&&dy){p.y+=dy*1.35;p.walk+=.19}
    if(dx&&!dy&&!k.f&&!l.portal){p.ladder=null;p.x+=dx*2;return}
    if(l.portal&&((p.y<=23&&dy<0)||(p.y>=212&&dy>0))){
     const s=dy<0?'u':'d'
     const back=r.entry[0]===s&&r.entry[1]===l.x
     if(!this.transition(back)){p.ladder=null;p.y=s==='u'?64:184;p.ground=true}
     return
    }
    if(p.y<=l.y||p.y>=l.end){p.y=limit(p.y,l.y,l.end);p.ladder=null;p.ground=true}
    return
  }
  if(dx)p.dir=dx
  const overhead=solids.some(a=>p.x+5>a.x&&p.x-5<a.x+a.w&&p.y-21<a.y+(a.h||12)&&p.y>a.y)
  p.duck=p.ground&&(overhead||(!k.f&&k.d))
  const h=p.duck?11:21
  if(k.f){
    const action=k.u?'shoot':k.d?'bomb':dx?'poke':''
    if(action&&(!last.f||(k.u&&!last.u)||(k.d&&!last.d)||(!k.u&&!k.d&&dx&&(!last.l&&!last.r))))this.action(action)
  }
  if(k.u&&!last.u&&!k.f&&!p.duck&&p.coyote>0){
    p.vy=-2.85;p.ground=false;p.coyote=0;this.sound('jump')
  }
  p.running=!k.f&&!!dx
  if(p.running){
   p.x+=dx*(p.duck?.88:2)
   p.walk+=.30
   for(const a of solids){
    if(p.y>a.y&&p.y-h<a.y+(a.h||12)&&p.x+5>a.x&&p.x-5<a.x+a.w){
     p.x=dx>0?a.x-5:a.x+a.w+5
    }
   }
  }
  if(p.x<1||p.x>383){
   const back=p.x<1, [side,y]=back?r.entry:r.exit
   if(side===(back?'l':'r')&&near(y,p.y,25)&&this.transition(back))return
   p.x=limit(p.x,2,382)
  }
  p.vy=Math.min(p.vy+.15,5)
  let ny=p.y+p.vy
  p.ground=false
  for(const a of solids){
   if(p.x+4<=a.x||p.x-4>=a.x+a.w)continue
   const bottom=a.y+(a.h||12)
   if(p.y<=a.y&&ny>=a.y){ny=a.y;p.vy=0;p.ground=true}
   if(p.y-h>=bottom&&ny-h<bottom){ny=bottom+h;p.vy=0}
  }
  if(ny<h+17){ny=h+17;p.vy=0}
  p.y=ny;p.coyote=p.ground?5:p.coyote-1
  if(p.y>230)this.kill('fall')
 }
 hazards(){
  const r=this.room,p=this.p,h=p.duck?11:21
  if(r.rock){
   const b=r.rock
   b.x+=Math.min(2.16,1.3+this.age*.008)
   if(this.age%3===0)this.burst(b.x-6,b.y,2,'#d7ad87')
   if(Math.hypot(p.x-b.x,p.y-10-(b.y-30))<37)this.kill('rock')
  }
  for(const a of r.traps){
    const inside=p.x>a.x-2&&p.x<a.x+a.w+2
    if(inside&&near(p.y,a.y,3))this.trigger(a)
    if(a.type==='beam'){
     a.hot=(this.age+a.phase)%144<76
     if(a.hot&&inside&&p.y>a.y-46&&p.y-h<a.y)this.kill('beam')
    }
    if(a.timer==null)continue
    a.timer++
    const t=a.timer
    if(a.type==='dart'&&t===18){
     this.shots.push({x:a.x+7-61*a.dir,y:a.y-16,v:a.dir*3.1,dart:true})
     this.sound('shot')
    }
    if(a.type==='spikes'&&t>=5&&t<65&&inside&&p.y>a.y-13&&p.y<=a.y+2)this.kill('spikes')
    if(a.type==='press'){
      a.depth=Math.max(0,Math.min(48,(t-5)*6,(95-t)*1.5))
      if(inside&&a.depth>0&&p.y-h<a.y-48+a.depth&&p.y>a.y-48)this.kill('press')
    }
  }
  for(const b of this.shots){
   b.x+=b.v
   if(r.walls.some(w=>!w.gone&&b.x>=w.x&&b.x<w.x+w.w&&b.y>w.y-48&&b.y<w.y-(w.type==='crawl'?13:0)))b.done=true
   if(b.done)continue
   if(b.dart&&near(b.x,p.x,6)&&b.y>p.y-h&&b.y<p.y)this.kill('dart')
   for(const e of r.enemies)if(!e.gone&&near(b.x,e.x,7)&&near(b.y,e.y-12,11)){
    this.smash(e);b.done=true;break
   }
  }
  this.shots=this.shots.filter(b=>!b.done&&b.x>0&&b.x<384)
  for(const e of r.enemies){
    if(e.gone)continue
    if(e.stun>0){e.stun--;continue}
    e.x+=e.dir*e.speed/60
    if(e.x>=e.max||e.x<=e.min)e.dir*=-1
    if(near(e.x,p.x,11)&&p.y>e.y-20&&p.y-h<e.y)this.kill('guard')
  }
  if(this.bomb&&--this.bomb.t===0)this.explode()
 }
 step(keys={}){
   const k={...emptyKeys,...keys}
   if(this.mode==='ready'){
     if(!Object.values(k).some(Boolean))return
     this.mode='play'
   }
   if(this.shake>0)this.shake--
   for(const v of this.dust){v.x+=v.vx;v.y+=v.vy;v.vy+=.19;v.t--}
   this.dust=this.dust.filter(v=>v.t>0)
   if(this.mode==='dead'){
    if(++this.dead>=81){
      if(this.stock.life>0)this.restore()
      else this.mode='over'
    }
    return
   }
   if(this.mode!=='play')return
   if(this.note&&--this.note.t<=0)this.note=null
   this.age++
   for(const o of this.room.items)if(o.motionTicks>0)o.motionTicks--
   const prev=this.p
   if(this.p.cool>0)this.p.cool--
   if(this.p.pose>0)this.p.pose--
   this.move(k)
   if(this.p!==prev||this.mode!=='play'){
    this.last=k
    return
   }
   this.hazards()
   if(this.mode==='play')for(const o of this.room.items){
    if(!o.used&&!['switch','relay'].includes(o.type)&&near(o.x,this.p.x,11)&&near(o.y,this.p.y,17))this.activate(o)
   }
   this.last=k
 }
}
