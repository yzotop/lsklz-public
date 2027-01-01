// One new transfer case per skill. The other two come from the skills map.
const freshCases=[
 ['У платного тарифа 100 клиентов по 500 ₽. После изменения осталось 80 по 650 ₽. Поддержка подорожала на 4 000 ₽ за период. Что скажешь владельцу?', 'Выручка выросла с 50 до 52 тысяч. При прочих равных вклад после поддержки упал на 2 тысячи. Проверь удержание и одинаковую длину периодов.'],
 ['У заказа две позиции и три оплаты. После JOIN сумма позиций утроилась. Как перепишешь расчёт и чем его проверишь?', 'Соединение породило шесть строк. Сначала агрегируй каждую сторону до заказа. Проверь две позиции одной цены, чтобы SUM(DISTINCT price) не скрыл ошибку.'],
 ['Эксперимент рандомизирован по магазинам. Аналитик строит интервал по чекам как независимым наблюдениям. Как проверишь вывод?', 'Чеки внутри магазина зависимы. Учитывай единицу назначения, например повторно выбирай целые магазины при бутстрапе. Проверь число независимых магазинов и определение метрики.'],
 ['Директор просит рейтинг худших филиалов к обеду. Какие вопросы задашь перед расчётом?', 'Уточни решение и цену ошибки. Согласуй метрику, период, размер выборки и сопоставимость филиалов. Покажи влияние одного маленького филиала на ранжирование.'],
 ['Генератор отдал два заказа и завершился исключением. Средний чек пока совпадает с планом. Как проверить, что частичный отчёт не ушёл?', 'Подставь генератор с двумя yield и исключением. Проверь ошибку и ноль вызовов публикации. На полном потоке требуй ровно одну публикацию. Это не ловит тихое усечение без маркера полноты.'],
 ['После таймаута повтор создания накладной вернул другой id. Как воспроизвести и предотвратить дубли?', 'Разорви связь после фиксации. Повтори тот же ключ и тело, проверь один эффект и прежний id. Свяжи ключ и результат атомарно, отклоняй другое тело.'],
 ['Скопировали только файл SQLite во время записи в режиме WAL. После восстановления нет последних оплат. Что проверишь?', 'Зафиксированные изменения могут оставаться в журнале WAL. Создай согласованный снимок через backup API. Восстанови отдельно и сверь контрольную запись и время среза.'],
 ['Сервис работает локально, но в контейнере записать отчёт нельзя. Как локализуешь проблему без расширения прав всем?', 'Установи фактический UID процесса, путь, владельца каталога и режим монтирования. Проверь запись от того же пользователя на тестовом томе. Измени минимально нужное разрешение.'],
 ['Медиана задержки стабильна, но пользователи жалуются на ожидание. Что измеришь и как сузишь поиск?', 'Сравни p95 и p99, долю таймаутов и объём запросов по маршрутам. По идентификатору медленного запроса раздели ожидание очереди и обработку.'],
 ['Два процесса одновременно увидели последнее свободное место. Как доказать, что бронь получит один?', 'Сделай условное атомарное обновление при положительном остатке. Синхронизируй старт двух клиентов. Проверь одну успешную запись и нулевой остаток.'],
 ['В двух филиалах суммы поменяли местами. Общий итог и средний чек совпали. Какой тест заблокирует выдачу?', 'Сверь точный набор пар филиал и сумма с независимым источником, проверь уникальность и полноту. Испытай перестановку и корректный контроль. Проверка итога не видит принадлежность.'],
 ['На 80 разрешённых запросах модель отказала 8 раз. На 20 запрещённых ответила 3 раза. Что сообщишь перед выпуском?', 'Ложные отказы составили 10%, ложные допуски 15%. Раздели цену ошибок и пороги. Проверь на новой выборке, особенно для малой запрещённой группы.'],
 ['Агент работает 6 минут, проверка человеком занимает 12 и исправления ещё 7. Вручную нужно 22 минуты. Расширишь пилот?', 'При последовательных этапах ожидание выросло до 25 минут, занятость сократилась до 19. Уточни цель и сравни качество на нескольких одинаковых партиях.'],
 ['Explain to a customer why a completed job is still missing from the dashboard. What would you verify first?', 'State what is confirmed and what remains unknown. “The worker recorded completion. I will trace the job ID through storage and the read API before confirming that the result is available.”']
]
const interviewDay=86400000
function interviewData(){return state.interview??={log:[],session:null}}
function interviewStats(i,now=Date.now()){
 const log=interviewData().log.filter(a=>a.i===i)
 let streak=0
 for(const a of log)streak=a.pass?streak+1:0
 const last=log.at(-1)
 const due=last?last.time+interviewDay*[0,1,3,7,14][Math.min(4,streak)]:0
 const repeat=log.filter(a=>!a.help&&!a.ok).slice(-2)
 return {i,log,last,due,streak,repeat,priority:last?(due<=now?(streak?1:0):3):2}
}
function interviewPlan(){
 return skills.map((_,i)=>interviewStats(i)).sort((a,b)=>a.priority-b.priority||
  a.due-b.due||((grade(a.i)||5)-(grade(b.i)||5))||
  [4,10,5,1,9,8,6,11,7,12,2,0,3,13].indexOf(a.i)-[4,10,5,1,9,8,6,11,7,12,2,0,3,13].indexOf(b.i))
}
function interviewCard(){
 const count=interviewPlan().filter(x=>x.priority<2).length
 return '<button class="topic wide" onclick="interview()"><small>СОБЕСЕДОВАНИЕ · '+(interviewData().session?'ПРОДОЛЖИТЬ':'К ПОВТОРУ '+count)+'</small><b>Три вопроса инженеру →</b></button>'
}
function interviewCase(i,v){return v===0?freshCases[i]:skills[i].slice(2*v,2*v+2)}
function interview(){
 const data=interviewData(),plan=interviewPlan(),focus=plan.slice(0,3)
 let html='<article><small>APPLIED AI · 10–15 МИН</small><h2>Инженерное интервью</h2><p>Ответь своими словами, затем реши короткую задачу. Тренажёр проверяет выбор автоматически. Содержание своего рассказа оцениваешь ты.</p>'
 html+='<button class="primary" onclick="interviewStart()">'+(data.session?'Продолжить интервью':'Начать интервью')+' →</button><h3>'+(data.session?'Текущая тройка':'Ближайшие темы')+'</h3>'+ (data.session?.ids||focus.map(x=>x.i)).map(i=>skills[i][0]).join(' · ')
 html+='<details><summary>Рассказ о себе за 50 секунд</summary>10 секунд на роль и задачу, 20 на личное решение, 10 на измеримый результат и 10 на ограничение или следующий тест.</details></article>'
 html+='<h2>Диагностика</h2><p>После ошибки, помощи или неполного объяснения тема возвращается в очередь сразу. После самостоятельного успеха — через 1, 3, 7 и 14 дней. Сначала идут пробелы, затем плановое повторение и новые темы. Можно тренироваться досрочно.</p>'
 for(const {i,log,last,priority,due,repeat} of plan){
  const label=!last?'Нет попыток':priority===0?(last.help?'После помощи':!last.ok?'Ошибка в задаче':'Дополнить ответ'):priority===1?'Пора повторить':'Повтор '+new Date(due).toLocaleDateString('ru')
  html+='<details><summary>'+skills[i][0]+' · '+label+'</summary>'
  if(repeat.length===2)html+='<p>Две самостоятельные ошибки в контрольных задачах темы. Сравни попытки '+repeat.map(a=>'<button onclick="openAttempt('+a.id+')">№'+a.id+'</button> «'+esc(a.text.slice(0,90))+'»').join(' и ')+'. Причины могут различаться.</p>'
  html+=log.slice().reverse().map(a=>`<details id="try${a.id}"><summary>№${a.id} · ${new Date(a.time).toLocaleDateString('ru')} · ${support[a.firstHelp]} · ${a.ok?'выбор верный':'ошибка'}</summary><p>${esc(interviewCase(i,a.v)[0])}</p><pre>${esc(a.text)}</pre><p>${esc(interviewCase(i,a.v)[1])}</p><p>${esc(bank[a.q][2])}</p><p>Помощь на контроле · ${a.assisted?"да":"нет"}</p><p>Выбор · ${esc(bank[a.q][3+a.choice])}</p><p>${esc(bank[a.q][6])}</p><p>Самооценка · ${a.full?'объяснил и проверил':'есть пробел'}</p><pre>${esc(a.note||'Без исправления')}</pre></details>`).join('')
  html+='<button onclick="interviewStart('+i+')" '+(data.session?'disabled':'')+'>Один вопрос</button> <button onclick="challenge('+i+')">Практика по теме</button></details>'
 }
 if(data.log.length||data.session)html+='<button class="plain" onclick="eraseInterview()">Удалить историю интервью и черновик</button>'
 show(4,html)
}
function openAttempt(id){
 const el=$('try'+id)
 el.parentElement.open=true
 el.open=true
 el.scrollIntoView()
}
function eraseInterview(){
 if(confirm('Удалить все интервью в этом браузере? Остальной прогресс сохранится.')){delete state.interview;save();interview()}
}
function interviewStart(one){
 remember('int',0)
 const data=interviewData()
 if(!data.session)data.session={ids:one===undefined?interviewPlan().slice(0,3).map(x=>x.i):[one],at:0}
 const s=data.session,i=s.ids[s.at],log=interviewStats(i).log
 if(!s.d){
  const v=log.length%3
  const order=[0,1,2]
  for(let n=2;n>0;n--){const j=Math.floor(Math.random()*(n+1));[order[n],order[j]]=[order[j],order[n]]}
  s.d={v,q:skills[i][1]-1+v,text:'',help:0,order,note:''}
  save()
 }
 const d=s.d,[prompt,explain]=interviewCase(i,d.v),q=bank[d.q]
 let html=`<button class="plain" onclick="interview()">← Диагностика</button><article><small>ИНТЕРВЬЮ · ${s.at+1} / ${s.ids.length} · ${skills[i][0]}</small><h2>${esc(prompt)}</h2>`
 if(!d.locked){
  html+='<form class="stack" id="first"><label for="reply">Запиши решение и способ проверки. Используй вымышленные данные.</label><textarea id="reply" maxlength="2500" required></textarea><label for="aid">Как отвечал?</label><select id="aid">'+support.map((v,k)=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><button class="primary">Зафиксировать ответ →</button></form>'
 }else{
  html+='<small>'+support[d.help]+'</small><pre>'+esc(d.text)+'</pre><h3>Контрольный вопрос</h3><p>'+esc(q[2])+'</p>'+(q[7]?'<pre>'+esc(q[7])+'</pre>':'')
  if(d.choice==null)html+='<div class="stack" id="checkChoice">'+d.order.map(k=>'<button>'+esc(q[3+k])+'</button>').join('')+'</div>'
  else html+=`<p>Твой выбор · ${esc(q[3+d.choice])}</p>${d.choice?'<p>Верный ответ · '+esc(q[3])+'</p>':''}<div class="explain"><b>${d.choice===0?'Верно':'Ошибка'}</b><p>${esc(q[6])}</p><b>Сверь первый ответ</b><p>${esc(explain)}</p></div>
  <form class="stack" id="debrief"><label for="fix">Исправление или граница проверки</label><textarea id="fix" maxlength="1200"></textarea>
  <label for="self">Что было в первом ответе?</label><select required id="self"><option value="">Выбери</option><option value="yes">Решение и проверка</option><option value="no">Пропустил важную часть</option></select>
  <label><input id="assisted" type="checkbox" style="width:auto"> Использовал помощь на контрольном вопросе</label>
  <button class="primary">${s.at+1<s.ids.length?'Сохранить и продолжить':'Завершить интервью'}</button></form>`
 }
 show(4,html+'</article>')
 if(!d.locked){
  $('reply').value=d.text;$('aid').value=d.help
  $('first').oninput=()=>{d.text=$('reply').value;d.help=+$('aid').value;save()}
  $('first').onsubmit=e=>{
   e.preventDefault()
   if(!d.text.trim())return $('reply').focus()
   d.locked=true;save();interviewStart()
  }
 }else if(d.choice==null){
  Array.from($('checkChoice').children).forEach((b,j)=>b.onclick=()=>{d.choice=d.order[j];save();interviewStart()})
 }else{
  $('fix').value=d.note;$('self').value=d.self||'';$('assisted').checked=!!d.assisted
  $('debrief').oninput=()=>{d.note=$('fix').value;d.self=$('self').value;d.assisted=$('assisted').checked;save()}
  $('debrief').onsubmit=e=>{
   e.preventDefault()
   const full=d.self==='yes',ok=d.choice===0,help=d.help||Number(d.assisted)
   data.log.push({...d,i,id:data.log.length+1,time:Date.now(),full,ok,firstHelp:d.help,help,pass:!help&&ok&&full})
   s.at++;delete s.d
   if(s.at<s.ids.length)return interviewStart()
   const results=data.log.slice(-s.at)
   data.session=null;save()
   show(4,'<article><h2>Итоги интервью</h2><p>Самостоятельно с полной самооценкой · '+results.filter(a=>a.pass).length+' из '+results.length+'</p>'+results.map(a=>'<p>'+skills[a.i][0]+' · '+(a.pass?'✓ повтор по расписанию':a.help?'повтор без помощи':a.ok?'дополни объяснение':'проверь решение')+'</p>').join('')+'<button class="primary" onclick="interview()">Диагностика и повтор →</button></article>')
  }
 }
}
