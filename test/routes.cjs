// Run the campaign at 60Hz using only player inputs. Waypoints are feet positions.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const Adventure=vm.runInNewContext(['pixel','rooms','game'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+'\nAdventure')
const routes=[
 '162 J 279 J R',
 '56 J 271 154 U > S 324 U U',
 '290 < P 158 < P 79 U 111 > P 197 U 190 < P 48 U',
 '136 J 212 > S 311 U 258 U 277 > P R',
 '50 C145 156 J 333 W < S 112 D 183 B 120 W 252 J 330 D',
 '278 < P 237 < P 118 D 54 D 96 J 185 > S 283 C366 R',
 '73 > P 177 > P 320 U > P 292 < S 146 U 52 U',
 '129 J 203 > S 340 U 286 < P 146 U 181 J 275 > P R',
 '50 > P 127 > P 202 C278 > S R',
 '75 > P 161 > P 248 U 216 < P 100 U 175 J 248 > P 330 U',
 '> P < S 166 < P 61 U 79 C165 181 U 111 < P 48 U',
 '124 J 242 B 182 W 339 U 303 < P 203 U 252 > P R',
 '107 J 181 > P 312 278 < P < S 99 D 127 > P 216 C302 330 D',
 '310 < P 211 < P 89 D 45 < P 298 D 309 > P R',
 '97 B 30 W 208 > P 339 U 320 < P 203 U 192 < P 129 < P 52 U',
 '134 J 207 > P 314 U 248 < P 185 < S 97 U 120 > P 202 J 265 > S R',
 '117 U > S 267 > P 117 D 171 > P R',
 '45 C120 135 > P 230 U < S 66 U 92 > P 218 > P 330 U',
 '304 < P 222 L < S 89 U 180 B 112 W 280 U < S 151 < P 48 U',
 '87 > P > S 361 334 U 286 < P 229 < P 119 U 127 J 231 > P R',
 '> S 269 330 > P 221 < P 63 D C160 > S 330 D',
 '< S 178 < P 64 D 89 > P 162 J 227 > P 358 305 D 314 > P R',
 '97 B 30 W > S 347 U 320 < P 224 < P 85 < P 95 U 52 U',
 '128 J 202 > S 322 U 291 < P 211 < P 114 U 196 J 276 > P R',
 '52 E 113 C201 E 239 > S R',
 '54 > P 151 E 321 U < S 101 < P 146 U 188 > P 252 > P 330 U',
 '296 E 222 L 166 < S 96 U 119 > P 333 > P 291 U 166 E 48 U',
 '123 B 60 W 197 > P 346 U 315 < P < S 98 U 128 J 201 E 307 > P R',
 '39 E 96 C174 179 > P 298 W < S 333 > P 72 D 188 E 244 > P 330 D',
 '269 E 212 < P 111 D 160 J 332 > P 286 D 311 > P R',
 '99 B 39 W 186 E 234 > S 346 U 309 < P 216 < P 92 < P 116 U 52 U',
 '132 J 209 E 263 > P 345 U < S 177 < P 58 < P 83 U 110 E 165 J 281 > P R'
]
function run(g,route){
 const start=g.index
 const tick=(...keys)=>g.step(Object.fromEntries(keys.map(k=>[k,true])))
 const wait=n=>{for(let j=0;j<n;j++)tick()}
 let cmd
 try{
  for(cmd of route.split(' ')){
   if(g.index!==start)break
   const p=g.p
   const walk=(x,duck=false)=>{
    for(let i=0;i<230&&Math.abs(p.x-x)>1&&['play','ready'].includes(g.mode);i++){
     tick(x>p.x?'r':'l',duck?'d':'')
    }
    assert(Math.abs(p.x-x)<=1)
   }
   if(+cmd)walk(+cmd)
   else if(cmd.startsWith('C'))walk(+cmd.slice(1),true)
   else if(cmd==='>')tick('r')
   else if(cmd==='<')tick('l')
   else if(cmd==='W')wait(105)
   else if(cmd==='E'){
    const a=g.room.traps.find(a=>a.type==='beam'&&a.y===p.y&&Math.abs(a.x-p.x)<40)
    for(let j=0;j<144&&(g.age+a.phase)%144!==78;j++)tick()
   }
   else if(cmd==='P'){
    tick();tick('f',p.dir===1?'r':'l')
    for(let j=0;j<99;j++)tick(g.room.traps.some(a=>a.type==='dart'&&a.timer>0&&a.timer<65)?'d':'')
   }
   else if(cmd==='S'){tick();tick('f','u');wait(20)}
   else if(cmd==='B'){tick();tick('f','d');tick()}
   else if(cmd==='U'||cmd==='D'){
    const y=p.y
    tick()
    for(let j=0;j<53&&g.index===start;j++){
     tick(cmd==='U'?'u':'d')
     if(!p.ladder&&p.ground&&p.y!==y)break
    }
   }else if(cmd==='J'||cmd==='L'){
    const dir=cmd==='J'?'r':'l'
    tick(dir,'u')
    for(let j=0;j<50&&!p.ground&&g.index===start;j++)tick(dir)
   }else if(cmd==='R'){
    for(let j=0;j<200&&g.index===start&&g.mode==='play';j++)tick('r')
   }
   if(process.argv.slice(2).includes(String(start)))console.log(start,cmd,p.x,p.y,p.ground,!!p.ladder,p.vy);assert.notEqual(g.mode,'dead')
  }
  assert(g.index===start+1||['win','next'].includes(g.mode))
  return true
 }catch(err){
  console.log('Room',start,g.room.name,'command',cmd,'at',g.p.x,Math.round(g.p.y),g.mode,g.cause||'',err.message.split('\n')[0])
  return false
 }
}
let failures=0
for(let i=0;i<32;i++){
 const g=new Adventure()
 g.start(Math.floor(i/8))
 if(i%8)g.enter(i)
 if(!run(g,routes[i]))failures++
}
assert.equal(failures,0)
const campaign=new Adventure()
for(let i=0;i<32;i++){
 assert.equal(campaign.index,i)
 assert(run(campaign,routes[i]))
 if(i%8===7){
   if(i>=16)assert.equal(campaign.stock.targets,3)
   console.log(campaign.stage+1,campaign.stock)
   if(i<31){
    assert.equal(campaign.mode,'next')
    campaign.start(campaign.stage+1,campaign.stock.score)
   }
 }
}
assert.equal(campaign.mode,'win')

