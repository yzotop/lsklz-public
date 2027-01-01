// Local navigation and recovery. No server state.
const uxKey='lsklz.public.21.session'
let pref={minutes:15,recents:[]}
try{Object.assign(pref,JSON.parse(localStorage.getItem(uxKey))||{})}catch{}
const stash=()=>{try{localStorage.setItem(uxKey,JSON.stringify(pref))}catch{}}
function ui(n,html){
 stopCode?.()
 tab=n
 $('tabs').innerHTML=['Сегодня','Занятия','Повтор','Прогресс'].map((t,j)=>'<button aria-current="'+(j===n)+'" onclick="hub('+j+')">'+t+(j===2&&dueCount()?' <i>'+dueCount()+'</i>':'')+'</button>').join('')
 $('view').innerHTML=html;scrollTo(0,0)
}
function hub(n){[homeUX,()=>pickCatalog(0),reviewUX,progressUX][n]()}
const missedLabs=()=>labs.map((_,i)=>i).filter(i=>state.scores['p'+i]===0)
const dueCount=()=>wrong().length+missedLabs().length+interviewPlan().filter(x=>x.priority<2).length
const unit=(type,i,title,note,call)=>({type,i,title,note,call})
function remember(type,i=0){
 pref.recents=[[type,i],...pref.recents.filter(([t,x])=>t!==type||i!==x)].slice(0,30)
 stash()
}
function pending(){
 const opts=[...pref.recents,...exams.map((_,i)=>['exam',i]),['diff',0],['diff',1]]
 for(let i=0;i<liveProblems.length;i++)opts.push(['live',i])
 for(let i=0;i<=tracks.length;i++)opts.push(['route',i])
 for(let i=0;i<labs.length;i++)opts.push(['math',i])
 for(let i=0;i<4;i++)opts.push(['algorithm',i],['audit',i])
 opts.push(['quiz',0])
 caseBank.forEach((v,i)=>opts.push(['case',i]))
 dataLabs.forEach((v,k)=>opts.push(['data',k]))
 Object.keys(simData().runs).forEach(i=>opts.push(['sim',+i]))
 opts.push(['int',0],['code',drafts.last])
 skills.forEach((v,i)=>opts.push(['skill',i]))
 exercises.forEach((v,i)=>opts.push(['code',i]))
 const found=new Map()
 for(const [t,i] of opts){

  if(!Number.isInteger(i))continue
  let u=null
  if(t==='exam'&&drafts['exam'+i]?.started&&!drafts['exam'+i].pass)u=unit('Deliver',i,exams[i][0],examStatus(i),'deliver('+i+')')
  else if(t==='diff'&&drafts['diff'+i]?.first&&!drafts['diff'+i].done)u=unit('Ревью',i,i?'Ревью проекта':'Ревью фрагмента','Закончить вердикт','inspectDiff('+i+')')
  else if(t==='route')u=routePending(i)
  else if(t==='math'&&state.math?.[i])u=unit('Расчёт',i,labs[i][0],'Незаконченный расчёт','lab('+i+')')
  else if(t==='algorithm'||t==='audit')u=workPending(t,i)
  else if(t==='case'){
   const d=drafts['case'+i]
   if(caseBank[i]&&!d?.done&&(d?.prediction?.trim()||d?.locked))u=unit('Кейс',i,caseBank[i][1],d.passed?'Осталось защитить решение':d.locked?'Проверь изменённое условие':'Первый ответ сохранён','openCase('+i+')')
  }else if(t==='sim'&&simData().runs[i]&&(simData().runs[i].prediction||simData().runs[i].locked))u=unit('Инцидент',i,incidents[i][0],'Расследование не закончено','simulate('+i+')')
  else if(t==='int'&&interviewData().session)u=unit('Интервью',0,'Инженерное интервью','Вопрос '+(interviewData().session.at+1)+' из '+interviewData().session.ids.length,'interviewStart()')
  else if(t==='skill'&&state.drafts[i])u=unit('Навык',i,skills[i][0],'Продолжи самостоятельный ответ','challenge('+i+')')
  else if(t==='code'&&i===51&&drafts[i]?.implementing&&!drafts[i].independent)u=unit('Implement',i,'Сверка чеков','Своя функция и тесты','editCode(51)')
  else if(t==='code'&&exercises[i]&&!drafts[i]?.done&&(drafts[i]?.code!=null||drafts[i]?.tried))u=unit('Редактор',i,exercises[i].title,drafts[i].tried?'Исправь код и повтори проверку':'Черновик кода сохранён','editCode('+i+')')
  else if(t==='data'){
   const n=dataStart+i,d=drafts[n]
   if(d&&!d.done&&(d.prediction||d.locked)&&d.code==null&&!d.tried)u=unit('Данные',i,dataLabs[i].title,d.locked?'Переходи к коду после прогноза':'Прогноз сохранён','forecast('+i+')')
  }else if(t==='live'&&simData().live[i]&&!simData().live[i].done&&(simData().live[i].attempts.length||simData().live[i].code!==liveProblems[i].start))u=unit('Лайвкодинг',i,liveProblems[i].title,'Продолжи поиск дефекта','liveLab('+i+')')
  else if(t==='quiz'&&state.at%3)u=unit('Вопросы',state.at,bank[state.at][0],'Вопрос '+(state.at%3+1)+' из 3','start('+state.at+')')
  if(u&&!found.has(u.call))found.set(u.call,u)
 }
 return [...found.values()]
}
const countCode=()=>exercises.filter((_,i)=>drafts[i]?.done).length
const pct=(n,d)=>'<progress value="'+n+'" max="'+d+'"></progress>'
const tile=(call,title,meta,under='')=>'<button class="uxrow" onclick="'+call+'"><span><small>'+esc(meta)+'</small><b>'+esc(title)+'</b>'+under+'</span><span class="arr">›</span></button>'
function iconUX(){
 let iso=''
 for(let i=0;i<3;i++){
 const y=95-i*32
 iso+='<g transform="translate(0 '+y+')"><path d="M22 64 132 10 242 64 132 118Z" fill="'+(i===2?'#cefa79':'#185443')+'"/><path d="M22 64v13l110 55 110-55V64l-110 54Z" fill="'+(i===2?'#8fca51':'#0d372b')+'"/><path d="M132 118v14"/></g>'
 }
 return '<svg class="iso" viewBox="0 0 264 244" fill="none" stroke="#a9d788" stroke-width="1.25">'+iso+'<g stroke="#133d31" stroke-width="2.4"><path d="M58 67l111 55M94 50l111 54" stroke-opacity=".15"/><path d="M86 89l26 13 61-30m-50 37 26 13 32-16" stroke-width="5"/><path d="M114 75l14-7 14 7-14 7Z" fill="#133d31"/></g></svg>'
}
function setTime(m){pref.minutes=m;stash();homeUX(true)}
function homeUX(choose=false){
 const list=pending(),m=pref.minutes
 let i=state.at, u=unit('Три вопроса',i,bank[i][0], 'Вопрос '+(i%3+1)+' из 3. Сразу после ответа увидишь разбор.','start('+i+')')
 if(m===15){
  const seq=[3,0,1,2,4,5,6]
  const id=seq.reduce((a,b)=>simData().history.filter(x=>x.id===a).length<=simData().history.filter(x=>x.id===b).length?a:b)
  u=unit('Расследование',id,['Запрос не проходит','Почему тормозит помощник?','На диске нет места','Куда пропал заказ?','Не та версия','Как вернуть данные?','Почему ИИ отвечает медленно?'][id],id===3?'Средний чек верный. Найди ошибку в выгрузке, прежде чем отчёт уйдёт руководителю.':incidents[id][1],'simulate('+id+')')
 }
 if(m===45){
  const path=[15,1,6,10,12]
  const a=path.find(n=>!drafts['case'+n]?.done || !drafts[caseCodeStart+caseCode.findIndex(t=>t.at===n)]?.done)??15
  const idx=caseCodeStart+caseCode.findIndex(t=>t.at===a)
  u=unit('Кейс + Python',a,caseBank[a][1],'Предскажи результат, проверь гипотезу и напиши тест. Для кода удобнее компьютер.',drafts['case'+a]?.done?'editCode('+idx+')':'openCase('+a+')')
 }
 const resume=!choose&&list.length
 if(resume)u=list[0]
 else if(!choose&&wrong().length)u=unit('Повтор',0,'Разбери ошибки','До трёх вопросов, на которые ты ответил неверно.','repeat()')
 else if(!choose&&missedLabs().length){
  const n=missedLabs()[0]
  u=unit('Повтор расчёта',n,labs[n][0],'Попробуй решить ещё раз. После ответа увидишь разбор.','lab('+n+')')
 }
 else if(!choose&&dueCount())u=unit('Повтор',0,'Интервью','Пора вернуться к навыку и ответить самостоятельно.','interview()')
 const recent=resume?list.slice(1):list
 ui(0,'<div class="uxhead"><h1>Сегодня</h1><div class="uxseg" aria-label="Длительность занятия">'+[3,15,45].map(n=>'<button aria-pressed="'+(m===n&&(choose||(!resume&&!dueCount())))+'" onclick="setTime('+n+')">'+n+' мин</button>').join('')+'</div></div>'+
 '<section class="feature">'+iconUX()+'<small class="tag">'+(resume?'ПРОДОЛЖИТЬ  /  ':'')+esc(u.type.toUpperCase())+'</small><h2>'+esc(u.title)+'</h2><p>'+esc(u.note)+'</p><button class="primary" onclick="'+u.call+'">'+(resume?'Продолжить':'Начать')+'  →</button></section>'+
 (recent.length?'<h2>Ещё в работе</h2>'+recent.slice(0,2).map(d=>tile(d.call,d.title,d.type+' · '+d.note)).join('')+(recent.length>2?'<button class="plain" onclick="progressUX()">Все черновики →</button>':''):'')+
 '<h2>Выбрать самому</h2><div class="uxgrid">'+tile('pathUX()','Проверка данных','Understand · Implement · Deliver')+tile('pickCatalog(1)','Python и SQL',countCode()+' из '+exercises.length+' · код')+tile('caseList()','Инженерные кейсы',caseBank.length+' кейсов · прогноз и защита')+tile('interview()','Собеседование','10–15 мин · три вопроса')+'</div><button class="uxtail" onclick="pickCatalog(0)">Все занятия и поиск <span>→</span></button>')
}
let filter=0,term=''
const formats=['Все','Код','Вопросы','Кейсы','Инциденты','Практикумы','Навыки']
function pickCatalog(n){filter=n;term='';libraryUX()}
function libraryUX(){
 ui(1,'<h1>Занятия</h1><input type="search" id="uxq" aria-label="Поиск занятий" placeholder="Тема, задача или № вопроса" value=""><div class="filters">'+formats.map((t,i)=>'<button aria-pressed="'+(filter===i)+'" onclick="pickCatalog('+i+')">'+t+'</button>').join('')+'</div><div id="matches"></div>')
 $('uxq').value=term;$('uxq').oninput=e=>{term=e.target.value;fillUX()};fillUX()
}
function jumpCode(i){
 if(i>=caseCodeStart&&!drafts['case'+caseCode[i-caseCodeStart].at]?.locked)return openCase(caseCode[i-caseCodeStart].at)
 if(i>=dataStart&&i<caseCodeStart&&!drafts[i]?.locked)return forecast(i-dataStart)
 editCode(i)
}
function fillUX(){
 const q=term.trim().toLowerCase().replace(/^№\s*/,'')
 if(!filter&&!q){$('matches').innerHTML='<div class="uxgrid">'+[
 ['examList()','Deliver',exams.length+' проектов'],['reviewMode()','Review AI Code','Три уровня'],['pathUX()','Проверка данных','Сквозной маршрут'],['defenseList()','Алгоритмы и ревью','4 задачи и 4 защиты'],['pickCatalog(2)','Вопросы','' + bank.length+' вопросов · '+groups.length+' тем и повторов'],['pickCatalog(1)','Код','' + exercises.filter(e=>!e.tables).length+' Python · '+exercises.filter(e=>e.tables).length+' SQL'],['pickCatalog(3)','Инженерные кейсы','' + caseBank.length+' кейсов · '+caseGroups.length+' блоков'],['pickCatalog(4)','Дежурство инженера','' + incidents.length+' инцидентов'],['pickCatalog(5)','Практикумы','' + (tracks.length+1)+' маршрутов · '+dataLabs.length+' прогнозов'],['pickCatalog(6)','Навыки и интервью','' + skills.length+' навыков · '+freshCases.length*3+' сценария'],['lab(state.lab)','Задачи на расчёт','' + labs.length+' задач · ответ числом'],['liveLab()','Лайвкодинг','Python · '+liveProblems.length+' этапа'],['warmUX()','Разминка','' + lessons.length+' карточки · отдельно от курса']].map(x=>tile(...x)).join('')+'</div>';return}
 let parts=[],num=0
 function row(k,call,title,meta,extra=''){
 if(filter&&filter!==k)return
 if(q&&!(title+' '+meta+' '+extra).toLowerCase().includes(q))return
 parts.push(tile(call,title,meta));num++
 }
 if(/^\d+$/.test(q)&&+q>=1&&+q<=bank.length&&(!filter||filter===2)){let n=+q-1;parts.push(tile('start('+n+')',bank[n][1],'№'+(n+1)+' · '+bank[n][0]));num++}
 if(q&&!/^\d+$/.test(q))bank.forEach(([t,title,body],i)=>row(2,'start('+i+')',title,'№'+(i+1)+' · '+t,body))
 else if(!q)groups.forEach(({name,start:s,end:e},i)=>row(2,'rounds('+i+')',name+(s>=264&&s<300?' · повторение':''),'№ '+(s+1)+'–'+e+' · '+score(s,e)+' / '+(e-s)))
 exercises.forEach((e,i)=>row(1,'jumpCode('+i+')',e.title.replace(/^(Python|SQL) · /,''),(e.tables?'SQL':'Python')+' · '+(drafts[i]?.done?'✓ решено':drafts[i]?.code!=null?'черновик':i>=caseCodeStart?'через кейс':i>=dataStart?'с прогнозом':i>=34?'практикум':i>=17?'закрепление':'основа'),e.body))
 caseBank.forEach(([g,name,txt],i)=>row(3,'openCase('+i+')',name,caseGroups[g]+(drafts['case'+i]?.done?' · ✓':''),txt))
 incidents.forEach(([name,txt],i)=>row(4,'simulate('+i+')',name,'Инцидент · '+simData().history.filter(x=>x.id===i).length+' прохождений',txt))
 row(4,'simList()','История расследований','Дежурство инженера')
 row(4,'liveLab()','Лайвкодинг','Два этапа · Python')
 row(5,'pilot()','Можно ли доверять отчёту?','Велопрокат · 7 шагов')
 tracks.forEach(([id,title,about],i)=>row(5,'track('+i+')',title,'Инженерный практикум',about))
 dataLabs.forEach((t,i)=>row(5,'forecast('+i+')',t.title,'Данные и API · прогноз '+(i+1),t.prompt))
 labs.forEach(([name],i)=>row(5,'lab('+i+')',name,'Расчёт · ответ числом'))
 row(6,'interview()','Собеседование','Интервью по '+skills.length+' навыкам')
 row(6,'skillMap()','Карта навыков','Попытки и самооценка')
 skills.forEach(([name],i)=>row(6,'challenge('+i+')',name,'Навык · '+levels[grade(i)]))
 exams.forEach(([title],i)=>row(5,'deliver('+i+')',title,'Deliver · '+examStatus(i)))
 row(5,'reviewMode()','Review AI Code','Ревью на трёх уровнях')
 row(5,'pathUX()','Проверка данных','SQL · расследование · объяснение · защита')
 algorithms.forEach((v,i)=>row(5,'algorithm('+i+')',v[0],'Алгоритмы',v[1]))
 auditGroups.forEach(([name],i)=>row(5,'auditGroup('+i+')',name,'Ревью кода · защита'))
 if(filter===2&&!q)parts.push(tile('warmUX()','Разминка','' + lessons.length+' карточки'))
 $('matches').innerHTML=(num?'<p class="sub">Найдено · '+parts.length+'</p><div class="uxgrid">'+parts.join('')+'</div>':'<p>Совпадений нет. Попробуй другую тему или выбери «Все».</p>')
}
function warmUX(){ui(1,warmup())}
function reviewUX(){
 let ids=wrong(),due=interviewPlan().filter(x=>x.priority<2),missed=missedLabs()
 ui(2,'<h1>Повтор</h1><article><h2>Вопросы · '+ids.length+'</h2>'+review()+'</article>'+
 (ids.length?'<div class="uxgrid">'+ids.map(i=>tile('start('+i+')',bank[i][1],'№'+(i+1)+' · '+bank[i][0])).join('')+'</div>':'')+
 '<h2>Расчёты · '+missed.length+'</h2>'+missed.map(i=>tile('lab('+i+')',labs[i][0],'Попробовать ещё раз')).join('')+
 '<h2>Интервью · '+due.length+'</h2>'+(interviewData().session?tile('interviewStart()','Продолжить интервью','Сохранённая сессия'):due.map(x=>tile('interviewStart('+x.i+')',skills[x.i][0],x.streak?'Плановый повтор':'Вернуться к ответу')).join('')||'<p class="sub">Нет назначенных повторов.</p>')+
 '<button class="uxtail" onclick="homeUX()">Вернуться к занятию →</button>')
}
function progressUX(){
 const summary=(name,count,of,call)=>tile(call,name,count+' / '+of,pct(count,of))
 const list=pending()
 ui(3,'<h1>Прогресс</h1><p class="sub">Только в этом браузере. На другом устройстве история отдельная.</p><div class="uxgrid">'+
 summary('Верные ответы',total(),bank.length,'pickCatalog(2)')+summary('Решённые задачи',countCode(),exercises.length,'pickCatalog(1)')+
 summary('Завершённые кейсы',caseBank.filter((_,i)=>drafts['case'+i]?.done).length,caseBank.length,'caseList()')+
 summary('Варианты инцидентов',new Set(simData().history.map(r=>r.id+":"+r.v)).size,incidents.reduce((n,t)=>n+t[4].length,0),'simList()')+
 summary('Задачи на расчёт',labs.filter((_,i)=>state.scores['p'+i]===1).length,labs.length,'lab(state.lab)')+
 summary('Самооценка без помощи',skills.filter((_,i)=>grade(i)).length,skills.length,'skillMap()')+
 summary('Лайвкодинг',simData().live.filter(x=>x?.done).length,liveProblems.length,'liveLab()')+
 summary('Deliver',exams.filter((_,i)=>drafts['exam'+i]?.pass).length,exams.length,'examList()')+tile('defenseList()','Алгоритмы и ревью',workSummary())+tile('interview()','История интервью','Ответов · '+interviewData().log.length)+'</div><h2>В работе · '+list.length+'</h2>'+list.map(d=>tile(d.call,d.title,d.type+' · '+d.note)).join('')+'<button class="uxtail" onclick="reviewUX()">Что повторить →</button>')
}

