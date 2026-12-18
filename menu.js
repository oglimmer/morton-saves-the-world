const icons={
 play:['11........','1111......','111111....','11111111..','1111111111','1111111111','11111111..','111111....','1111......','11........'],
 pad:['..1111111111..','.111111111111.','111.111111.111','11...111111111','111.1111.11111','11111111111111','1111......1111','111........111'],
 sound:['.....1......','....11...1..','...111....1.','111111..1..1','111111...1.1','111111...1.1','111111..1..1','...111....1.','....11...1..','.....1......'],
 mute:['.....1......','....11......','...111......','111111.1...1','111111..1.1.','111111...1..','111111..1.1.','...111.1...1','....11......','.....1......'],
 full:['1111....1111','1..........1','1..........1','1..........1','............','............','............','............','1..........1','1..........1','1..........1','1111....1111'],
 pause:['111...111','111...111','111...111','111...111','111...111','111...111','111...111','111...111','111...111','111...111']
}
function surface(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
// Letterforms on a two-pixel grid. Build the bevels from the silhouette.
function makeLogo(){
 const c=surface(390,190)
 const glyphs={
  M:[[0,32],[0,0],[8,0],[13,13],[18,0],[26,0],[26,32],[18,32],[18,16],[13,28],[12,28],[8,16],[8,32]],
  O:[[0,27],[0,5],[5,0],[19,0],[24,5],[24,27],[19,32],[5,32]],
  R:[[0,32],[0,0],[19,0],[24,5],[24,16],[20,20],[25,32],[16,32],[12,22],[9,22],[9,32]],
  T:[[0,0],[24,0],[24,8],[16,8],[16,32],[8,32],[8,8],[0,8]],
  N:[[0,32],[0,0],[8,0],[17,16],[17,0],[25,0],[25,32],[17,32],[8,16],[8,32]]
 }
 const pixels=[]
 let offset=0
 for(const ch of 'MORTON'){
  const points=glyphs[ch], width=Math.max(...points.map(p=>p[0]))
  for(let y=0;y<32;y++) for(let x=0;x<width;x++){
   let inside=false
   points.forEach(([a,b],i)=>{
    const [u,v]=points[(i+1)%points.length]
    if((b>y+.5)!==(v>y+.5)&&x+.5<(u-a)*(y+.5-b)/(v-b)+a) inside=!inside
   })
   if(ch==='O'&&x>=8&&x<16&&y>=7&&y<25) inside=false
   if(ch==='R'&&x>=9&&x<16&&y>=7&&y<15) inside=false
   if(inside) pixels.push([offset+x,y])
  }
  offset+=width+4
 }
 const draw=(dx,dy,pad,color)=>{
  for(const [x,y] of pixels){
   const u=12+x+Math.floor((32-y)*.17)+dx,v=32+y-Math.floor(x*.092)+dy
   box(c,2*(u-pad),2*(v-pad),2+4*pad,2+4*pad,typeof color==='string'?color:color(x,y))
  }
 }
 draw(-2,7,3,ink);draw(0,0,3,ink);draw(-1,4,3,ink)
 draw(-2,6,1,'#792034');draw(-1,4,1,'#c0381d');draw(0,1,1,'#682023')
 draw(0,0,0,'#ec6311');draw(0,-1,0,'#fffac0')
 draw(0,0,0,(x,y)=>['#fff28d','#ffe45f','#ffdb39','#ffcb21','#ffb419','#ffa30e','#f98a0a','#f47908'][y>>2])
 // Wide red pennant under the title.
 for(let x=0;x<354;x++){
  const y=139-Math.floor(x*.092), cut=Math.max(0,16-Math.min(x,353-x))
  for(let j=0;j<44;j++){
    if(cut>Math.abs(21-j)+2)continue
    box(c,14+x,y+j,1,1,j<4||j>37||cut>0&&cut>Math.abs(21-j)-4?ink:j<6?'#ff7850':j>33?'#820f25':'#cc2226')
  }
 }
 for(const [dy,col] of [[3,'#821426'],[0,'#fffad4']]){
  for(let i=0;i<15;i++){
   const x=31+21*i
   print(c,'SAVES THE WORLD'[i],x,149-Math.floor((x-14)*.092)+dy,3,col,2,'left',.55)
  }
 }
 return c.canvas
}
function panel(c,x,y,w,h,fill,step=4){
 box(c,x+step,y,w-step*2,h,fill); box(c,x,y+step,w,h-step*2,fill)
}
function buttonArt(c,b,active){
 const {x,y,w,h,label,icon,primary,small}=b
 const light=primary||active
 const rim=light?'#fff39b':'#d0824e', face=light?'#ffc42d':'#422239'
 const fg=light?'#391729':cream
 const border=small?2:4
 panel(c,x,y+3,w,h,ink,border)
 panel(c,x,y,w,h,ink,border)
 panel(c,x+border,y+border,w-2*border,h-2*border,small?'#362031':light?'#c45316':'#231225',border)
 if(!small){
  panel(c,x+4,y+4,w-8,h-12,rim,4)
  panel(c,x+6,y+7,w-12,h-17,face,3)
  box(c,x+10,y+8,w-20,1,light?'#ffdc50':'#773944')
  box(c,x+7,y+h-12,w-14,3,light?'#f68a19':'#311529')
 }else if(active)panel(c,x+2,y+2,w-4,h-4,'#86422e',2)
 const mid=y+Math.floor(h/2)-(small?0:2)
 const size=b.size||3, thick=size===3?2:1
 let ix=x+w/2
 if(label){
   let length=label.length*(6*size+thick)-size
   ix-=(length+14)/2
   print(c,label,x+w/2+(icon?18:0),mid-Math.floor(7*size/2),size,fg,thick)
 }
 if(icon){
   const pic=icons[icon],z=small&&w<32?1:2
   sprite(c,pic,ix-pic[0].length*z/2,mid-pic.length*z/2,{1:small?cream:fg},z)
 }
}
const logo=makeLogo()
function titleArt(c,t){
 c.drawImage(logo,10,37)
 for(const [x,y,delay] of [[89,96,5],[275,130,39],[348,65,66]]){
   const r=Math.round(9*Math.max(0,Math.sin(t*.07+delay))**9)
   if(r){box(c,x-1,y-r,3,r*2+1,'#ffffd6');box(c,x-r,y-1,r*2+1,3,'#ffffd6');if(r>6)box(c,x-3,y-3,7,7,'white')}
 }
}
function menuButtons(mode,muted,full){
 const result=[]
 function add(id,label,x,y,w,h,icon,primary=false,size=2,small=false){
  result.push({id,label,x,y,w,h,icon,primary,size,small})
 }
 const menu=(id,label,y,primary=false)=>add(id,label,252,y,264,40,null,primary)
 if(mode==='title'){
  add('start','START GAME',69,241,266,54,'play',true,3)
  add('help','CONTROLS',69,307,266,54,'pad',false,3)
 }else if(mode==='help'){
  menu('back','BACK',338,true)
 }else if(mode==='paused'){
  menu('resume','RESUME',147,true)
  menu('help','CONTROLS',196)
  menu('retry','RESTART LEVEL',245)
  menu('home','TITLE SCREEN',294)
 }else if(mode==='next'){
  menu('continue','CONTINUE',281,true)
 }else if(mode==='over'||mode==='win'){
  menu(mode==='over'?'retry':'start',mode==='over'?'RETRY LEVEL':'PLAY AGAIN',245,true)
  menu('home','TITLE SCREEN',297)
 }
 if(mode==='play'||mode==='ready'){
  add('sound','',644,3,28,26,muted?'mute':'sound',false,1,true)
  if(full)add('full','',682,3,28,26,'full',false,1,true)
  add('pause','',722,3,28,26,'pause',false,1,true)
 }else{
  add('sound','',full?662:710,18,38,38,muted?'mute':'sound',false,1,true)
  if(full)add('full','',710,18,38,38,'full',false,1,true)
 }
 return result
}
function overlay(c,g,mode,t,buttons,focus){
 c.clearRect(0,0,768,432)
 if(mode==='title')titleArt(c,t)
 else if(!['play','ready','dead'].includes(mode)){
  box(c,0,0,768,432,'#0c091abb')
  const help=mode==='help',y=help?33:68,h=help?367:298
  panel(c,93,y,582,h,ink,8)
  panel(c,97,y+4,574,h-8,'#c57237',6)
  panel(c,100,y+7,568,h-14,'#29182c',5)
  const title=(str,y=101)=>print(c,str,384,y,3,gold,2)
  const line=(str,y,color=cream)=>print(c,str,384,y,2,color,1)
  if(help){
   title('CONTROLS',57)
   const lines=[
    ['LEFT / RIGHT','Run'],['UP','Jump or climb'],['DOWN','Duck, crawl or descend'],
    ['FIRE + UP','Shoot pistol'],['FIRE + DOWN','Light TNT and run!'],['FIRE + LEFT/RIGHT','Poke traps and switches']
   ]
   lines.forEach(([key,desc],i)=>{
    print(c,key,126,104+i*29,2,i<3?cream:gold,1,'left')
    print(c,desc,366,104+i*29,2,cream,0,'left')
   })
   line('Arrows or WASD   Fire is Space',288,gold)
   line('Hold fire first    Esc pauses',312)
  }else if(mode==='paused'){
   title('PAUSED',93);line(g.room.name,122)
  }else if(mode==='next'){
   const [name,location,...story]=chapters[g.stage+1]
   title(name,119);line(location,163,gold)
   story.forEach((s,i)=>line(s,209+i*25))
  }else if(mode==='over'){
   title('GAME OVER');line('Five helmets. One head.',153)
   line('Score  '+g.stock.score,198,gold)
  }else if(mode==='win'){
   title('LONDON SAVED!')
   line('The launch has been cancelled.',151)
   line('Morton requests a cup of tea.',177)
   line('Final score  '+g.stock.score,209,gold)
  }
 }
 for(const b of buttons){
  const active=b.id===focus
  buttonArt(c,active?{...b,y:b.y-2}:b,active)
  if(active&&!b.small) sprite(c,icons.play,b.x-17,b.y+b.h/2-5,{1:gold})
 }
}
