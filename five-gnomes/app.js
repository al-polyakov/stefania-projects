"use strict";
const scenes = [
 {title:"Подготовка к Новому году",text:"Жили-были пять гномов. Они украшали всё к Новому году.",alt:"Пятеро гномов наряжают ёлку в уютном домике у камина."},
 {title:"Неожиданная встреча",text:"Как-то раз гномы гуляли, и их увидел человек, а им же нельзя показываться людям. Он пообещал, что никому не расскажет, что гномы существуют.",alt:"Пятеро гномов встречают удивлённого мужчину на деревенской улице."},
 {title:"Нарушенное обещание",text:"Но человек их обманул.",alt:"Мужчина увлечённо рассказывает о встрече друзьям, а гномы прячутся за деревом."},
 {title:"Тайна раскрыта",text:"Он рассказал друзьям.",alt:"Мужчина рассказывает историю ещё нескольким друзьям. Гномы подслушивают разговор."},
 {title:"Совет гномов",text:"Гномы думали, что им делать.",alt:"Обеспокоенные гномы обсуждают произошедшее за столом в домике."},
 {title:"Тайная слежка",text:"И решили следить за людьми.",alt:"Люди идут по лесу, а пять гномов прячутся за деревьями."},
 {title:"Подслушанный разговор",text:"Люди пришли домой и начали разговаривать о гномах.",alt:"Люди беседуют за столом, а гномы с улицы заглядывают в окно."},
 {title:"Стук в дверь",text:"Мужчина услышал стук. И вышел посмотреть, что там происходит. А гномы смотрели на него очень сердито.",alt:"Мужчина открыл дверь и увидел сердитых гномов за окном."},
 {title:"Волшебное превращение",text:"И решили поставить его на своё место. И превратили его тоже в гнома.",alt:"Гном-волшебник превратил мужчину в маленького гнома с красным колпаком и шарфом."},
 {title:"Прощение и дружба",text:"Он начал извиняться перед гномами за то, что рассказал их секрет — что гномы существуют. И они решили превратить его обратно в человека. И они начали вместе дружить, а друзьям он сказал, что перепутал, и это были не гномы.",alt:"Мужчина в человеческом облике и пятеро гномов дружно беседуют за праздничным столом."}
];
const $=id=>document.getElementById(id);
const music=$("music"),speech=window.speechSynthesis;
const tokens=[
 {label:"Огонь ёлки",symbol:"✴",color:"#ffca69"},
 {label:"Снежинка",symbol:"❄",color:"#a5dfff"},
 {label:"Звон колокольчика",symbol:"♩",color:"#f8dca0"}
];
const games={
 0:{type:"lights",title:"Зажги ёлку",detail:"Коснись трёх тёмных игрушек на ёлке.",positions:[[52,27],[57,53],[59,75]],count:3,token:0},
 5:{type:"search",title:"Найди пять гномов",detail:"Они спрятались в лесу! Коснись каждого гнома на картинке.",positions:[[16,17],[42,15],[84,20],[12,66],[90,58]],count:5,token:1},
 6:{type:"knock",title:"Постучи в окно",detail:"Гномам нужно привлечь внимание людей. Постучи три раза по стеклу.",positions:[[67,19]],count:3,token:2},
 8:{type:"spell",title:"Сотвори заклинание",detail:"Добавь в заклинание три найденных волшебных предмета.",count:3},
 9:{type:"party",title:"Устрой праздник!",detail:"Коснись звезды на ёлке и зажги новогодние огни.",positions:[[42,4]],count:1}
};
const state={index:0,page:"cover",started:false,musicOn:readPref("music",true),voiceOn:readPref("voice",true),solved:{},actions:{},hinted:false,transitioning:false};
let hintTimer=0,narrationID=0,voiceTimeout=0,speaking=false,utterance=null,ctx=null,renderToken=0;
function readPref(key,def){try{const value=localStorage.getItem("gnomes-"+key);return value===null?def:value==="true"}catch{return def}}
function pref(key,value){try{localStorage.setItem("gnomes-"+key,String(value))}catch{}}
function updateControls(){
 $("music-toggle").setAttribute("aria-pressed",String(state.musicOn));$("voice-toggle").setAttribute("aria-pressed",String(state.voiceOn));
 $("music-toggle").title=state.musicOn?"Выключить музыку и звуковые эффекты":"Включить музыку и звуковые эффекты";
 $("voice-toggle").title=state.voiceOn?"Выключить голос рассказчика":"Включить голос рассказчика";
}
function musicUpdate(){
 music.volume=speaking?.09:.28;
 if(state.musicOn&&state.started&&!document.hidden)music.play().catch(()=>{});else music.pause();
}
function voiceStatus(message){$("voice-status").textContent=message;$("voice-status").hidden=!message}
function stopVoice(){narrationID++;clearTimeout(voiceTimeout);if(speech)speech.cancel();utterance=null;speaking=false;musicUpdate()}
function bestVoice(){if(!speech)return null;const ru=speech.getVoices().filter(v=>/^ru(?:[-_]|$)/i.test(v.lang));return ru.find(v=>/natural|milena|irina|google/i.test(v.name))||ru.find(v=>v.localService)||ru[0]||null}
function narrate(text){
 stopVoice();voiceStatus("");
 if(state.page!=="reader"||!state.voiceOn)return;
 if(!speech||!window.SpeechSynthesisUtterance){voiceStatus("Озвучка недоступна в этом браузере. Текст можно прочитать самостоятельно.");return}
 const russian=bestVoice(),id=narrationID;
 if(!russian&&speech.getVoices().length){voiceStatus("Для озвучки нужен русский голос в настройках устройства.");return}
 try{
  const u=new SpeechSynthesisUtterance(text);utterance=u;u.lang="ru-RU";if(russian)u.voice=russian;u.rate=.95;u.pitch=1.02;u.volume=1;
  const finish=(error=false)=>{if(id!==narrationID)return;clearTimeout(voiceTimeout);speaking=false;utterance=null;musicUpdate();if(error)voiceStatus("Не удалось воспроизвести голос. Текст можно прочитать самостоятельно.")};
  u.onstart=()=>{if(id===narrationID){speaking=true;musicUpdate()}};u.onend=()=>finish();u.onerror=e=>{if(e.error!=="interrupted"&&e.error!=="canceled")finish(true)};
  voiceTimeout=setTimeout(()=>{if(id===narrationID){speech.cancel();finish(true)}},Math.max(24000,text.split(/\s+/).length*1100));
  speech.speak(u);
 }catch{voiceStatus("Озвучка недоступна. Можно читать самостоятельно.")}
}
function makeSnow(el,count){el.replaceChildren();for(let i=0;i<count;i++){const s=document.createElement("i");s.className="flake";s.style.setProperty("--x",Math.random()*100+"%");s.style.setProperty("--s",1+Math.random()*3.9+"px");s.style.setProperty("--o",.24+Math.random()*.63);s.style.setProperty("--d",5+Math.random()*15+"s");s.style.setProperty("--delay",-Math.random()*17+"s");s.style.setProperty("--drift",Math.random()*150-75+"px");el.append(s)}}
makeSnow($("cover-snow"),50);makeSnow($("end-snow"),85);makeSnow($("snow"),30);
function asset(n){return "assets/scene-"+String(n+1).padStart(2,"0")+".webp"}
function preload(n){if(n>=0&&n<scenes.length){const img=new Image();img.src=asset(n)}}
function show(page){state.page=page;["cover","reader","ending"].forEach(p=>$(p).hidden=p!==page);window.scrollTo({top:0,behavior:"instant"})}
function reset(){state.solved={};state.actions={};state.transitioning=false;state.hinted=false;}
function goHome(){clearTimeout(hintTimer);renderToken++;state.started=false;stopVoice();musicUpdate();show("cover")}
function start(){reset();state.started=true;musicUpdate();render(0)}
function getActions(n=state.index){return state.actions[n]||(state.actions[n]=[])}
function earned(i){return !!state.solved[[0,5,6][i]]}
function updateInventory(){
 const container=$("inventory");container.replaceChildren();
 tokens.forEach((t,i)=>{const e=document.createElement("span");e.className="token"+(earned(i)?" collected":"");e.style.setProperty("--token",t.color);e.textContent=t.symbol;e.title=earned(i)?t.label:"Не найдено: "+t.label;e.setAttribute("aria-label",e.title);container.append(e)})
}
function putGlow(x,y,w,h,color,extra=""){const el=document.createElement("span");el.className="scene-glow "+extra;el.style.cssText="--x:"+x+"%;--y:"+y+"%;--w:"+w+"%;--h:"+h+"%;--glow:"+color; $("ambient").append(el);return el}
function addAmbient(n){
 $("ambient").replaceChildren();
 const warm="#ffad4d",fire="#ff831d",blue="#b2dcff";
 if(n===0){putGlow(95,57,17,37,fire,"flicker");putGlow(50,88,12,19,warm,"flicker");if(state.solved[n])lightTree()}
 if(n===1){putGlow(96,9,14,25,warm,"flicker");putGlow(55,8,19,24,blue,"moon")}
 if(n===2||n===3){putGlow(97,13,12,22,warm,"flicker");putGlow(80,7,15,21,blue,"moon");putGlow(44,31,12,12,warm,"window-glow")}
 if(n===4){putGlow(97,42,16,32,fire,"flicker");putGlow(51,66,18,28,warm,"flicker")}
 if(n===5){putGlow(63,6,19,22,blue,"moon")}
 if(n===6){putGlow(51,81,16,30,warm,"flicker");putGlow(16,21,10,17,warm,"flicker")}
 if(n===7){putGlow(47,13,11,26,warm,"flicker")}
 if(n===8&&state.solved[n])putGlow(48,69,46,63,warm,"spell-light")
 if(n===9){putGlow(4,36,18,38,fire,"flicker");putGlow(50,63,18,25,warm,"flicker");if(state.solved[n])partyLights()}
}
function lightTree(){[[57,10],[52,27],[57,53],[59,75],[48,46],[63,30],[49,66],[64,64],[45,79],[55,37]].forEach(([x,y],i)=>{putGlow(x,y,11,19,i%2?"#ffd46c":"#fff0a0","twinkle")})}
function partyLights(){[[42,4],[40,22],[46,32],[35,29],[50,40],[37,44],[28,17],[57,38],[32,35]].forEach(([x,y],i)=>putGlow(x,y,13,19,i%2?"#ff9f48":"#ffe48d","twinkle"))}
function storyText(){return state.index===8&&!state.solved[8]?"Гномы приготовили волшебное заклинание.":scenes[state.index].text}
function render(n,shouldNarrate=true){
 renderToken++;clearTimeout(hintTimer);stopVoice();state.transitioning=false;state.hinted=false;
 state.index=Math.max(0,Math.min(9,n));const i=state.index,s=scenes[i],g=games[i];
 show("reader");$("scene-title").textContent=s.title;$("progress-label").textContent=(i+1)+" из 10";$("progress-fill").style.width=((i+1)*10)+"%";document.querySelector(".progress-rail").setAttribute("aria-valuenow",String(i+1));
 $("stage").classList.toggle("final-ratio",i===9);$("stage").classList.remove("shake","celebrate","transforming");
 $("scene-image").src=asset(i);$("scene-image").alt=s.alt;$("scene-image").style.animation="none";void $("scene-image").offsetWidth;$("scene-image").style.animation="";
  $("before-image").classList.remove("vanish");$("before-image").hidden=!(i===8&&!state.solved[i]);if(i===8&&!state.solved[i]){$("before-image").src=asset(7);$("before-image").alt=scenes[7].alt;$("scene-image").alt=""}
 $("tree-shade").hidden=!(i===0&&!state.solved[i]);$("tree-shade").style.opacity="";$("tree-shade").classList.remove("lit");
 $("snow").hidden=[0,4,6,9].includes(i);
 $("magic-particles").replaceChildren();$("success-banner").hidden=true;$("flash").className="flash";
 $("story-text").textContent=storyText();$("prev").disabled=i===0;$("next").textContent=i===9?"Завершить сказку":"Дальше";
 addAmbient(i);updateInventory();renderGame();updateControls();musicUpdate();if(shouldNarrate)narrate(storyText());preload(i+1);preload(i-1)
}
function coords(b,x,y){b.style.setProperty("--hx",x+"%");b.style.setProperty("--hy",y+"%")}
function showHint(automatic=false){
 const g=games[state.index];if(!g||state.solved[state.index])return;
 state.hinted=true;$("stage").classList.add("hinted");
 $("task-detail").textContent=g.type==="search"?"Ищи колпаки за деревьями — оставшиеся гномы подсвечены.":g.type==="spell"?"Нажми на все три предмета внизу.":g.type==="knock"?"Нажми на подсвеченное стекло ещё несколько раз.":g.type==="lights"?"Коснись оставшихся тёмных огоньков.":"Звезда находится на верхушке ёлки.";
 if(!automatic)playEffect("chime")
}
function renderGame(){
 const i=state.index,g=games[i],done=!!state.solved[i],a=getActions();
 $("play-layer").replaceChildren();$("spell-kit").replaceChildren();$("spell-kit").hidden=true;$("stage").classList.toggle("hinted",state.hinted);
 $("task-panel").hidden=!g;$("next").disabled=!!g&&!done;
 if(!g)return;
 $("task-panel").classList.toggle("complete",done);
 $("task-title").textContent=done?(g.type==="lights"?"Ёлка сияет!":g.type==="search"?"Все гномы найдены!":g.type==="knock"?"Тебя услышали!":g.type==="spell"?"Заклинание сработало!":"Праздник начался!") :g.title;
 $("task-detail").textContent=done?(g.token!==undefined?"Волшебный предмет найден.":g.type==="spell"?"Теперь слушай, что произошло дальше.":"") :g.detail;
 $("task-status").textContent=done?"✓":a.length+" / "+g.count;
 $("hint").hidden=done;$("skip").hidden=done;$("task-panel").querySelector(".task-actions").hidden=done;
 if(g.type==="lights"||g.type==="search"||g.type==="party"){
  g.positions.forEach(([x,y],k)=>{
    const hit=a.includes(k)||done;
    if(g.type==="lights"&&hit&&!done)putGlow(x,y,19,30,"#fff0a0","steady-light");
    if(g.type==="party"&&done)return;
    const b=document.createElement("button");coords(b,x,y);b.className="game-hit "+g.type+"-hit"+(hit?" found":"");
    b.setAttribute("aria-label",g.type==="lights"?"Ёлочная игрушка "+(k+1):g.type==="search"?"Найти гнома "+(k+1):"Зажечь звезду на ёлке");
    b.disabled=hit;b.textContent=hit?(g.type==="search"?"✓":""):"";
    b.onclick=()=>perform(k);$("play-layer").append(b)
  });
 }else if(g.type==="knock"&&!done){
  const b=document.createElement("button");coords(b,...g.positions[0]);b.className="game-hit knock-hit";b.setAttribute("aria-label","Постучать в окно");b.innerHTML='<span aria-hidden="true">Тук!</span>';b.onclick=()=>perform(a.length);$("play-layer").append(b);
 }else if(g.type==="spell"&&!done){
  $("spell-kit").hidden=false;tokens.forEach((t,k)=>{
   const b=document.createElement("button");b.className="spell-item"+(a.includes(k)?" used":"");b.disabled=a.includes(k);b.style.setProperty("--token",t.color);b.innerHTML='<span class="spell-icon">'+t.symbol+'</span><span>'+t.label+'</span>';b.onclick=()=>perform(k);$("spell-kit").append(b)
  });
 }
 if(!done){
  clearTimeout(hintTimer);if(!state.hinted)hintTimer=setTimeout(()=>showHint(true),7000);
  else showHint(true)
 }
}
function flash(){const f=$("flash");f.classList.remove("active");void f.offsetWidth;f.classList.add("active")}
function shake(){const s=$("stage");s.classList.remove("shake");void s.offsetWidth;s.classList.add("shake")}
function ring(x,y){const e=document.createElement("i");e.className="knock-ring";coords(e,x,y);$("magic-particles").append(e);setTimeout(()=>e.remove(),900)}
function effect(x,y,type){
 const layer=$("magic-particles"),num=type==="big"?38:type==="snow"?16:12;
 const colors=type==="snow"?["#fff","#e3efff","#a8dfff"]:["#fff8d0","#ffdf83","#ffb956","#fff"];
 for(let i=0;i<num;i++){const a=Math.random()*Math.PI*2,r=(type==="big"?90:30)+Math.random()*(type==="big"?200:70),p=document.createElement("span");p.className="spark";p.textContent=type==="snow"?"❄":i%3===0?"✧":"✦";for(const [k,v] of Object.entries({px:x+"%",py:y+"%",dx:Math.cos(a)*r+"px",dy:Math.sin(a)*r+"px",rot:(Math.random()*500-250)+"deg",sz:(8+Math.random()*19)+"px",color:colors[i%colors.length]}))p.style.setProperty("--"+k,v);layer.append(p);setTimeout(()=>p.remove(),1250)}
}
function playEffect(type){
 if(!state.musicOn)return;
 try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume().catch(()=>{});const now=ctx.currentTime;
 if(type==="knock"){const o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.setValueAtTime(130,now);o.frequency.exponentialRampToValueAtTime(55,now+.13);g.gain.setValueAtTime(.18,now);g.gain.exponentialRampToValueAtTime(.001,now+.16);o.connect(g).connect(ctx.destination);o.start(now);o.stop(now+.17);return}
 const notes=type==="big"?[523.25,659.25,783.99,1046.5,1318.5]:type==="snow"?[880,1174.66]:[659.25,987.77,1318.5];notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=now+i*.085;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.065,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.75);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.78)});
 }catch{}
}
function perform(k){
 const i=state.index,g=games[i],a=getActions();
 if(!g||state.solved[i]||state.transitioning||a.includes(k))return;
 a.push(k);
 if(g.type==="lights"){const [x,y]=g.positions[k];effect(x,y,"chime");playEffect("chime")}
 if(g.type==="search"){const [x,y]=g.positions[k];effect(x,y,"snow");playEffect("snow")}
 if(g.type==="knock"){ring(...g.positions[0]);shake();playEffect("knock")}
 if(g.type==="spell"){effect(36+k*14,50,"big");playEffect("chime");putGlow(36+k*14,52,29,44,tokens[k].color,"spell-light")}
 if(g.type==="party"){effect(...g.positions[0],"big")}
 if(a.length>=g.count){finishGame();return}
 addAmbient(i);
 if(g.type==="spell")a.forEach(k=>putGlow(36+k*14,52,29,44,tokens[k].color,"spell-light"));
 renderGame();
}
function finishGame(){
 const i=state.index,g=games[i];if(!g||state.solved[i])return;
 clearTimeout(hintTimer);state.solved[i]=true;state.hinted=false;updateInventory();playEffect("big");
 if(g.type==="lights"){$("tree-shade").classList.add("lit");lightTree();effect(56,34,"big");effect(54,72,"big")}
 else if(g.type==="search"){effect(50,48,"big")}
 else if(g.type==="knock"){ring(...g.positions[0]);shake();putGlow(67,20,23,38,"#ffedb8","steady-light")}
 else if(g.type==="spell"){
  state.transitioning=true;const stamp=renderToken;flash();effect(49,55,"big");$("before-image").classList.add("vanish");$("stage").classList.add("transforming");$("scene-image").alt=scenes[i].alt;
  setTimeout(()=>{if(renderToken!==stamp)return;$("before-image").hidden=true;$("before-image").classList.remove("vanish");$("stage").classList.remove("transforming");state.transitioning=false;addAmbient(i);effect(49,55,"big");$("story-text").textContent=storyText();narrate(storyText());renderGame()},1000)
 }else if(g.type==="party"){partyLights();$("stage").classList.add("celebrate");effect(42,18,"big");effect(20,40,"big");effect(77,38,"big");effect(50,66,"big");flash()}
 renderGame();
 if(state.transitioning)$("next").disabled=true;
 const text=g.token!==undefined?tokens[g.token].label+" получен!":g.type==="spell"?"Волшебство!":"С Новым годом!";
 $("success-banner").textContent=text;$("success-banner").hidden=false;
 const stamp=renderToken;setTimeout(()=>{if(renderToken===stamp)$("success-banner").hidden=true},2200)
}
function next(){if(state.page!=="reader"||state.transitioning||$("next").disabled)return;if(state.index<9)render(state.index+1);else{clearTimeout(hintTimer);stopVoice();show("ending");playEffect("big");$("again").focus({preventScroll:true})}}
function prev(){if(state.page==="reader"&&state.index>0&&!state.transitioning)render(state.index-1)}
$("start").onclick=start;$("home").onclick=goHome;$("prev").onclick=prev;$("next").onclick=next;$("again").onclick=start;$("back-last").onclick=()=>render(9);
$("music-toggle").onclick=()=>{state.musicOn=!state.musicOn;pref("music",state.musicOn);updateControls();musicUpdate()};
$("voice-toggle").onclick=()=>{state.voiceOn=!state.voiceOn;pref("voice",state.voiceOn);updateControls();if(state.page==="reader"){if(state.voiceOn)narrate(storyText());else stopVoice()}};
$("replay").onclick=()=>{state.voiceOn=true;pref("voice",true);updateControls();narrate(storyText())};
$("hint").onclick=()=>showHint();$("skip").onclick=()=>{const g=games[state.index];if(!g)return;state.actions[state.index]=Array.from({length:g.count},(_,k)=>k);finishGame()};
document.addEventListener("keydown",e=>{if(state.page!=="reader"||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==="ArrowRight"){e.preventDefault();next()}else if(e.key==="ArrowLeft"){e.preventDefault();prev()}});
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopVoice();music.pause()}else musicUpdate()});
updateControls();preload(1);
