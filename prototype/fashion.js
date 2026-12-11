const coastIds = coastCollection.map(look => look.id);
const goods = Object.fromEntries(coastCollection.map(look => [look.id, look]));
// Keep original prototype links and saved selections pointed to their replacement looks.
const replacements = new Map([[0, 4], [1, 10], [2, 5], [3, 8]]);
const currentId = id => replacements.get(id) ?? id;
const colors={'驼色':'#ad825b','炭灰':'#474544','浓咖':'#48352b','橄榄绿':'#636448','胡桃棕':'#644630','午夜蓝':'#1e283a','酒红':'#632138','豆沙':'#bd9292','象牙白':'#f3ede1','杏桃':'#d9a482','石榴红':'#782c39','燕麦':'#c9b597','雾玫瑰':'#ac766b','陶土':'#a45336','奶油白':'#e7dcc7','香槟':'#d6bd9d','咖啡':'#50372c','沙色':'#b29d7c'};
const img = i => goods[i].image;
const money=n=>'¥'+n.toLocaleString('zh-CN');
const $=id=>document.getElementById(id);
function read(key,fallback){try{return JSON.parse(localStorage.getItem('swfashion-aw26-'+key))??fallback}catch{return fallback}}
const favIds = read('favorites', []).map(currentId).filter(id => goods[id]);
let fav = [...new Set(favIds)];
let bag = [];
for (const line of read('bag', [])) {
 const i = currentId(line.i);
 if (!goods[i]) continue;
 const existing = bag.find(entry => entry.i === i && entry.size === line.size);
 if (existing) existing.qty += line.qty;
 else bag.push({ ...line, i, color: 0 });
}
let category='全部',sort='默认排序',query='',size='M',lastItem=-1,installEvent,timer;
function persist(){try{localStorage.setItem('swfashion-aw26-favorites',JSON.stringify(fav));localStorage.setItem('swfashion-aw26-bag',JSON.stringify(bag))}catch{}$('count').textContent=bag.reduce((a,b)=>a+b.qty,0)}
function toast(msg){$('toast').textContent=msg;$('toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('toast').className='',1600)}
function card(i){const g=goods[i];return '<a class="product" href="#item/'+i+'"><img src="'+img(i)+'" alt="'+g.name+'"><h3>'+g.name+'</h3><span class="price">'+money(g.price)+'</span></a>'}
const grid=ids=>'<div class="products">'+ids.map(card).join('')+'</div>';
function home(){return '<section class="hero"><div><small class="eyebrow">Sherman Wang · AW 2026</small><h1>秋冬衣橱</h1><p>绞花针织、酒红皮革与冬日羊毛。</p><a class="light" href="#shop">探索新品</a></div><img src="'+img(coastIds[0])+'" alt="'+goods[coastIds[0]].name+'"></section><div class="sectiontitle"><h2>秋冬成衣</h2><small>Autumn / Winter</small></div>'+grid(coastIds)}
function brand(){return '<section class="brandstage"><small>Independent · Elegant · Timeless</small><img class="brandmark" src="symbol.png" alt="品牌标志"><h1 class="display">Sherman Wang</h1><small>Est. MMXXIV</small></section><section class="brandstory"><h2>品牌理念</h2><p>真正的风格源于自我。以利落的剪裁勾勒独立，以流动的面料表达优雅，让每一件衣物经得起反复穿着。</p><div class="values"><span>独立<small>Independent</small></span><span>优雅<small>Elegant</small></span><span>永恒<small>Timeless</small></span></div></section><div class="sectiontitle"><h2>品牌画册</h2><small>Lookbook</small></div>'+grid([4, 7, 13])}
function results(){
 let ids=coastIds.filter(i=>(category==='全部'||goods[i].category===category)&&goods[i].name.includes(query.trim()));
 if(sort!=='默认排序')ids.sort((a,b)=>(goods[a].price-goods[b].price)*(sort==='价格从低到高'?1:-1));
 $('results').innerHTML='<p class="fine">共 '+ids.length+' 款</p>'+(ids.length?grid(ids):'<p class="empty">未找到符合条件的款式。可以更换关键词或分类。</p>');
}
function shop(){return '<small>Sherman Wang / Collection</small><h1 class="heading">选购</h1><div class="row">'+['全部', ...new Set(coastCollection.map(look => look.category))].map(x=>'<button class="pill '+(category===x?'on':'')+'" data-cat="'+x+'">'+x+'</button>').join('')+'</div><div class="toolbar"><input id="find" type="search" placeholder="搜索商品名称" aria-label="搜索商品名称"><select id="sort" aria-label="排序"><option>默认排序</option><option>价格从低到高</option><option>价格从高到低</option></select></div><section id="results"></section>'}
function item(i){
 let g=goods[i];if(lastItem!==i){lastItem=i;size='M'}
 return '<a class="back" href="#shop">‹ 返回选购</a><article class="feature"><img class="detailimg" src="'+img(i)+'" alt="'+g.name+'，主款展示图"><div><small>'+g.en+'</small><h1 class="heading">'+g.name+'</h1><p class="detailprice">'+money(g.price)+'</p><div class="choices">颜色 · <span class="swatch" style="background:'+colors[g.color]+'" aria-hidden="true"></span>'+g.color+'</div><div class="choices">尺码 '+['XS','S','M','L','XL'].map(s=>'<button class="pill '+(s===size?'on':'')+'" data-size="'+s+'">'+s+'</button>').join('')+'</div><div class="actions"><button class="solid" data-add="'+i+'">加入购物袋</button><button class="outline" data-fav="'+i+'">'+(fav.includes(i)?'♥ 已收藏':'♡ 收藏')+'</button></div><h2>设计细节</h2><p>'+g.description+'</p></div></article>'
}
function my(){return '<section class="member"><small>Member Studio</small><h1>Sherman Wang</h1><p>个人衣橱</p></section><section class="panel menu"><a href="#favorites">我的收藏　'+fav.length+'</a><a href="#bag">我的购物袋　'+bag.reduce((a,b)=>a+b.qty,0)+'</a><button data-install>安装品牌 App</button><a href="'+siteHome()+'">返回品牌网站</a></section>'}
function siteHome(){return 'https://sherman0302.github.io/wang/'}
function bagPage(){return '<small>Shopping Bag</small><h1 class="heading">购物袋</h1>'+(bag.length?bag.map((b,k)=>'<article class="lineitem"><a href="#item/'+b.i+'"><img src="'+img(b.i)+'" alt="'+goods[b.i].name+'"></a><div><strong>'+goods[b.i].name+'</strong><br>'+b.size+' · '+goods[b.i].color+' · '+money(goods[b.i].price)+'<br><button data-less="'+k+'" aria-label="减少一件">−</button> '+b.qty+' <button data-more="'+k+'" aria-label="增加一件">＋</button></div><button data-remove="'+k+'">移除</button></article>').join('')+'<h2>合计 '+money(bag.reduce((a,b)=>a+goods[b.i].price*b.qty,0))+'</h2><p class="fine">课程作品体验，购物袋仅保存在当前设备。</p>':'<p class="empty">购物袋还是空的。</p><a class="solid" href="#shop">浏览系列</a>')}
function route(){let [page,arg]=location.hash.slice(1).split('/');if(!['home','brand','shop','item','my','bag','favorites'].includes(page))page='home';const i=currentId(arg?.match(/^\d+$/) ? Number(arg) : NaN);if(page==='item'&&(!Number.isInteger(i)||!goods[i]))page='shop';return {page,i}}
function render(animate=false){let {page,i}=route();const active=page==='item'?'shop':['bag','favorites'].includes(page)?'my':page;
 $('tabs').innerHTML=[['home','⌂','首页'],['brand','◇','品牌'],['shop','♧','选购'],['my','♙','我的']].map(([p,icon,n])=>'<a href="#'+p+'" '+(active===p?'class="on" aria-current="page"':'')+'><i aria-hidden="true">'+icon+'</i>'+n+'</a>').join('');
 let pages={home,brand,shop,item:()=>item(i),my,bag:bagPage,favorites:()=>'<small>Saved Pieces</small><h1 class="heading">我的收藏</h1>'+(fav.length?grid(fav):'<p class="empty">在商品详情中轻触「收藏」，即可把喜欢的款式留在这里。</p>')};
 $('view').innerHTML=pages[page]();if(page==='shop'){$('find').value=query;$('sort').value=sort;results();$('find').oninput=e=>{query=e.target.value;results()};$('sort').onchange=e=>{sort=e.target.value;results()}}
 if(animate){$('view').classList.remove('enter');void $('view').offsetWidth;$('view').classList.add('enter');scrollTo(0,0)}persist()
}
document.addEventListener('click',async e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if('cat' in d){category=d.cat;render()}else if('size' in d){size=d.size;render()}else if('fav' in d){let i=+d.fav;fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];render()}else if('add' in d){let i=+d.add,entry=bag.find(x=>x.i===i&&x.size===size);if(entry)entry.qty++;else bag.push({i,size,color:0,qty:1});persist();toast('已加入购物袋')}else if('remove' in d||'more' in d||'less' in d){let k=Number(d.remove??d.more??d.less);if('remove' in d||('less' in d&&bag[k].qty===1))bag.splice(k,1);else bag[k].qty+='more' in d?1:-1;render()}else if('install' in d){if(location.protocol==='file:'){location.href=siteHome()+'prototype/#my';return}if(installEvent){await installEvent.prompt();await installEvent.userChoice;installEvent=null}else $('guide').showModal()}
});
$('search').onclick=()=>{location.hash='shop';setTimeout(()=>$('find')?.focus(),50)};
addEventListener('hashchange',()=>render(true));addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
