const looks=[['沙色轻风衣','翻领、肩袢与束腰的轮廓','sand.webp'],['酒红斜肩缎面裙','斜领、腰褶与缎面光泽','bordeaux.webp']];
const by=id=>document.getElementById(id);
let index=0, installPrompt=null, saved=[];
try{saved=JSON.parse(localStorage.getItem('sw-looks')||'[]').filter(i=>i===0||i===1)}catch{}
function render(){
 const [name,desc,src]=looks[index];by('name').textContent=name;by('desc').textContent=desc;
 by('photo').src=src;by('photo').alt=desc;
 by('save').textContent=saved.includes(index)?'取消收藏':'收藏造型';by('save').setAttribute('aria-pressed',String(saved.includes(index)));
 by('items').replaceChildren();if(!saved.length)by('items').textContent='还没有收藏的造型。';
 saved.forEach(i=>{const b=document.createElement('button');b.textContent=looks[i][0];b.onclick=()=>{index=i;render()};by('items').append(b)});
}
by('switch').onclick=()=>{index=1-index;render()};
by('save').onclick=()=>{saved=saved.includes(index)?saved.filter(i=>i!==index):[...saved,index];try{localStorage.setItem('sw-looks',JSON.stringify(saved))}catch{}render()};
by('list').onclick=()=>{by('saved').hidden=!by('saved').hidden};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
by('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null}else by('guide').showModal()};
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>by('status').textContent='离线内容已就绪').catch(()=>by('status').textContent='当前仅支持在线浏览');
}else by('status').textContent='本地浏览模式';
if(location.protocol==='file:')by('back').href='https://sherman0302.github.io/wang/app.html';
render();
