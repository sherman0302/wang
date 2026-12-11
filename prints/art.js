function paint(canvas, mode, value=50){
  const ctx=canvas.getContext('2d'), w=1000,h=560;
  canvas.width=w;canvas.height=h;
  let seed=3209;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  function ridge(x,i){
    const a=x*.0028+i*2.34;
    return 197+i*65+61*Math.sin(a*1.9)+32*Math.sin(a*3.3+.4)+15*Math.sin(a*8.2)+5*Math.sin(a*22)+1.8*Math.sin(x*.71);
  }
  ctx.fillStyle='#f5efdf';ctx.fillRect(0,0,w,h);
  if(mode===2){
    ctx.fillStyle='#232e33';ctx.fillRect(0,0,w,h);
    for(let i=0;i<89000;i++){
      const x=rand()*w,y=rand()*h;
      const rad=Math.hypot((x-505)*.84,y-270),ang=Math.atan2(y-270,(x-505)*.84);
      const ring=rad+18*Math.sin(ang*3+rad*.011)+7*Math.sin(ang*8-rad*.025)+2*Math.sin(x*.1);
      const relief=Math.cos(ring*.22)*.38+Math.cos(ring*.067)*.16+.47;
      if(rand()<relief*(.35+value*.009)&&rad<210+25*Math.sin(ang*3)){
        ctx.fillStyle=rand()>.91?'#b05a3c':'#dfd8bd';ctx.fillRect(x,y,2+rand()*3,1+rand()*2);
      }
    }
  } else {
    circle(mode===0?714:506,mode===0?118:165,mode===0?72:110,'#c65334');
    const colors=mode===0?['#9baeb2','#688798','#405e73','#233e52','#192f41']:['#cca671','#bd7149','#9e5337','#754735','#4c3530'];
    for(let i=0;i<5;i++){
      const shift=mode===1?(value-50)*.95*(i%2?1:-1):0;
      const top=x=>ridge(x+shift,i);
      ctx.beginPath();ctx.moveTo(-2,h);for(let x=-2;x<w+3;x+=2)ctx.lineTo(x,top(x));ctx.lineTo(w+2,h);ctx.closePath();
      ctx.fillStyle=colors[i];ctx.fill();ctx.save();ctx.clip();
      for(let x=-120;x<w+100;x+=mode===0?2.8+(100-value)*.063:5){
        let y=top(x)+rand()*12;ctx.beginPath();ctx.moveTo(x,y);
        const slope=(top(x+9)-top(x-9))/18;
        const dx=Math.max(-1,Math.min(1,slope))*(-18)-12, len=12+rand()*90;
        ctx.bezierCurveTo(x+dx*.45,y+len*.22,x+dx*.8,y+len*.7,x+dx-7,y+len);
        ctx.strokeStyle='rgba(248,238,210,'+(.25+rand()*.43)+')';ctx.lineWidth=.8+rand()*1.6;ctx.stroke();
      }
      ctx.restore();
    }
  }
  for(let n=0;n<19000;n++){ctx.fillStyle=rand()>.5?'rgba(247,238,208,.19)':'rgba(37,35,28,.08)';ctx.fillRect(rand()*w,rand()*h,1+rand()*2,1)}
}
document.querySelectorAll('canvas[data-mode]').forEach(c=>paint(c,Number(c.dataset.mode)));
const input=document.querySelector('input[type=range]');
if(input){
 const c=document.querySelector('canvas'), out=document.querySelector('output');
 function update(){out.textContent=input.value;paint(c,Number(c.dataset.mode),Number(input.value))}
 input.addEventListener('input',update);
 document.querySelector('#reset').onclick=()=>{input.value=50;update()};
}
