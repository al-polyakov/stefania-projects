
const $=q=>document.querySelector(q),pages=[...document.querySelectorAll('article')],a=$('audio');let n=0;
function show(){n=Math.max(0,pages.findIndex(p=>'#'+p.id===location.hash));pages.forEach((p,k)=>p.classList.toggle('active',k===n));$('footer').classList.toggle('hide',!n);$('#count').textContent=n?n+' из 10':'Книга-игра';$('#back').href='#'+pages[Math.max(0,n-1)].id;$('#next').href='#'+pages[n===10?0:n+1].id;$('#next').textContent=n===10?'Сначала ↺':'Дальше →';$('progress').value=n;scrollTo(0,0)}
$('#home').onclick=()=>location.hash='cover';$('#music').onclick=async()=>{if(a.paused)await a.play();else a.pause();$('#music').textContent=a.paused?'♫ Музыка':'♫ Выключить'};
document.querySelectorAll('figure').forEach(f=>{let [x,y]=f.dataset.pos.split(' ').map(Number),hint=f.nextElementSibling,q=hint.textContent,k=0;f.onclick=e=>{if(f.querySelector('i'))return;let b=f.getBoundingClientRect();if(Math.hypot((e.clientX-b.left)/b.width*100-x,((e.clientY-b.top)/b.height*100-y)*.56)<(k>1?19:12)){hint.textContent=f.dataset.answer;f.insertAdjacentHTML('beforeend','<i style="left:'+x+'%;top:'+y+'%"></i>')}else hint.textContent=++k>1?(x>60?'Посмотри справа! ':x<40?'Посмотри слева! ':'Ближе к середине! ')+q:'Ещё разок! '+q}})
function step(d){if(pages[n+d])location.hash=pages[n+d].id}
onhashchange=show;onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};let u,v;ontouchstart=e=>{u=e.touches[0].clientX;v=e.touches[0].clientY};ontouchend=e=>{let d=u-e.changedTouches[0].clientX;if(Math.abs(d)>55&&Math.abs(d)>Math.abs(v-e.changedTouches[0].clientY)*2)step(Math.sign(d))};document.body.className='live';show()
const synth=window.speechSynthesis,play=$('#listen'),stopBtn=$('#stop'),msg=$('#msg');
const lines=pages.map((p,i)=>[...p.querySelectorAll(i?'h2,p':'b,h1')].flatMap(el=>el.textContent.trim().split(/(?<=[.!?…])\s+(?=[А-ЯЁ])/u).map(t=>({el,t}))));
let mode=0,index=0,serial=0,cur,mark;
function controls(){
play.textContent=['▶ Слушать сказку','Ⅱ Пауза','▶ Продолжить'][mode];stopBtn.hidden=!mode;
if(mark)mark.classList.remove('lit');
if(mode){mark=lines[n][index].el;mark.classList.add('lit')}
}
function reset(){++serial;mode=index=0;if(synth)synth.cancel();controls();msg.textContent=''}
function fail(){reset();msg.textContent='Не удалось начать чтение. Открой книжку в браузере и проверь, доступен ли русский голос на устройстве.'}
const accents=new Map('Сте́ша Поляко́ва Морко́вная та́йна Письмо́ поду́шке Зайчо́нок Шу́стрик просну́лся оттого́ щекота́л лежа́ла уголо́к шевели́лся ветерке́ морко́вкой па́хнет тяну́лась пункти́рная доро́жка красне́л кре́стик руче́й непосе́дой обогна́л э́хо кла́дом помча́лся отве́тило уже́ перескочи́л Мо́стик Морко́вный оре́шником затормози́л хво́стик земле́ красова́лся ка́рте приню́хался нарисо́ван рису́ет копну́л извини́те удиви́лся здоро́вается смахну́л оста́тки земли́ уви́дел деревя́нную две́рцу блесте́ло золото́е коле́чко внизу́ До́ма сни́зу про́сите побу́ду све́сил дыру́ у́хо пото́м нащу́пал ступе́ньку Лесна́я по́чта оказа́лась деревя́нных яче́йках пи́сьма конве́ртах ли́стьев посы́лки бересты́ посреди́ ко́мнаты стоя́л мешо́к вы́ше са́мого Шу́стрика открыва́ть пе́рвого сне́га прочита́л посмотре́л наве́рх бы́ло ле́то Всего́ одни́м глазко́м обра́довался гля́дя снежи́нку би́рке нарисо́ванная снежи́нка счита́ется хоте́лось загляну́ть потяну́л Ба́нтик развяза́лся лави́на качну́лся вы́скочила морко́вка сле́дом це́лая гора́ горе́ съе́хал ла́пам ежа́ почтальо́на зи́мний запа́с а́хнул ловя́ морко́вку лету́ за́йца вро́де ка́рта Прости́те соберу́ нарисова́ли забы́ть кусто́м устро́ил ка́рту вме́сте пи́сьмами поду́шку почто́вым я́щиком перепу́тал собира́ли морко́вки приду́мал помо́чь ежу́ Расста́вим тропи́нки морко́вные стре́лки де́лась доро́га Ве́чером друзья́ расста́вили указа́тели у́тром вы́шел тропи́нку оста́лся случа́йно доро́гу моему́ до́му промыча́л стара́тельно разгля́дывая не́бо тепе́рь домо́й попа́сть проглоти́л провожу́ наизу́сть'.toLowerCase().split(' ').map(w=>[w.replaceAll('́',''),w]));
function pronounce(t){return t.replace(/[а-яё]+/gi,w=>{const x=accents.get(w.toLowerCase());return x?w[0]+x.slice(1):w})}
function cleanSpeech(text,page){
 let t=page===1||page===2?text:pronounce(text);
 return t.replace('«…кладом!»','кладом').replace('«Я за кладом!»',', я за кладом,').replace(/[…]+/g,', ').replace(/[^А-Яа-яЁё́ .,!?-]/gu,' ').replace(/ +/g,' ').replace(/ +([,.!?])/g,'$1').replace(/^, */,'').replace(/, *$/,'.').trim()
}
function speak(){
 const id=++serial;
 controls();
 try{
 const item=lines[n][index];
 const voice=synth.getVoices().filter(v=>/^ru\b/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService))[0];
 cur=new SpeechSynthesisUtterance(cleanSpeech(item.t,n));
 cur.lang='ru-RU';if(voice)cur.voice=voice;cur.rate=.94;
 cur.onend=()=>{if(serial!==id||mode!==1)return;
 if(++index===lines[n].length){
 if(n===10){reset();msg.textContent='Конец сказки 🥕';return}
 index=0;location.replace('#'+pages[n+1].id);show()
 }
 speak()};
 cur.onerror=()=>{if(id===serial)fail()};
 synth.speak(cur);
 }catch(e){fail()}
}
play.onclick=()=>{
 if(!synth||!window.SpeechSynthesisUtterance)return fail();
 msg.textContent='';
 if(mode===1){mode=2;synth.pause();controls();return}
 if(mode===2){mode=1;controls();if(synth.speaking)synth.resume();else{synth.resume();speak()}return}
 synth.cancel();synth.resume();mode=1;speak()
};
stopBtn.onclick=reset;
onhashchange=()=>{if(location.hash==='#'+pages[n].id)return;const active=mode===1;reset();show();if(active&&n){mode=1;synth.resume();speak()}};
window.addEventListener('pagehide',reset);
if(synth)synth.getVoices();