function routePending(i){
 const [id,title,,...steps]=i?tracks[i-1]:['pilot','Велопрокат','',...pilotSteps]
 const d=drafts[id]
 if(!d)return
 const solved=(s,j)=>typeof s==='number'?drafts[s]?.done:s==='export'?d.exported:
  !i&&j===6?d.finished:d[j]===s[i?2:3]
 const j=Number.isInteger(d.step)&&!solved(steps[d.step],d.step)?d.step:steps.findIndex((s,k)=>!solved(s,k))
 if(j<0||!Object.keys(d).length)return
 const s=steps[j],call=typeof s==='number'?'editCode('+s+')':i?'track('+(i-1)+','+j+')':'pilot('+j+')'
 return unit('Практикум',i,title,'Шаг '+(j+1)+' из '+steps.length,call)
}

// Only named screens and numeric arguments go in history. Notes stay in local storage.
function installHistory(){
 const screens=['homeUX','pickCatalog','reviewUX','progressUX','rounds','start','repeat','lab','liveLab','openCase','caseList','dataList','forecast','track','pilot','trackList','interview','interviewStart','simulate','simList','challenge','skillMap','editCode','warmUX','defenseList','algorithm','auditGroup','pathUX','deliver','examList','reviewMode','inspectDiff']
 const original=new Map()
 let rendering=false,initial=true
 for(const name of screens){
  original.set(name,window[name])
  window[name]=function(...args){
   if(rendering)return original.get(name)(...args)
   const prev=history.state
   if(prev?.name==='pickCatalog')history.replaceState({...prev,term},'')
   const dest={name,args}
   const same=prev?.name===name&&JSON.stringify(prev.args)===JSON.stringify(args)
   if(initial||same)history.replaceState(dest,'')
   else history.pushState(dest,'',location.pathname+location.search)
   initial=false
   rendering=true
   try{return original.get(name)(...args)}finally{rendering=false}
  }
 }
 window.onpopstate=e=>{
  const r=e.state
  if(!original.has(r?.name)){initial=true;boot();return}
  rendering=true
  try{
   if(r.name==='interviewStart'&&!interviewData().session)return interview()
   if(r.name==='repeat'&&!wrong().length)return reviewUX()
   original.get(r.name)(...r.args)
   if(r.name==='pickCatalog'&&r.term){term=r.term;$('uxq').value=term;fillUX()}
  }finally{rendering=false}
 }
 boot()
}
