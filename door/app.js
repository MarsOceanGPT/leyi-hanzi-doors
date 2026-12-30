'use strict';
const $=id=>document.getElementById(id), byId=id=>films.find(f=>f.id===id);
const player=$('player'),video=$('video'),book=$('book');
let state={},local=true;
try{state=JSON.parse(localStorage.getItem('leyi.reviews.v1'))||{};if(typeof state!=='object'||Array.isArray(state))state={}}catch{local=false}
const rated=()=>films.filter(f=>state[f.id]?.mood||state[f.id]?.text);
const refresh=()=>{$('count').textContent=rated().length||''};
refresh();
let group='全部',limit=12,results=[],current,list;
const groups=['全部'];
const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
$('categories').innerHTML=groups.map(t=>'<button>'+t+'</button>').join('');
function render(reset=true){
 if(reset)limit=12;
 const q=$('query').value.trim().toLowerCase(),l=$('lang').value;
 results=films.filter(f=>(group==='全部'||group===f.group)&&(!l||l===f.lang)&&[f.word,f.title,f.id,f.group].some(s=>s.toLowerCase().includes(q)));
 for(const b of $('categories').children){b.classList.toggle('active',b.textContent===group);b.setAttribute('aria-pressed',b.textContent===group)}
 $('total').textContent='共 '+results.length+' 集';
 $('grid').innerHTML=results.slice(0,limit).map(f=>'<button class="movie" data-id="'+f.id+'"><span class="thumb"><img loading="lazy" src="v/'+f.id+'.jpg" alt=""><b>'+(f.word.length<=2?f.word:'合辑')+'</b><span><svg><use href="#play"/></svg></span><small>'+clock(f.time)+'</small></span><strong title="'+f.title+'">'+f.title+'</strong><small>'+f.group+' · '+f.lang+(state[f.id]?' · 已点评':'')+'</small></button>').join('')||'<div class="empty">没找到这部动画。<button class="link" id="clear" style="margin:auto">查看全部</button></div>';
 $('more').hidden=results.length<=limit;
}
$('categories').onclick=e=>{if(e.target.tagName==='BUTTON'){group=e.target.textContent;render();e.target.scrollIntoView({block:'nearest',inline:'center'})}};
$('lang').onchange=$('query').oninput=()=>render();
$('more').onclick=()=>{limit+=24;render(false)};
render();
const moods=['😆 好好玩','🤔 没看懂','😴 有点无聊'];
$('feel').innerHTML=moods.map(t=>'<button>'+t+'</button>').join('');
function storeReviews(){
 try{localStorage.setItem('leyi.reviews.v1',JSON.stringify(state));local=true}catch{local=false}
 refresh()
}
function saved(){
 for(const b of $('feel').children)b.setAttribute('aria-pressed',state[current.id]?.mood===b.textContent);
 $('saved').textContent=local?(state[current.id]?'已保存在本机':'点评只保存在这台设备上'):'无法保存到本机，离开前请复制点评';
}
function rating(mood){
 const text=$('note').value;
 if(mood||text.trim())state[current.id]={mood,text};else delete state[current.id];
 storeReviews();saved()
}
$('feel').onclick=e=>{if(e.target.tagName==='BUTTON')rating(e.target.getAttribute('aria-pressed')==='true'?'':e.target.textContent)};
$('note').oninput=()=>rating(state[current.id]?.mood||'');
function watch(id,playlist){
 document.getElementById('cue')?.pause();current=byId(id);if(!current)return;
 if(playlist)list=playlist.includes(current)?playlist:films;
 const pos=list.indexOf(current);
 $('prev').disabled=pos<=0;$('next').disabled=pos===list.length-1;
 $('info').textContent=current.group+' · '+current.lang+(current.silent?' · 无声':'')+'　'+(pos+1)+' / '+list.length;
 $('now').textContent=(current.word.length<3?current.word+' · ':'')+current.title;
 $('note').value=state[id]?.text||'';saved();
 if(!player.open)player.showModal();
 player.scrollTop=0;video.poster='v/'+id+'.jpg';video.src='v/'+id+'.mp4';
 video.play().catch(()=>{});
}
function advance(delta){const f=list[list.indexOf(current)+delta];if(f)watch(f.id)}
$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);
video.onended=()=>{if($('auto').checked)advance(1)};
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load();render(false)};
function openBook(){
 if(player.open)player.close();
 const records=rated();
 $('privacy').textContent=local?'只存在本机，分享前请先请家长看一看。':'只能暂存，关闭网页前请复制。';
 $('entries').replaceChildren();$('status').textContent='';
 $('copy').hidden=!records.length;$('share').hidden=!records.length||!navigator.share;
 if(!records.length)$('entries').innerHTML='<p>还没有点评。看一条动画，选个表情吧！</p><button class="btn" data-id="'+films[0].id+'">看第一条</button>';
 for(const f of records){
  const row=document.createElement('article');
  row.innerHTML='<button data-id="'+f.id+'">'+f.title+' · '+f.lang+'</button><button class="remove">删除</button><p></p>';
  row.querySelector('p').textContent=feedback(f);
  row.querySelector('.remove').onclick=()=>{if(confirm('删除这条点评？')){delete state[f.id];storeReviews();render(false);openBook()}};
  $('entries').append(row)
 }
 if(!book.open)book.showModal()
}
function feedback(f){const r=state[f.id];return [r.mood,r.text.trim()].filter(Boolean).join('　')}
const summary=()=>['我的乐意识字点评',...rated().map(f=>f.title+'（'+f.lang+'） '+feedback(f)+'\n'+location.href.split('#')[0]+'#film-'+f.id)].join('\n\n');
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());$('status').textContent='已复制，可以粘贴到消息里了。'}catch{const area=document.createElement('textarea');area.readOnly=true;area.value=summary();$('status').replaceChildren(area);area.select()}};
$('share').onclick=async()=>{try{await navigator.share({text:summary()})}catch(e){if(e.name!=='AbortError')$('status').textContent='分享未完成，请复制点评。'}};
$('my').onclick=$('reviews').onclick=openBook;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.id){
  const fromBook=book.open;
  if(fromBook)book.close();
  watch(b.dataset.id,fromBook?rated():b.classList.contains('movie')?results:films)
 }

 if(b.id==='clear'){group='全部';$('query').value=$('lang').value='';render()}
});
for(const d of [book,player])d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()};
function route(){
 const hash=location.hash.slice(1);
 if(hash.startsWith('film-')&&byId(hash.slice(5)))watch(hash.slice(5),films);

}
window.addEventListener('hashchange',route);route();
const links=[...document.querySelectorAll('nav a')];
function updateNav(){const active=links.filter(a=>a.hash&&document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.36).pop()||links[0];links.forEach(a=>a.classList.toggle('on',a===active))}
addEventListener('scroll',updateNav,{passive:true});updateNav();
