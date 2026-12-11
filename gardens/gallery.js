(() => {
  const root = document.querySelector('.garden');
  if (!root) return;
  const art = root.querySelector('.garden-art');
  const poster = art.querySelector('img');
  const surface = root.querySelector('.garden-next');
  const title = root.querySelector('.garden-title');
  const buttons = [...root.querySelectorAll('[data-scene]')];
  const hint = root.querySelector('.garden-hint');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => motion.matches || document.documentElement.classList.contains('reading-mode');
  const scenes = [
    ['Wild', 'Bloom', '花墙起风'],
    ['Water', 'Garden', '雾中水庭'],
    ['Ochre', 'Hills', '赭色山坡'],
    ['Moonlit', 'Garden', '月下花园']
  ];
  const finalIndex = scenes.length - 1;
  let index = 0;
  const paintings = scenes.map((_, i) => {
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = i === 0 ? 'high' : 'low';
    img.src = 'gardens/hd-' + i + '.webp';
    return img;
  });
  // Both the animated canvas and the static fallback travel on the same image plane.
  const floatDuration = 1550;
  root.style.setProperty('--float-duration', floatDuration + 'ms');
  const outgoing = document.createElement('img');
  outgoing.className = 'garden-outgoing';
  outgoing.alt = '';
  outgoing.setAttribute('aria-hidden', 'true');
  root.insertBefore(outgoing, art);
  let paint = () => {};
  let floating = false;
  let requested = 0;
  let queuedButton = null;
  let settleTimer;

  function settle() {
    clearTimeout(settleTimer);
    floating = false;
    root.classList.remove('is-floating');
    if (queuedButton !== null) {
      const next = queuedButton;
      queuedButton = null;
      select(next, true);
    }
  }
  function select(n, direct = false) {
    if (n < 0 || n > finalIndex) return;
    if (floating && !isStill()) {
      if (direct) queuedButton = n;
      return;
    }
    requested = n;
    if (n === index) return;
    const nextImage = paintings[n];
    if (!nextImage.complete || !nextImage.naturalWidth) {
      nextImage.addEventListener('load', () => {
        if (requested === n) select(n, direct);
      }, {once: true});
      return;
    }
    root.dataset.direction = n > index ? 'forward' : 'backward';
    outgoing.src = paintings[index].src;
    index = n;
    root.dataset.plate = String(n + 1);
    poster.src = nextImage.src;
    paint(n);
    if (!isStill()) {
      floating = true;
      root.classList.remove('is-floating');
      void art.offsetWidth;
      root.classList.add('is-floating');
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, floatDuration);
    }
    title.querySelector('h1').replaceChildren(scenes[n][0] + ' ', Object.assign(document.createElement('em'), {textContent: scenes[n][1]}));
    title.querySelector('p').textContent = scenes[n][2];
    title.classList.remove('reveal');
    if (!isStill()) { void title.offsetWidth; title.classList.add('reveal'); }
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === n)));
    surface.setAttribute('aria-label', n === finalIndex ? '结束序章，浏览系列' : '切换下一幕');
    if (hint) hint.textContent = n === finalIndex ? '继续滚动进入系列' : '向上滑动换景';
  }
  function leave() {
    const next = document.getElementById('series-atlas') || root.nextElementSibling;
    next?.scrollIntoView({behavior: isStill() ? 'instant' : 'smooth', block: 'start'});
  }
  function advance(direction) {
    if (floating && !isStill()) return;
    if (direction > 0 && index === finalIndex) leave();
    else select(index + direction);
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i, true)));
  let lastSwipe = -Infinity;
  surface.addEventListener('click', () => {
    if (performance.now() - lastSwipe > 400) advance(1);
  });
  // Native scrolling outside the opening viewport is never intercepted.
  const atEntrance = () => {
    const box = root.getBoundingClientRect();
    return Math.abs(box.top) <= 2 && box.bottom > 0;
  };
  const overlayOpen = () => !!document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])');
  let wheelTime = -Infinity, wheelSign = 0, wheelAmount = 0, used = false;
  window.addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || overlayOpen() || !atEntrance() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const now = performance.now(), sign = Math.sign(e.deltaY);
    if (!sign) return;
    if (sign !== wheelSign || now - wheelTime > 210) { used = false; wheelAmount = 0; }
    wheelTime = now; wheelSign = sign;
    if (floating && !isStill()) {
      if (e.cancelable) e.preventDefault();
      used = true;
      return;
    }
    if (!used && ((index === finalIndex && sign > 0) || (index === 0 && sign < 0))) return;
    if (!e.cancelable) return;
    e.preventDefault();
    wheelAmount += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (!used && wheelAmount >= 22) { used = true; select(index + sign); }
  }, {passive: false});
  let touch = null;
  root.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && atEntrance() ? {x:e.touches[0].clientX,y:e.touches[0].clientY,dy:0} : null;
  }, {passive:true});
  root.addEventListener('touchmove', e => {
    if (!touch || e.touches.length !== 1) { touch = null; return; }
    const dx = e.touches[0].clientX - touch.x, dy = touch.y - e.touches[0].clientY;
    if (Math.abs(dx) > Math.abs(dy)) return;
    if ((!floating || isStill()) && ((dy > 0 && index === finalIndex) || (dy < 0 && index === 0))) { touch = null; return; }
    if (e.cancelable) { e.preventDefault(); touch.dy = dy; }
  }, {passive:false});
  root.addEventListener('touchend', () => {
    if (touch && Math.abs(touch.dy) > 30) { lastSwipe = performance.now(); select(index + Math.sign(touch.dy)); }
    touch = null;
  });
  root.addEventListener('touchcancel', () => {touch = null;});
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !atEntrance() || overlayOpen() ||
        e.target.closest('input,select,textarea,[contenteditable],header,dialog')) return;
    const direction = ['ArrowDown','ArrowRight','PageDown'].includes(e.key) ? 1 :
                      ['ArrowUp','ArrowLeft','PageUp'].includes(e.key) ? -1 : 0;
    if (!direction || (direction < 0 && !index)) return;
    if (direction > 0 && index === finalIndex && (!floating || isStill()) && e.key !== 'ArrowRight') return;
    e.preventDefault();
    if (!e.repeat) advance(direction);
  });

  let refreshMotion = () => {};
  function applyMotionPreference() {
    if (isStill()) {
      title.classList.remove('reveal');
      if (floating) settle();
    }
    refreshMotion();
  }
  motion.addEventListener('change', applyMotionPreference);
  new MutationObserver(applyMotionPreference).observe(document.documentElement, {
    attributes: true, attributeFilter: ['class']
  });

  // The picture underneath remains usable if the GPU context is unavailable or lost.
  const canvas = art.querySelector('canvas');
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  if (!gl) return;
  const vertex = 'attribute vec2 pos; varying vec2 uv; void main(){uv=vec2((pos.x+1.)*.5,(1.-pos.y)*.5); gl_Position=vec4(pos,0.,1.);}';
  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D picture;
    uniform vec2 crop;
    uniform float t,amplitude;
    void main(){
      vec2 v=(uv-.5)*crop+.5;
      float gust=sin(v.x*13.+v.y*5.-t*1.3)+.45*sin(v.x*32.-v.y*10.-t*1.85);
      v.x+=amplitude*.0048*gust*(.25+.75*uv.y);
      v.y+=amplitude*.0017*sin(v.x*16.-t)*cos(v.y*10.);
      gl_FragColor=texture2D(picture,v);
    }`;
  const program = gl.createProgram();
  for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,src); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return;
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program,'pos');
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const uniforms = Object.fromEntries(['picture','crop','t','amplitude'].map(k=>[k,gl.getUniformLocation(program,k)]));
  gl.uniform1i(uniforms.picture,0);
  const textures = [], strength=[1,.38,.74,.32];
  let frame=0, previousTime=0, visible=true, lost=false;
  function schedule(){
    if (!frame && visible && !document.hidden && !lost) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    if (!textures[index] || !visible || lost) return;
    if (now-previousTime<31) {schedule();return;}
    previousTime=now;
    const scale=Math.min(devicePixelRatio||1, 2.5, Math.sqrt(5000000/(canvas.clientWidth*canvas.clientHeight)));
    const w=Math.max(1,Math.round(canvas.clientWidth*scale)), h=Math.max(1,Math.round(canvas.clientHeight*scale));
    if (canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    const fixed=isStill();
    const ratio = w * paintings[index].naturalHeight / (h * paintings[index].naturalWidth);
    gl.uniform2f(uniforms.crop, Math.min(1, ratio), Math.min(1, 1 / ratio));
    gl.uniform1f(uniforms.amplitude, fixed ? 0 : strength[index]);
    gl.uniform1f(uniforms.t, now / 1000);
    gl.bindTexture(gl.TEXTURE_2D, textures[index]);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);canvas.style.opacity='1';
    if (!fixed) schedule();
  }
  paint=n=>{
    canvas.style.opacity='0';
    if (textures[n]) schedule();
  };
  paintings.forEach((img,i)=>{
    function upload(){
      if(lost||textures[i])return;
      const tex=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      textures[i]=tex;
      if(index===i)paint(i);
    }
    if(img.complete&&img.naturalWidth)upload();else img.addEventListener('load',upload,{once:true});
  });
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;
    if(visible)schedule();else{cancelAnimationFrame(frame);frame=0;}
  }).observe(root);
  new ResizeObserver(schedule).observe(root);
  refreshMotion = schedule;
  document.addEventListener('visibilitychange',schedule);
  canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.style.opacity='0';});
})();
