'use strict';
const cue=document.createElement('audio'),clip=$('help'),rescue=$('rescue'),letters='问闻闯闪';
cue.id='cue';document.body.append(cue);
const meanings=['开口问话','闻声赶来','小马闯进门','人闪进门'],sentences=['我想＿你一个问题。','小兔＿声赶来。','小狗＿进了厨房。','他一＿，躲过了水球。'];
let mode=0,round=0,sequence,missed,lock=false,layout=[],timer,ready=false;
function shuffle(){
 let a=[0,1,2,3];for(let i=3;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
function listen(){
 if(lock||round>=4)return;
 ready=true;cue.pause();cue.src='v/prompt'+sequence[round]+'.mp3';cue.play().catch(e=>{if(e.name!=='AbortError')$('hint').textContent='点一下「听读音」再听。'});
 $('sound').querySelector('span').textContent='再听一遍';
}
function showTurn(retry=false){
 lock=false;
 if(round===4){
  $('step').textContent='4 / 4';$('four').hidden=true;$('result').hidden=false;
  $('sound').hidden=true;$('hint').textContent='看看哪扇门还想再试。';
  $('result').querySelector('p').textContent='第一次就选对了 '+(4-missed.size)+' 道。'+(missed.size?'再认认「'+Array.from(missed,n=>letters[n]).join('、')+'」。':'');
  return
 }
 let n=sequence[round],last=layout.indexOf(n);layout=shuffle();
 if(retry&&last===layout.indexOf(n))layout.push(layout.shift());
 $('step').textContent=(round+1)+' / 4';
 $('hint').textContent=mode===2?sentences[n]:retry?'换了位置，再找一次。':mode?'听听是谁的故事。':'听读音，选一扇门。';
 $('four').replaceChildren(...layout.map(j=>{
  let b=document.createElement('button');b.dataset.option=j;
  if(mode===1)b.innerHTML='<img src="v/door'+j+'.jpg" alt="'+meanings[j]+'">';else b.textContent=letters[j];
  b.onclick=()=>answer(b,j);return b
 }));
 if(ready&&mode!==2)listen()
}
function start(m,play){
 clearTimeout(timer);cue.pause();mode=m;round=0;ready=play;missed=new Set();sequence=shuffle();
 $('result').hidden=true;$('four').hidden=false;$('sound').hidden=false;$('sound').querySelector('span').textContent=mode===2?'听提示':'听读音';
 $('instruction').textContent=['点个字','点张图','补个字'][mode];
 $('instruction').parentElement.firstChild.textContent=mode===2?'读一读，':'听一听，';
 [...$('switch').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));showTurn()
}
function answer(b,j){
 if(lock)return;
 if(!ready&&mode!==2){listen();return}
 let n=sequence[round];lock=true;cue.pause();
 if(n===j){
  b.classList.add('right');$('hint').textContent=mode===2?sentences[n].replace('＿',letters[n]):'对了，'+letters[n]+'！';
  timer=setTimeout(()=>{round++;showTurn()},mode===2?1000:470);return
 }
 missed.add(n);b.classList.add('wrong');
 clip.src='v/door'+n+'.mp4';clip.poster='v/door'+n+'.jpg';rescue.showModal();clip.play().catch(()=>{})
}
function retry(){if(rescue.open)rescue.close()}
rescue.onclose=()=>{clip.pause();clip.removeAttribute('src');clip.load();showTurn(true)};
clip.onended=retry;$('retry').onclick=retry;
$('sound').onclick=listen;$('again').onclick=()=>start(mode,true);
[...$('switch').children].forEach((b,i)=>b.onclick=()=>start(i,true));
$('series').onclick=()=>{$('auto').checked=true;watch('door0',films)};
$('reviews').addEventListener('click',()=>cue.pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden){cue.pause();clip.pause();video.pause()}});
start(0,false);
