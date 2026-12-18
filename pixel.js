// Fixed-width pixel lettering shared by the menus, signs and HUD.
const font = {
 A:'0e11111f111111', B:'1e11111e11111e', C:'0f10101010100f', D:'1e11111111111e',
 E:'1f10101e10101f', F:'1f10101e101010', G:'0f10101711110f', H:'1111111f111111',
 I:'1f04040404041f', J:'0702020212120c', K:'11121418141211', L:'1010101010101f',
 M:'111b1515111111', N:'11191915131311', O:'0e11111111110e', P:'1e11111e101010',
 Q:'0e11111115120d', R:'1e11111e141211', S:'0f10100e01011e', T:'1f040404040404',
 U:'1111111111110e', V:'111111110a0a04', W:'1111111515150a', X:'11110a040a1111',
 Y:'11110a04040404', Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'1e01010e10101f',3:'1e01010e01011e',
 4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',
 8:'0e11110e11110e',9:'0e11110f01010e','!':'04040404040004','?':'0e110102040004',
 '.':'00000000000606',',':'00000000000604',"'":'06060400000000','-':'0000001f000000',
 '+':'0004041f040400','/':'01010204081010',':':'00060600060600','>':'00100804081000',
 '<':'00010204020100','*':'000a040a000000'
}
const ink='#160f20', cream='#fff5cd', gold='#ffcd3c'
function box(c,x,y,w,h,color) {
 c.fillStyle=color
 c.fillRect(Math.round(x),Math.round(y),w,h)
}
function print(c,msg,x,y,s=1,color=cream,bold=0,align='center',slant=0) {
 const w=msg.length*(6*s+bold)-s
 if(align==='center') x-=Math.floor(w/2)
 if(align==='right') x-=w
 for(const char of msg.toUpperCase()){
   const glyph=font[char]
   if(glyph) for(let j=0;j<7;j++){
     let row=parseInt(glyph.slice(2*j,2*j+2),16)
     for(let i=0;i<5;i++) if(row & (16>>i)) box(c,x+i*s+slant*(6-j),y+j*s,s+bold,s,color)
   }
   x+=6*s+bold
 }
}
function sprite(c,rows,x,y,palette,s=1){
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++) if(palette[row[i]]) box(c,x+s*i,y+s*j,s,s,palette[row[i]])
 })
}
