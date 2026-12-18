const colors={k:'#130f21',w:'#fffbdf',y:'#ffcb39',a:'#ff921a',b:'#913d28',t:'#d58536',s:'#ffad69',p:'#f46840',r:'#df1624',d:'#601f29',h:'#794134',g:'#91b2b9',v:'#454461',l:'#35f8de',u:'#067caa',e:'#175451'}
const head=[
 '.......kkk.......',
 '.....kkwwwkk.....',
 '....kwwyyyytk....',
 '...kwyyyyyyytk...',
 '...kyyyyyyyttk...',
 '...kbbbbbbbbbk...',
 '..ktttyyyyyyyykk.',
 '.kyyywwwwwwwwyyyk',
 '..kkhhkswwkskkk..',
 '...ksphswwkswkk..',
 '...kpshssssssssk.',
 '....khhkkkhhppk..',
 '....kshhhkkhhkk..',
 '.....kpppssskk...']
const body=[
 '....krrrrrrrk...',
 '...ktkkyyyhtk...',
 '...kyyktyhtyk...',
 '...ksskyhtttk...',
 '....kkhhhybbk...',
 '....kbbkbkbtk...',
 '....kyyyktttk...']
const leg=['.kssk.','.kwtk.','.khhkk','kbbbhk','kkkkkk']
const tuckedHead=[
 '.....kkkk.....',
 '...kkwwwykk...',
 '..kwyyyyyytk..',
 '..kbbbbbbbbk..',
 '.kyyywwwwwwykk',
 'kkkhhswwkswkkk',
 '..ksphwwkswkk.',
 '...khhsssssssk',
 '....khkkkhhpk.',
 '.....kppsskk..'
]
const crouchPose=[
 '.......kkkkkk....',
 'kkk...krrrrrdk...',
 'krrkkkrrrrrrrk...',
 '.kdrrrkyyyhytk...',
 '..kkkktyyytkkk...',
 '.....kttyythkk...',
 '....kbhtttkyytk..',
 '..kkkyyhkkkyttk..',
 '.khbkyyyytkkssk..',
 '.khbwwtttk.kwwk..',
 '.khhhhkkk.kbbbbk.',
 '.kkkkk....kkkkkk.'
]
const crawlBody=[
 'kkkk...kkkkkkk..',
 'krrrkkkrrrrrrdk.',
 '.kddrrdkyyytttk.',
 '...kkkhtyyhtttk.',
 '....kbyyhhbbkk..',
 '....ktttkk......'
]
function duckMorton(c,p,underCover){
 if(!p.running&&!underCover){
  sprite(c,crouchPose,-11,-12,colors)
  sprite(c,tuckedHead,-3,-15,colors)
  sprite(c,['kyytk...','ksskkkk.','.kpssssk','..kkkkk.'],-4,-8,colors)
  return
 }
 // The leading hand plants while the back knee draws in, then they swap.
 const reach=Math.round(Math.sin(p.walk)*2)
 sprite(c,['.kkk......','kbhk..kkkk','kbhkwksyyk','kbbwwssttk','.kkkkkkkk.'],-11-reach,-5,colors)
 sprite(c,crawlBody,-11,-10,colors)
 sprite(c,['.kyyk..','ktttk..','kssskk.','.kpsssk','..kkkkk'],4-reach,-5,colors)
 sprite(c,tuckedHead,-2,-12,colors)
 sprite(c,['..kkkk...','.kyyyk...','kttttk...','ksskk....','.kpssskk.','..kkkkkk.'],-4+reach,-6,colors)
}
function morton(c,p,t,dead,cause,underCover){
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.dir,1)
 if(dead){
  const flight=Math.min(1,dead/48),rise=Math.round(Math.sin(flight*Math.PI)*36)
  if(cause==='press'||cause==='rock'){
   c.scale(1.7,.21)
  }else if(cause==='fall'){
   sprite(c,head.slice(0,8),-8,-34-rise+Math.round(flight*35),colors)
   c.restore()
   return
  }else if(cause==='beam'||cause==='bomb'){
   c.translate(0,-rise)
   sprite(c,head.slice(0,8),-7,-25-Math.round(rise*.55),colors)
   sprite(c,['.kkkkkkkkkk.','kkwwkkwwkkk.','kkwkkkwkkkk.','kkkkkkkkkkk.','.kkkkkkkkk..','..kwwwwwk...','...kkkkk....','..kkkkkkk...','kkkkkkkkkkk.','.kkkkkkkkkk.','...kkkkk....','..kkk.kkk...','..kkk.kkk...'], -5,-16,colors)
   c.restore()
   return
  }else{
   c.translate(0,-rise-6)
   c.rotate(flight*Math.PI*2.5)
  }
 }
 if(p.duck&&!dead){
  duckMorton(c,p,underCover)
  c.translate(0,5)
 }else uprightMorton(c,p,t)
 if(p.pose>0&&p.action==='poke'){
   box(c,4,-10,35,3,ink);box(c,5,-9,33,1,'#ffb947')
   box(c,36,-11,2,2,cream)
 }else if(p.pose>0&&p.action==='shoot'){
   sprite(c,['kkkkkkkkk','kgggggggk','kvvkkkkkk','kvvk.....','kkkk.....'],5,-14,colors)
   if(p.pose>9)sprite(c,['.y..y','yywy.','ywwyy','yywy.','.y..y'],14,-15,colors)
 }
 c.restore()
}
function uprightMorton(c,p,t){
 const stride=p.ladder||p.running?Math.round(Math.sin(p.walk)*2):0
 const bounce=p.running||p.ladder?Math.abs(stride)-1:Math.round(Math.sin(t/11)*.65)
 sprite(c,leg,-5,-5+stride,colors)
 sprite(c,leg,1,-5-stride,colors)
 sprite(c,body,-8,-12+bounce,colors)
 sprite(c,['kkk...kkk','krrkkkrrk','.kdrrrdk.','..kkkkk..'],-12,-12+bounce+Math.round(Math.sin(t/5)),colors)
 sprite(c,head,-8,-25+bounce,colors)
 if(p.ladder){
  box(c,-4,-16,10,3,'#56262b')
  box(c,-4,-13,10,2,'#733731')
  box(c,-4,-11,10,2,'#fd3022')
 }
}
const masks=[
 ['..r..y..r..','..yrayary..','...ryyyr...','..kaaaaak..','.kyylylyyk.','kbyyyyyyybk','kyaakakaayk','kkylllllykk','.kyayayayk.','..kwwwwwk..','..kayyyak..'],
 ['...kkwkk...','..kyyyyuk..','.kyuyuyuyk.','kyuyuyuyuyk','kyyyyyyyyyk','kuybbbbbyuk','kybwkbkwbyk','kubbbbbbbuk','kybbyyybbyk','kuhbbbbbhuk','kyuhhhhhuyk'],
 ['..kkkkkkk..','.kgggggvvk.','.kgggvvvvk.','kgggggggggk','kkkkkkkkkkk','.khssssshk.','.kswkskwsk.','.kpssssspk.','..kpssspk..','...kkkkk...'],
 ['...kkkkk...','..kgggvvk..','.kvgvvvgvk.','kvvvvvvvvvk','kgggggggggk','kkkkkkkkkkk','.krrryrrrk.','.kvvvvvvvk.','..kgvvvgk..','..kvvgvvk..','...kkkkk...']
]
function enemy(c,e,stage,t){
 c.save();c.translate(Math.round(e.x),e.y);c.scale(e.dir,1)
 const b=stage===0?'#ab5832':stage===1?'#0389a1':stage===2?'#62755b':'#66769a'
 const step=e.stun?0:Math.round(Math.sin(t*.23))
 sprite(c,leg,-5,-5+step,colors);sprite(c,leg,0,-5-step,colors)
 box(c,-6,-12,12,9,ink);box(c,-5,-11,10,6,b);box(c,-4,-5,9,1,gold)
 box(c,-6,-9,4,4,'#efa468');box(c,1,-10,5,4,'#421e25')
 sprite(c,masks[stage],-6,-21-Math.abs(step),colors)
 if(stage<2){
  box(c,7,-16,2,16,ink);box(c,7,-14,1,13,'#ed9846')
  sprite(c,['..k..','.kwk.','kwwgk','kgggk','.kkk.'],5,-20,colors)
 }else{box(c,2,-10,13,3,ink);box(c,4,-10,10,1,'#97a3b2')}
 if(e.stun)print(c,'***',0,-30+step,1,gold)
 c.restore()
}
const tileColors=[
 ['#342433','#604048','#a16b4e','#daa25f','#59932b','#b6dd3c'],
 ['#441f32','#833631','#bb6737','#eca351','#d88a38','#ffe283'],
 ['#252136','#433956','#6a6882','#9891a4','#766c8a','#c0bdc9'],
 ['#1a1b29','#394052','#4b6469','#729197','#da7214','#ffc137']
]
function platform(c,a,stage){
 const [deep,shade,base,light,trim,top]=tileColors[stage]
 const {x,y,w}=a,height=y===184?34:12
 c.save();c.beginPath();c.rect(x,y,w,height+5);c.clip()
 box(c,x,y,w,height,ink)
 for(let row=0;row<height;row+=11){
  for(let i=x-(row%2)*10;i<x+w;i+=21){
   const f=Math.abs((i*57+row*79+y*3)%23)
   box(c,i+1,y+row+1,19,10,deep)
   box(c,i+1,y+row+1,18,8,row>12?shade:base)
   box(c,i+2,y+row+1,17,1,row>12?base:light)
   box(c,i+1,y+row+6,3+f%11,3,row>12?deep:shade)
   box(c,i+15,y+row+4,3,2,shade);box(c,i+4+f%7,y+row+3,2,1,light)
   if(stage===3)for(let k=3;k<18;k+=13)box(c,i+k,y+row+5,2,2,ink)
  }
 }
 box(c,x,y,w,4,trim);box(c,x,y,w,1,top)
 for(let j=x;j<x+w;j+=5){
   const q=(j*31+y*7)%17
   if(!stage){
    box(c,j,y+1,4,1+q%2,top);box(c,j+2,y+3,2,q%5,trim)
    if(q>11)box(c,j,y+4,3,2,'#326435')
   }else if(stage===3)for(let k=0;k<4;k++)box(c,j-k,y+k,2,1,ink)
   else box(c,j,y+1,1,2,shade)
 }
 c.restore()
}
function barrier(c,w){
 const {x,y,type,w:width}=w
 if(w.gone)return
 if(type==='gate'){
  box(c,x,y-48,width,48,ink)
  for(let i=1;i<width;i+=5){
   box(c,x+i,y-48,3,48,'#657182');box(c,x+i,y-48,1,48,'#c8d6dd')
  }
  for(const i of [6,33])box(c,x-1,y-48+i,width+2,4,'#433341')
  sprite(c,['.kyyyk.','.yk.ky.','kyyyyyk','kyykyyk','kaykyak','kkkkkkk'],x+3,y-28,colors)
 }else{
  const h=type==='crawl'?35:48
  box(c,x,y-48,width,h,ink)
  for(let j=0;j<h-4;j+=8)for(let i=1;i<width-1;i+=10){
    box(c,x+i,y-47+j,Math.min(9,width-i-1),7,type==='brick'?'#b25736':'#574653')
    box(c,x+i,y-47+j,Math.min(9,width-i-1),1,type==='brick'?'#ff9550':'#ae8780')
  }
  if(type==='brick'){
   for(let j=0;j<47;j++){
    const u=Math.round(Math.sin(j/3)*3)
    box(c,x+8+u,y-48+j,3,1,ink)
   }
   box(c,x-1,y-27,22,10,'#641c1c')
   print(c,'TNT',x+10,y-25,1,'#ffdf95')
  }
 }
}
function ladder(c,l){
 const h=l.end-l.y
 if(l.rope){
  box(c,l.x-2,l.y,5,h,ink);box(c,l.x-1,l.y,3,h,'#e69039')
  for(let j=1;j<h;j+=5)box(c,l.x-1,l.y+j,2,3,'#fff09a')
 }else{
  for(const i of [-7,5]){
   box(c,l.x+i-1,l.y,5,h,ink);box(c,l.x+i,l.y,3,h,'#a64625')
   box(c,l.x+i,l.y,1,h,'#fda950')
  }
  for(let j=0;j<h;j+=7){
   box(c,l.x-8,l.y+j,17,4,ink);box(c,l.x-7,l.y+j,15,2,'#cc6229');box(c,l.x-7,l.y+j,15,1,'#ffdc7f')
  }
 }
}
const switchMetal={...colors,m:'#657083',i:'#c8dce2',o:'#ff7356',r:'#ff302d',d:'#a81635'}
const switched={...switchMetal,o:'#a3ffad',r:'#38df76',d:'#108767'}
const leverBase=[
 '.......kkkkk.......',
 '......kywwwak......',
 '.....kyakkkabk.....',
 '...kkkykwvgkbkkk...',
 '..kiigakgvvkbggmk..',
 '..kgmvbakkkabvmvk..',
 '.kkvvvkbbaabkvvvkk.',
 'kwgggggkkkkkgggggmk',
 'kmwmmmmmmmmmmmmmvmk',
 'kkkkkkkkkkkkkkkkkkk'
]
const grip=[
 '..kkkkk..',
 '.koooork.',
 'kowwrorrk',
 'kowrrrrrk',
 'korrrrrdk',
 'krrrrrddk',
 'krrrddddk',
 '.kdddddk.',
 '..kkkkk..'
]
function gateLever(c,o){
 const {x,y}=o
 // Snap the shaft to the pixel grid as the handle travels over the pivot.
 const dx=Math.round(16*switchProgress(o))-8
 const height=Math.round(Math.sqrt(169-dx*dx))
 for(let i=0;i<=height;i++){
  const u=x+Math.round(dx*i/height),v=y-6-i
  box(c,u-2,v,5,1,ink)
  box(c,u-1,v,2,1,colors.g)
  box(c,u-1,v,1,1,cream)
 }
 sprite(c,leverBase,x-9,y-10,switchMetal)
 sprite(c,grip,x+dx-4,y-6-height-4,o.used?switched:switchMetal)
}
const relayBase=[
 '.kkkkkkkkkkkkkkk.',
 'kwiigggggggggggmk',
 'kgvkkkkkkkkkkkvmk',
 'kmvkoorrrrrrdkvvk',
 'kmvkdddddddddkvvk',
 'kvvkkkkkkkkkkkvvk',
 'kkyyykkkyyykkkyyk',
 'kyyykkkyyykkkyyyk',
 'kyykkkyyykkkyyykk',
 'kkkkkkkkkkkkkkkkk'
]
const relayButton=[
 '..kkkkkkkkk..',
 '.kooowwworok.',
 'kowwoorrrrrrk',
 'korrrrrrrrrdk',
 'krrrrrrrrrddk',
 'kdddddddddddk',
 '.kkkkkkkkkkk.'
]
function launchRelay(c,o,bob){
 const {x,y}=o
 const depth=Math.round(5*switchProgress(o))
 sprite(c,relayButton,x-6,y-16+depth,switchMetal)
 sprite(c,relayBase,x-8,y-10,o.used?switched:switchMetal)
 if(!o.used)print(c,'!',x,y-27+bob,1,gold,1)
}
function pickup(c,o,t){
 const x=o.x,y=o.y
 const bob=Math.round(Math.sin(t*.085+x)*1.6)
 if(o.type==='switch')return gateLever(c,o)
 if(o.type==='relay')return launchRelay(c,o,bob)
 if(o.used)return
 if(o.type==='gem'){
   sprite(c,['..kkkkkk..','.kwlllluk.','kwllwwlluk','kllwwlluuk','.kulllluk.','..kulluk..','...kuuk...','....kk....'],x-5,y-12+bob,colors)
   if((t+x)%60<9){box(c,x-5,y-15,1,5,cream);box(c,x-7,y-13,5,1,cream)}
 }else if(o.type==='idol'){
   sprite(c,['..kkkkkkk..','.kywwyyyak.','kyyyyyyyyyk','kyakyyykayk','kyaakakaayk','.kyyyyyyak.','..kyaayak..','..kyyyyak..','...kyyak...','..kyyyyak..','.kywwyyyak.','kkkkkkkkkkk'],x-5,y-15+bob,colors)
 }else if(o.type==='crate'){
  sprite(c,['kkkkkkkkkkkkkkkkk','kyyyyyyyyyyyyyyyk','kthhbhhhbhhhhhtbk','kthtttttttttthtbk','kthbtttwwtttthtbk','kthbtttwwtttthtbk','kthbtwwwwwwtthtbk','kthbtwwwwwwtthtbk','kthbtttwwtttthtbk','kthbtttwwtttthtbk','kthhhhhhhhhhhttbk','kttttttttttttttbk','kbbbbbbbbbbbbbbbk','kkkkkkkkkkkkkkkkk'],x-8,y-14,colors)
 }else{
   box(c,x-10,y-26,21,26,ink)
   sprite(c,body,x-8,y-12,{...colors,y:'#629375'})
   sprite(c,['.kkkkkkkk.','kggggggggk','kgeeeeeegk','khsssssshk','kswkskwksk','.kssssssk.','.kppwwppk.','..kkkkkk..'],x-5,y-19,colors)
   for(let i=-9;i<11;i+=6)box(c,x+i,y-25,2,25,'#837c82')
   print(c,'POW',x,y-35+bob,1,cream)
 }
}
function boulder(c,b){
 c.save();c.translate(Math.round(b.x),b.y-30);c.rotate(b.x/30)
 const rings=['#170f1c','#bc8764','#855645','#64404a','#442938','#ab7555','#513041','#88604a','#553345']
 for(const [i,r] of [31,29,27,24,21,19,16,14,10].entries()){
   for(let j=-r;j<=r;j++){
    const w=Math.round(Math.sqrt(r*r-j*j))
    box(c,-w,j,2*w,1,rings[i])
   }
 }
 for(let i=0;i<8;i++){
   c.rotate(Math.PI/4);box(c,-1,-29,2,7,'#3b2432');box(c,3,-26,4,2,'#e9ad75')
   box(c,-2,-15,4,4,'#bc7f51')
 }
 box(c,-6,-6,12,12,'#dc9c65');box(c,-3,-3,6,6,'#442d34')
 c.restore()
}
// Small imperfections in the floor mark the trigger, not its full reach.
function trapWear(c,{x,y,w,type},stage){
 const mid=x+Math.floor(w/2)
 const [deep,,base,light]=tileColors[stage]
 if(type==='pit'){
  sprite(c,[
   '....kk...',
   '...kkh...',
   '..kkh....',
   '...kkh..k',
   '....kkkk.',
   '...kkh...',
   '..kkh....',
   '.kh......'
  ],mid-4,y,{k:ink,h:light})
 }else if(type==='spikes'){
  for(const dx of [-6,0,6]){
   box(c,mid+dx-1,y,3,2,deep)
   box(c,mid+dx-1,y+2,2,1,light)
  }
 }else if(type==='dart'||type==='press'){
  box(c,mid-6,y,12,3,deep)
  box(c,mid-5,y-1,10,3,base)
  box(c,mid-4,y-1,8,1,light)
  for(const dx of [-4,3])box(c,mid+dx,y,1,1,deep)
 }
}
function hazardArt(c,a,stage){
 const {x,y,w,timer}=a
 if(timer==null)trapWear(c,a,stage)
 if(a.type==='beam'){
   box(c,x-2,y-48,12,4,ink);box(c,x-2,y-4,12,4,ink)
   for(const dy of [-45,-5])box(c,x,y+dy,w,2,a.hot?'red':'#43f69d')
   if(a.hot){
    box(c,x,y-44,w,40,'#ff153388');box(c,x+2,y-44,4,40,'#f33');box(c,x+3,y-44,2,40,cream)
   }else for(let j=0;j<41;j+=6)box(c,x+3,y-j,1,2,'#f96663')
 }else if(a.type==='spikes'&&timer){
   for(let i=0;i<w;i+=6){
    const h=timer>=65?2:Math.min(14,3*timer)
    for(let j=0;j<h;j++){
     const n=Math.floor(j/5)
     box(c,x+i+2-n,y-h+j,n*2+2,1,'#4e4256')
     box(c,x+i+3-n,y-h+j,n+1,1,cream)
    }
   }
 }else if(a.type==='press'&&a.depth){
   box(c,x,y-48,w,a.depth,ink)
   for(let i=2;i<w;i+=7)box(c,x+i,y-48,4,a.depth,'#696175')
   box(c,x,y-55+a.depth,w,7,'#b64421')
   for(let j=0;j<w;j+=6)box(c,x+j,y-55+a.depth,3,5,gold)
 }else if(a.type==='dart'&&timer&&timer<21)print(c,'!',x+6,y-30,1,'#ff6246',1)
}
function pointer(c,side,v,t){
 c.save()
 const pulse=Math.round(Math.sin(t*.14)*2)
 c.translate(side==='r'?374:v,side==='r'?v-16:side==='u'?29:205)
 c.rotate(side==='r'?0:side==='u'?-Math.PI/2:Math.PI/2)
 sprite(c,['....kk....','....kyk...','....kyyk..','kkkkkyyyk.','kyyyyyyyyk','kyyyyyyyyk','kkkkkyyyk.','....kyyk..','....kyk...','....kk....'],-5+pulse,-5,colors)
 c.restore()
}
const dynamiteStick=[
 '.kkkkk.',
 'kpsspdk',
 'kprrrdk',
 'kprrrdk',
 'kprrrdk',
 'kwwwytk',
 'kwwwytk',
 'kprrrdk',
 'kprrrdk',
 'kprrrdk',
 'kprrrdk',
 'kdrrddk',
 '.kkkkk.'
]
// Follow the bent cord back to the stick as the fuse burns down.
const fusePath=[[0,0],[0,-1],[0,-2],[1,-3],[2,-4],[3,-4],[4,-4],[5,-3],[6,-3],[7,-3],[8,-4]]
function litDynamite(c,{x,y,t,dir}){
 const end=Math.floor(t*(fusePath.length-1)/fuseTicks)
 for(let i=0;i<=end;i++){
  const [u,v]=fusePath[i]
  box(c,x+dir*u-1,y-14+v,3,3,ink)
 }
 for(let i=0;i<=end;i++){
  const [u,v]=fusePath[i]
  box(c,x+dir*u,y-13+v,1,1,colors.s)
 }
 sprite(c,dynamiteStick,x-3,y-13,colors)
 const [u,v]=fusePath[end],sx=x+dir*u,sy=y-13+v
 const flicker=Math.floor(t/3)%2
 box(c,sx-1,sy-1,3,3,colors.a)
 box(c,sx-2+flicker,sy,5-2*flicker,1,gold)
 box(c,sx,sy-2-flicker,1,4+flicker,cream)
 box(c,sx-3,sy-2-flicker,1,1,gold)
 box(c,sx+3+flicker,sy-3+flicker,1,1,colors.a)
}
function hud(c,g){
 const s=g.stock
 box(c,0,0,384,18,'#130f21')
 box(c,0,17,384,1,'#975030')
 sprite(c,head.slice(0,13),5,2,colors)
 print(c,'X'+s.life,31,5,1,cream,1)
 sprite(c,['.y..y..y.','wy.wy.wy.','wy.wy.wy.','wa.wa.wa.','wa.wa.wa.','aa.aa.aa.','aa.aa.aa.','bb.bb.bb.','yy.yy.yy.'],53,4,colors)
 print(c,String(s.ammo).padStart(2,'0'),74,5,1,cream,1)
 sprite(c,dynamiteStick,97,3,colors)
 sprite(c,['.ss.y','s..wy','s...y'],100,1,colors)
 print(c,String(s.tnt).padStart(2,'0'),118,5,1,cream,1)
 print(c,chapters[g.stage][0]+' '+(g.index%8+1)+'/8',206,5,1,gold)
 print(c,String(s.score).padStart(6,'0'),317,5,1,cream,1,'right')
}
function drawWorld(c,g,t,atlas){
 const r=g.room,p=g.p
 c.save()
 box(c,0,0,384,216,ink)
 if(g.shake)c.translate(Math.round(Math.random()*g.shake/2-g.shake/4),Math.round(Math.random()*g.shake/2-g.shake/4))
 if(atlas.width){
   const w=Math.floor(atlas.width/2),h=Math.floor(atlas.height/2),inset=(g.index%4)*19
   c.save()
   if(g.index%2){c.translate(384,0);c.scale(-1,1)}
   c.drawImage(atlas,w*(g.stage%2)+inset,Math.floor(g.stage/2)*h+inset,w-inset*2,h-inset-1,0,18,384,198)
   c.restore()
 }
 if(g.index!==0)box(c,0,18,384,198,'#100d26'+(g.stage===0?'87':'5e'))
 for(const a of r.floors)platform(c,a,g.stage)
 for(const a of r.traps)if(a.type==='pit'&&!(a.timer>=11))platform(c,a,g.stage)
 for(const w of r.walls)barrier(c,w)
 for(const l of r.climbs)ladder(c,l)
 for(const a of r.traps)hazardArt(c,a,g.stage)
 for(const o of r.items)pickup(c,o,t)
 pointer(c,...r.exit,t)
 for(const e of r.enemies)if(!e.gone)enemy(c,e,g.stage,t)
 if(r.rock)boulder(c,{...r.rock,x:r.rock.x+(g.mode==='dead'&&g.cause==='rock'?g.dead*2:0)})
 for(const s of g.shots)box(c,s.x-3,s.y,s.dart?8:5,2,s.dart?'#ff3e22':gold)
 for(const v of g.dust)box(c,v.x,v.y,2,2,v.color)
 const underCover=p.duck&&r.walls.some(w=>w.type==='crawl'&&p.y===w.y&&p.x+10>w.x&&p.x-10<w.x+w.w)
 morton(c,p,t,g.mode==='dead'||g.mode==='over'?g.dead:0,g.cause,underCover)
 if(g.bomb)litDynamite(c,g.bomb)
 c.restore()
 hud(c,g)
 const dead=g.mode==='dead',ready=g.mode==='ready'
 if(dead||ready||g.note){
   const msg=dead?gags[g.cause]:ready?'Right to run!':g.note.msg
   const y=dead?95:ready?119:199
   const x=ready?94:192
   const w=msg.length*7+14
   panel(c,x-w/2,y-5,w,17,'#150d22ee',2)
   print(c,msg,x,y,1,dead?'#ffac80':gold,1)
 }
 if(ready){
  panel(c,88,26,208,29,'#180f22dc',3)
  print(c,chapters[0][1],192,31,1,gold,1)
  print(c,chapters[0][2],192,43,1,cream)
 }
}
