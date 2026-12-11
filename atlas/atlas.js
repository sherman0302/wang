(() => {
  const root = document.getElementById('series-atlas');
  if (!root) return;
  const board = root.querySelector('.atlas-board');
  const canvas = board.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const buttons = [...board.querySelectorAll('[data-atlas-target]')];
  const caption = root.querySelector('#atlas-caption');
  const locator = root.querySelector('#atlas-locator');
  const link = root.querySelector('#atlas-destination');
  const count = root.querySelector('#atlas-count');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = () => motion.matches || document.documentElement.classList.contains('reading-mode');
  const islands = [
    {x:187,y:240,label:'沙色肩线与酒红褶裥',material:'廓形研究',url:'collection.html',hue:30},
    {x:538,y:121,label:'品牌历史',material:'工作室档案',url:'history/'},
    {x:546,y:353,label:'秋冬衣橱',material:'数字时装',url:'app.html',hue:337}
  ];
  const chart = document.createElement('canvas');
  chart.className = 'atlas-chart';
  chart.setAttribute('aria-hidden', 'true');
  board.prepend(chart);
  canvas.className = 'atlas-flight';
  const ink = chart.getContext('2d');
  const W = 780, H = 505;
  function line(g,points,color,width=1) {
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function face(g,points,fill,stroke=fill,width=.7) {
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=width;g.stroke();
  }
  function ring(g,x,y,rx,ry,color,width=1) {
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function drawOrbit(g, island, mode) {
    g.save();
    g.translate(island.x, island.y);
    const radius=[100,105,93][mode];
    ring(g,0,17,radius*1.18,radius*.44,'#d1e3fa45');
    g.setLineDash([2,5]);ring(g,0,17,radius*1.28,radius*.49,'#d1e3fa42');g.setLineDash([]);
    g.restore();
  }
  function terrain(g, mode) {
    g.save();
    g.translate(spriteWidth / 2, spriteAnchor);
    if(mode===0){
      // A pleated shell sits on a sharply cantilevered architectural plinth.
      const slab=[[-103,4],[-39,-22],[96,-8],[111,12],[44,33],[-85,22]];
      face(g,slab.map(([u,v])=>[u,v+10]),'#76624e');
      face(g,slab,'#d8b690','#efcea5',1);
      const rear=[[-87,4],[-69,-43],[-40,-13],[-16,-79],[5,-26],[44,-65],[60,-16],[83,-39]];
      const front=rear.map(([u,v],k)=>[u+12,v+18-(k%2)*3]);
      for(let k=0;k<rear.length-1;k++){
        const pale=k%2===0;
        face(g,[rear[k],rear[k+1],front[k+1],front[k]],pale?'#ead5b6':'#967658','#f1d7ac',.85);
        face(g,[front[k],front[k+1],[front[k+1][0],19],[front[k][0],19]],pale?'#a18360':'#665540','#9a805d',.7);
        for(let j=1;j<6;j++){
          const f=j/6;
          line(g,[[rear[k][0]+(rear[k+1][0]-rear[k][0])*f,rear[k][1]+(rear[k+1][1]-rear[k][1])*f],
                  [front[k][0]+(front[k+1][0]-front[k][0])*f,front[k][1]+(front[k+1][1]-front[k][1])*f]],
               pale?'#a3886666':'#dbbe9555',.65);
        }
      }
      g.restore();return;
    }
    if(mode===2){
      // Three weightless ribbons curl across the island like draped lengths of silk.
      for(let band=0;band<3;band++){
        const N=65,mesh=[];
        for(let k=0;k<=N;k++){
          const t=k/N,theta=t*Math.PI*2.7+band*.35;
          const xx=-93+180*t+13*Math.sin(theta*1.2)+band*3;
          const yy=12-band*12-28*Math.sin(theta)-11*Math.sin(theta*2);
          const half=12+5*Math.sin(t*Math.PI);
          const twist=Math.cos(theta+.4);
          mesh.push([[xx-half*.45,yy-half*twist],[xx+half*.45,yy+half*twist]]);
        }
        for(let k=0;k<N;k++){
          const angle=k/N*Math.PI*2.7+band*.35;
          const light=42+23*Math.sin(angle)+band*6;
          face(g,[mesh[k][0],mesh[k+1][0],mesh[k+1][1],mesh[k][1]],
               'hsl(336 46% '+light+'%)');
          line(g,[mesh[k][0],mesh[k+1][0]],'#ffcfdbb3',1);
          line(g,[mesh[k][1],mesh[k+1][1]],'#752b4b',.7);
        }
      }
      g.restore();return;
    }
    // A stack of stitched swatches fans out like an open atelier archive.
    const fabrics=['#36544b','#719789','#b3a98c','#e0d4b4','#759586','#a8b9a5'];
    fabrics.forEach((fill,i)=>{
      g.save();g.translate(0,16-i*6);g.rotate((i-2)*.033);
      const cut=[[-91,-7],[-45,-39],[28,-37],[91,-10],[89,15],[32,36],[-66,24]];
      face(g,cut.map(([u,v])=>[u,v+3]),'#4b5c50');
      face(g,cut,fill,'#d0d3b2',.9);
      g.setLineDash([3,3]);line(g,[[-82,-5],[-43,-31],[27,-30],[80,-8],[78,11],[31,29],[-60,17],[-82,-5]],'#506653');g.setLineDash([]);
      if(i===fabrics.length-1){
        for(let j=0;j<8;j++)line(g,[[j*9-45,-24],[j*9-17,22]],'#f3e8c74d',.7);
        // Needle, eye and thread lying on the upper swatch.
        line(g,[[-32,13],[45,-17]],'#fff8df',2.3);
        ring(g,43,-17,4,1.7,'#374a41');
        g.beginPath();g.moveTo(46,-17);g.bezierCurveTo(89,-56,42,-63,25,-47);g.bezierCurveTo(5,-30,-1,-48,-17,-46);
        g.strokeStyle='#e8b97f';g.lineWidth=2;g.stroke();
      }
      g.restore();
    });
    g.restore();
  }
  // Art and label share one stationary target. Only the illustrated layers move.
  const spriteWidth = 234, spriteHeight = 146, spriteAnchor = 94;
  const sprites = buttons.map((button, i) => {
    const island = islands[i];
    button.style.left = island.x / W * 100 + '%';
    button.style.top = (island.y - spriteAnchor) / H * 100 + '%';
    button.style.width = spriteWidth / W * 100 + '%';
    button.style.height = spriteHeight / H * 100 + '%';
    const label = document.createElement('span');
    label.className = 'atlas-label';
    label.append(...button.childNodes);
    const lift = document.createElement('span');
    lift.className = 'atlas-lift';
    lift.setAttribute('aria-hidden', 'true');
    const float = document.createElement('span');
    float.className = 'atlas-float';
    const art = document.createElement('canvas');
    float.append(art);
    lift.append(float);
    button.append(lift, label);
    return art;
  });
  function makeChart() {
    const w=board.clientWidth,h=board.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
    if(!w||!h)return;
    canvas.width=chart.width=Math.round(w*dpr);canvas.height=chart.height=Math.round(h*dpr);
    ink.setTransform(chart.width/W,0,0,chart.height/H,0,0);
    for(let i=-600;i<1300;i+=42){
      line(ink,[[i,-10],[i+840,H+10]],'#a8c7e01a',.7);
      line(ink,[[i,-10],[i-840,H+10]],'#a8c7e01a',.7);
    }
    for(let i=1;i<67;i++){
      const x=(Math.sin(i*67.5)*4532.88%1+1)%1*W,y=(Math.sin(i*12.89)*572.56%1+1)%1*H;
      line(ink,[[x-2,y],[x+2,y]],'#e6eed354',.7);
      line(ink,[[x,y-2],[x,y+2]],'#e6eed354',.7);
    }
    ink.strokeStyle='#c2d7dd66';ink.lineWidth=1;ink.setLineDash([3,6]);ink.beginPath();
    ink.moveTo(187,257);ink.bezierCurveTo(223,92,340,235,538,138);
    ink.bezierCurveTo(718,67,735,313,546,370);ink.bezierCurveTo(405,419,293,287,187,257);
    ink.stroke();ink.setLineDash([]);
    islands.forEach((island, i) => {
      drawOrbit(ink, island, i);
      const art = sprites[i];
      art.width = Math.ceil(spriteWidth * chart.width / W);
      art.height = Math.ceil(spriteHeight * chart.height / H);
      const g = art.getContext('2d');
      g.setTransform(art.width / spriteWidth, 0, 0, art.height / spriteHeight, 0, 0);
      terrain(g, i);
    });
    paint();
  }
  let pos={x:337,y:324},goal={...pos},bearing=-.62;
  let selected=-1,route=-1,frame=0,last=0;
  const visited=new Set(),pressed=new Set();
  function land(i) {
    if(i===selected)return;
    selected=i;visited.add(i);const island=islands[i];
    root.dataset.zone=i;locator.textContent=island.material;caption.textContent=island.label;
    link.href=island.url;link.hidden=false;count.textContent=visited.size+' / 3';
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  function checkLanding() {
    const near=islands.findIndex(n=>Math.hypot(n.x-pos.x,n.y+10-pos.y)<43);
    if(near>=0)land(near);
  }
  function paint() {
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    if(route!==-1){
      ctx.setLineDash([3,5]);line(ctx,[[pos.x,pos.y],[goal.x,goal.y]],'#e6ffceba');ctx.setLineDash([]);
    }
    ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(bearing);
    face(ctx,[[18,0],[-13,11],[-6,0]],'#e7f7dd','#101b2e',1);
    face(ctx,[[18,0],[-13,-10],[-6,0]],'#fffcef','#101b2e',1);
    face(ctx,[[-6,0],[-9,4],[18,0]],'#92abac','#101b2e',.6);
    ctx.restore();
  }
  function run(now) {
    frame=0;const dt=last?Math.min(.04,(now-last)/1000):.016;last=now;
    if(pressed.size){
      const dx=Number(pressed.has('ArrowRight'))-Number(pressed.has('ArrowLeft'));
      const dy=Number(pressed.has('ArrowDown'))-Number(pressed.has('ArrowUp'));
      if(dx||dy){
        const len=Math.hypot(dx,dy);pos.x=Math.max(10,Math.min(W-10,pos.x+dx/len*dt*235));
        pos.y=Math.max(10,Math.min(H-10,pos.y+dy/len*dt*235));bearing=Math.atan2(dy,dx);goal={...pos};
        checkLanding();
      }
    }else{
      const dx=goal.x-pos.x,dy=goal.y-pos.y,dist=Math.hypot(dx,dy);
      if(dist>.6){
        const step=reduce()?1:Math.min(1,dt*(230+dist*2)/dist);
        pos.x+=dx*step;pos.y+=dy*step;bearing=Math.atan2(dy,dx);
      }
      if(Math.hypot(goal.x-pos.x,goal.y-pos.y)<=.6){
        pos={...goal};if(route>=0)land(route);else checkLanding();route=-1;
      }
    }
    paint();
    if(pressed.size||Math.hypot(goal.x-pos.x,goal.y-pos.y)>.6)wake();
    else last=0;
  }
  function wake(){if(!frame)frame=requestAnimationFrame(run)}
  const tilts = [-3, 5, -6];
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    const art = sprites[i];
    art.getAnimations().forEach(animation => animation.cancel());
    if (!reduce()) {
      const tilt = tilts[i];
      art.animate([
        { transform: 'translateY(0) scale(1)' },
        { transform: 'translateY(3%) scale(.97)', offset: .14 },
        { transform: 'translateY(-10%) rotate(' + tilt + 'deg) scale(1.05)', offset: .42 },
        { transform: 'translateY(1%) rotate(' + (-tilt * .35) + 'deg)', offset: .74 },
        { transform: 'none' }
      ], { duration: 830, easing: 'ease-in-out' });
    }
    pressed.clear();route=i;goal={x:islands[i].x,y:islands[i].y+10};wake();
  }));
  board.addEventListener('click',e=>{
    if(e.target.closest('button,a'))return;
    const rect=board.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width*W,y=(e.clientY-rect.top)/rect.height*H;
    route=-1;goal={x,y};board.focus({preventScroll:true});wake();
  });
  const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  board.addEventListener('keydown',e=>{
    if(!keys.includes(e.key))return;
    e.preventDefault();pressed.add(e.key);route=-1;wake();
  });
  board.addEventListener('keyup',e=>pressed.delete(e.key));
  function stopSteering(){pressed.clear()}
  window.addEventListener('blur',stopSteering);board.addEventListener('focusout',stopSteering);
  new IntersectionObserver(([entry]) => {
    board.classList.toggle('in-view', entry.isIntersecting);
  }).observe(board);
  new ResizeObserver(makeChart).observe(board);makeChart();
})();