// A failed attempt must rewind both the resource counters and the actual room.
const life=new Adventure()
assert(run(life,routes[0]))
assert(run(life,routes[1]))
const saved={...life.stock}
assert.equal(life.index,2)
life.step({f:true,u:true})
assert.equal(life.stock.ammo,saved.ammo-1)
assert(run(life,routes[2]))
assert.equal(life.index,3)
life.step({f:true,d:true})
for(let i=0;i<89;i++)life.step()
assert.equal(life.mode,'dead')
assert.equal(life.cause,'bomb')
for(let i=0;i<81;i++)life.step()
assert.equal(life.index,2)
assert.deepEqual({...life.stock},{...saved,life:saved.life-1})
assert(life.room.walls.every(w=>!w.gone))
assert(life.room.items.every(o=>!o.used))
assert(life.room.traps.every(a=>a.timer==null))
assert(run(life,routes[2]))

// The stick can stun without consuming ammo. Contact is lethal once it wears off.
const guardGame=new Adventure()
guardGame.enter(1)
guardGame.p.x=170
guardGame.p.y=124
guardGame.step({f:true,r:true})
const enemy=guardGame.room.enemies[0]
assert(enemy.stun>0)
assert.equal(guardGame.stock.ammo,5)
guardGame.p.x=enemy.x
for(let i=0;i<141;i++)guardGame.step()
assert.equal(guardGame.cause,'guard')

// No movement until the first input, then the boulder reliably catches a dawdler.
const chase=new Adventure()
for(let i=0;i<300;i++)chase.step()
assert.equal(chase.mode,'ready')
for(let i=0;i<5;i++){
 chase.step({r:true})
 for(let j=0;j<145;j++)chase.step()
 assert.equal(chase.cause,'rock')
 assert.equal(chase.stock.life,4-i)
}
assert.equal(chase.mode,'over')
console.log('Campaign, checkpoints, TNT, stun, boulder and game over passed.')
