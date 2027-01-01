// Each fault has a probe trace, a targeted intervention and a clean replay.
const incidents=[
 ['Broken Request','В браузере нет отчёта. Нужен JSON с кодом 200. Где оборвался запрос?',
 'Сравнить клиенты','Проследить ID',
 [
 ['Исправить путь в клиенте','browser B7 GET /reports/7 → 404\ncurl C8 GET /report/7 → 200','edge B7 route=none · app B7 отсутствует\nedge C8 → app C8 OK','B9 GET /report/7 → app B9 → 200 JSON'],
 ['Обновить истёкшую сессию','browser B7 GET /report/7 → 401\ncurl C8 GET /report/7 → 200','edge B7 session expired · app B7 отсутствует\nedge C8 session valid → app C8 OK','B9 session valid → app B9 → 200 JSON'],
 ['Восстановить соединение приложения с БД','browser B7 GET /report/7 → 503\ncurl C8 GET /report/7 → 503','edge B7,C8 → app B7,C8 → db connection refused','B9 app → db connected → 200 JSON']
 ],'Повтор прошёл по проверенному маршруту. Другие роли требуют своих запросов.','Все клиенты теперь получают любые отчёты.'],
 ['Slow assistant','Цель — меньше 500 мс на задачу. Два запуска занимают около трёх секунд. Где задержка?',
 'Замерить очередь','Разложить обработку',
 [
 ['Вернуть свободный обработчик','A wait=2800 ms · B wait=2700 ms','A lock=10 sql=40 other=80 ms\nB lock=12 sql=45 other=75 ms','A 50+10+40+80=180 ms · B 45+12+45+75=177 ms'],
 ['Сократить транзакцию, удерживающую блокировку','A wait=30 ms · B wait=35 ms','A lock=2600 sql=50 other=90 ms\nB lock=2800 sql=40 other=85 ms','A 30+10+50+90=180 ms · B 35+15+40+85=175 ms'],
 ['Добавить индекс по ключу поиска','A wait=25 ms · B wait=30 ms','A lock=5 sql=2800 other=70 ms\nB lock=6 sql=2900 other=80 ms\nplan SCAN rides','plan SEARCH rides · A 25+5+50+70=150 ms · B 30+6+60+80=176 ms']
 ],'Оба замера укладываются в цель. Для p95 нужна серия под нагрузкой.','Два замера гарантируют p95 ниже 500 мс.'],
 ['Disk Full','Новый файл создать нельзя. Определи ресурс и проверь следующую ротацию.',
 'Проверить место и inode','Сверить файлы и дескрипторы',
 [
 ['Очистить истёкшие архивы по политике хранения','df 100% · df -i 12%','du 50 GB из 50 GB · старые архивы 18 GB · открытых удалённых нет','df 64% · create OK · rotation +1 GB → 66% OK'],
 ['Удалить истёкшие мелкие файлы кеша','df 35% · df -i 100%','cache 99000 файлов из 100000 inode · открытых удалённых нет','inode 18% · create OK · rotation → 19% OK'],
 ['Переоткрыть журнал у процесса после ротации','df 100% · df -i 12%','du 22 GB из 50 GB · logger fd=5 deleted 28 GB','fd=5 closed · df 44% · create OK · rotation → 46% OK']
 ],'Запись и один цикл прошли. Нужно следить за скоростью роста.','Утечка исключена при любой длительности работы.'],
 ['Missing Data','HTTP 200, средний чек 50 ₽. Публикация разрешена только для полной сверенной партии. Что остановит выпуск?',
 'Прочитать конец потока','Сверить пары с реестром',
 [
 ['Заблокировать выгрузку и дочитать пропущенную страницу','page 1 · next=2 · stop · complete=false','реестр A:30 B:70 C:50 · получено A:30 B:70','до завершения публикаций 0 · page 2 C:50 · complete=true · A:30 B:70 C:50 · публикаций 1'],
 ['Заблокировать выпуск и исправить связь с филиалом','page 1 · next=null · complete=true','реестр A:30 B:70 C:50 · получено A:70 B:30 C:50','до сверки публикаций 0 · A:30 B:70 C:50 · complete=true · публикаций 1'],
 ['Заблокировать выпуск и восстановить уникальные ID из источника','page 1 · next=null · complete=true','реестр A:30 B:70 C:50 · получено A:30 B:70 B:50','до сверки публикаций 0 · A:30 B:70 C:50 · complete=true · публикаций 1']
 ],'Состав и завершение этой партии сверены. Сам реестр может ошибаться.','Совпадение среднего гарантирует полноту следующей партии.'],
 ['Wrong Release','После релиза клиент видит v1 вместо v2. Сверь артефакт с тестами. При несовпадении нужен откат к проверенной сборке R6 с v2.',
 'Сверить сборки','Проследить трафик',
 [
 ['Откатить обе реплики на R6 по идентификатору сборки','CI R8 passed · target R8 · live A=R9 B=R9','A v1 · B v1 · cache miss','rollback A=R6 B=R6 · smoke A v2 B v2'],
 ['Вернуть маршрут с тестового пула на проверенный','CI R8 passed · live A=R8 B=R8','direct A,B v2 · gateway → test R3 v1','gateway → live R8 · A v2 B v2'],
 ['Обновить устаревший кеш и включить версию в ключ','CI R8 passed · live A=R8 B=R8','direct A,B v2 · gateway → live · cache hit R3 v1','miss R8 v2 · hit R8 v2']
 ],'Проверен конкретный путь выдачи и версия. Бизнес-логику нужно проверять отдельно.','Версия v2 доказывает правильность всех расчётов.'],
 ['Recovery','После восстановления выбери только потерянные ID из подтверждённых операций. Суммы в рублях. Повтори доставку дважды.',
 'Сверить журнал','Проверить снимок',
 [
 ['Повторить 42 и 43 с дедупликацией по ID','ack 41:+5 42:+7 43:+9 · snapshot 09:00','restored 41 · balance=5','replay 42,43 → 21 · replay 42,43 → 21 · ids 41 42 43'],
 ['Повторить только 42 с дедупликацией по ID','ack 41:+5 42:+7 43:+9 · snapshot 09:00','restored 41 43 · balance=14','replay 42 → 21 · replay 42 → 21 · ids 41 42 43'],
 ['Сверить остаток и проверить повтор без новых записей','ack 41:+5 42:+7 43:+9 · snapshot 09:00','restored 41 42 43 · balance=21','replay all → 21 · replay all → 21 · ids 41 42 43']
 ],'Все подтверждённые ID из журнала учтены один раз. Полноту журнала надо доказать отдельно.','При следующем сбое потерь точно не будет.'],
 ['Slow AI','На 10 запросах цель — менее 1 с в среднем и 10 подтверждённых ответов. Раздели задержку модели и пустой поиск. Выбери минимальное исправление.',
 'Подставить быструю модель','Подставить полный источник',
 [
 ['Убрать задержку вызова модели','база 3.2 s · 10/10 → быстрая модель 0.4 s · 10/10','полный источник 3.2 s · 10/10','повтор 0.4 s · 10/10'],
 ['Восстановить индекс источника','база 0.5 s · 4/10 → быстрая модель 0.3 s · 4/10','полный источник 0.5 s · 10/10','повтор 0.5 s · 10/10'],
 ['Исправить индекс и задержку модели','база 3.2 s · 4/10 → быстрая модель 0.4 s · 4/10','полный источник 3.2 s · 10/10','повтор 0.4 s · 10/10']
 ],'На этой выборке обе цели достигнуты. Для вывода о новых запросах нужен независимый набор.','Ускорение модели само гарантирует качество на любом источнике.']
]
function simData(){return state.sim??={runs:{},history:[],live:[]}}
function simCard(){
 const n=new Set(simData().history.map(r=>r.id)).size
 return '<button class="topic wide" onclick="simList()"><small>ИНЦИДЕНТЫ · '+n+' / 7</small><b>Дежурство инженера →</b><span>Симулятор и Python со скрытыми проверками</span></button>'
}
function simList(){
 const s=simData()
 show(2,'<h2>Дежурство инженера</h2><p>Учебная симуляция. Сначала сделай прогноз, затем изучи два снимка, выбери действие и проверь повторный запуск. В каждой лабораторной три варианта.</p><div class="grid">'+incidents.map(([name],i)=>{
  const n=s.history.filter(r=>r.id===i).length
  return `<button class="topic" onclick="simulate(${i})"><small>0${i+1} · ${s.runs[i]?'ПРОДОЛЖИТЬ':n?'✓ ПРОЙДЕНО · '+n:'НАЧАТЬ'}</small><b>${name}</b></button>`
 }).join('')+'<button class="topic" onclick="liveLab()"><small>PYTHON · '+s.live.filter(a=>a?.done).length+' / 2</small><b>Найди скрытый дефект →</b></button></div>'+simHistory(s))
}
function simHistory(s){
 if(!s.history.length)return ''
 return '<h2>Журнал дежурств</h2>'+s.history.slice().reverse().map(d=>{
  const [name,,,,variants,limit]=incidents[d.id],row=variants[d.v]
  return `<details><summary>${name} · ${d.help?'с помощью':'без помощи'} · действий ${d.actions.length}</summary>
  <b>Прогноз</b><pre>${esc(d.prediction)}</pre><b>Наблюдения</b><pre>${row[1]}\n${row[2]}</pre>
  <ol>${d.actions.map(j=>'<li>'+variants[j][0]+'</li>').join('')}</ol>
  <b>Контроль</b><pre>${row[3]}</pre><p>${d.missed?'Вывод уточнён. ':''}${limit}</p></details>`
 }).join('')
}
function replayTrace(id,d,j,row){
 if(j===d.v)return row[3]
 if(id===6){
  if(j===2)return 'Цель достигнута, но изменены сразу две переменные. Вернись к исходным данным и выбери минимальное исправление.'
  if(d.v===2)return 'Одного изменения недостаточно. '+(j===0?'0.4 s · 4/10':'3.2 s · 10/10')
 }
 if(id===5 && j!==2 && d.v!==0)return 'Баланс 21, но в план включены уже учтённые ID. Выбери точный набор потерь.'
 return 'Контроль не пройден. Исходные замеры перед новой попыткой\n'+row[1]+'\n'+row[2]
}
function simulate(id){
 remember('sim',id)
 const s=simData(),past=s.history.filter(r=>r.id===id)
 const d=s.runs[id]??={id,v:past.length%3,reads:[],actions:[],prediction:'',offset:Math.floor(Math.random()*3),side:Math.floor(Math.random()*2)}
 const [name,brief,a,b,variants,limit,over]=incidents[id],row=variants[d.v]
 const log=x=>'<pre>'+esc(x)+'</pre>'
 let html=`<button class="plain" onclick="simList()">← Все инциденты</button><article><small>0${id+1} / 07 · ОПЫТ ${past.length+1}</small><h2>${name}</h2><p>${brief}</p>`
 if(!d.locked){
  html+='<form id="predict" class="stack"><label for="hyp">Какой сбой ожидаешь? Какой сигнал это подтвердит?</label><textarea id="hyp" maxlength="700" required></textarea><label><input type="checkbox" id="aid" style="width:auto"> Использую помощь</label><button class="primary">Воспроизвести сбой</button></form>'
 }else{
  html+='<details><summary>Мой прогноз</summary>'+log(d.prediction)+'</details>'
  for(const [k,label] of [a,b].entries())html+=d.reads.includes(k)?'<b>'+label+'</b>'+log(row[k+1]):`<button onclick="probe(${id},${k})">${label}</button>`
  for(const j of d.actions)html+='<p>Действие · '+variants[j][0]+'</p>'+log(replayTrace(id,d,j,row))
  if(d.reads.length===2){
   if(!d.fixed)html+='<h3>Какое действие проверишь?</h3><div class="stack">'+[0,1,2].map(n=>(n+d.offset)%3).map(j=>`<button onclick="repair(${id},${j})" ${d.actions.includes(j)?'disabled':''}>${variants[j][0]}</button>`).join('')+'</div>'
   else html+='<h3>Что доказал контроль?</h3>'+(d.missed?'<p>Этот вывод шире наблюдений. Сверь его с повторным замером.</p>':'')+'<div class="stack">'+[d.side,1-d.side].map(k=>`<button onclick="conclude(${id},${k})">${k?over:limit}</button>`).join('')+'</div>'
  }
 }
 show(2,html+'</article>')
 if(!d.locked){
  $('hyp').value=d.prediction;$('aid').checked=!!d.help
  $('predict').oninput=()=>{d.prediction=$('hyp').value;d.help=$('aid').checked;save()}
  $('predict').onsubmit=e=>{e.preventDefault();if(!d.prediction.trim())return;d.locked=true;save();simulate(id)}
 }
}
function probe(i,k){simData().runs[i].reads.push(k);save();simulate(i)}
function repair(i,j){
 const d=simData().runs[i]
 d.actions.push(j);d.fixed=j===d.v;save();simulate(i)
}
function conclude(i,k){
 const s=simData(),d=s.runs[i]
 if(k){d.missed=true;save();return simulate(i)}
 s.history.push(d);delete s.runs[i];save()
 show(2,`<article><small>КОНТРОЛЬ ПРОЙДЕН · ${d.help?'С ПОМОЩЬЮ':'БЕЗ ПОМОЩИ'}</small><h2>${incidents[i][0]}</h2><p>Прогноз для самопроверки</p><pre>${esc(d.prediction)}</pre><p>${incidents[i][4][d.v][0]} · действий ${d.actions.length}</p><p>${incidents[i][5]}</p><div class="stack"><button class="primary" onclick="${i===6?'liveLab()':'simulate('+(i+1)+')'}">Дальше →</button><button onclick="simulate(${i})">Другой вариант</button><button onclick="simList()">Все инциденты</button></div></article>`)
}

const liveProblems=[
 {
 title:'Обрыв потока',
 brief:'Напиши генератор broken(), который отдаёт 30 и 70, затем возбуждает RuntimeError. Среднее уже равно 50. Напиши тест audit(run), возвращающий True только для правильного обработчика. Вызов run(поток, publish) должен при обрыве вернуть False без публикации, а на полном потоке [20, 60] вызвать publish(40) ровно раз и вернуть True. Тест должен сам вызвать оба сценария.',
 start:'def broken():\n    pass\n\ndef audit(run):\n    return False',
 harness:`
def stream_test():
    g = broken()
    if iter(g) is not g or next(g) != 30 or next(g) != 70:
        return False
    try:
        next(g)
    except RuntimeError:
        return True
    return False

def verify(mode):
    seen = []
    def run(rows, publish):
        data = []
        try:
            for x in rows:
                data.append(x)
        except RuntimeError:
            seen.append((data, False))
            if mode == 1:
                publish(50)
            return mode == 2
        seen.append((data, True))
        if mode == 3:
            return False
        publish(41 if mode == 4 else sum(data) / len(data))
        if mode == 5:
            publish(40)
        return True
    result = audit(run)
    return (result, ([30,70], False) in seen and ([20,60], True) in seen)
`,
 cases:[['stream_test()','True'],['verify(0)','(True, True)'],...[1,2,3,4,5].map(n=>['verify('+n+')','(False, True)'])],
 feedback:['Генератор и момент обрыва','Рабочая реализация и оба вызова','Лишняя публикация при обрыве','Ошибочный статус','Отказ на чистых данных','Неверное среднее','Повторная публикация'],
 hint:'Передай методу run функцию списка append. Для каждого потока заведи отдельный список и сохрани оба статуса до сравнения.',
 limit:'Тест видит исключение. Тихое завершение без ошибки требует отдельного признака полноты.'
 },{
 title:'Сверка партии',
 brief:'Реализуй valid(expected, rows, complete). expected — словарь филиал → сумма, rows — список пар (филиал, сумма). Верни True только для завершённой выгрузки с точным соответствием реестру и без повторных ID. Порядок произвольный. Пустая завершённая выгрузка допустима для пустого реестра.',
 start:'def valid(expected, rows, complete):\n    return sum(expected.values()) == sum(x[1] for x in rows)',
 harness:'',
 cases:[
 ["valid({'A':30,'B':70}, [('B',70),('A',30)], True)",'True'],
 ["valid({'A':30,'B':70}, [('A',70),('B',30)], True)",'False'],
 ["valid({'A':30,'B':70}, [('A',30),('B',70)], False)",'False'],
 ["valid({'C':0,'D':80}, [('D',80)], True)",'False'],
 ["valid({'X':20}, [('X',20),('X',20)], True)",'False'],
 ["valid({'E':50}, [('F',50)], True)",'False'],
 ["valid({}, [], True)",'True'],
 ["valid({'K':0,'L':0}, [('L',0),('K',0)], True)",'True']],
 feedback:['Чистая партия в другом порядке','Суммы переставлены между филиалами','Нет подтверждения завершения','Пропущен филиал','Повтор одного ID','Чужой ID','Пустой контроль','Нулевые суммы'],
 hint:'Сравни состав словарей и отдельно проверь, что при преобразовании не потерялись дубли.',
 limit:'Сверка не доказывает правильность самого реестра. Для него нужен независимый источник.'
 }
]
function liveLab(i=0){
 remember('live',i)
 const s=simData(),p=liveProblems[i]
 if(i===1&&!s.live[0]?.done)return liveLab()
 const d=s.live[i]??={code:p.start,attempts:[],note:''}
 show(2,`<button onclick="simList()">← Все инциденты</button><article><small>PYTHON · ${i+1} / 2 · ПОПЫТОК ${d.attempts.length}</small><h2>${p.title}</h2><p>${p.brief}</p>
 <label for="editor">Твоё решение · ⌘ / Ctrl + Enter</label>
 <textarea id="editor" spellcheck="false" autocorrect="off" autocapitalize="off"></textarea>
 <label><input id="agentHelp" type="checkbox" style="width:auto"> Использовал помощь</label>
 <p><button class="primary" id="run">Запустить скрытые проверки</button></p>
 <div id="verdict" aria-live="polite"></div><div id="reflection"></div>
 ${d.attempts.length?'<details><summary>Первая попытка · '+(d.attempts[0].help?'с помощью':'без помощи')+'</summary><pre>'+esc(d.attempts[0].code)+'</pre></details>':''}
 ${d.done?'<p>✓ Этап пройден · '+(d.used?'с помощью':'без помощи')+'</p><pre>'+esc(d.answer)+'</pre><p>'+p.limit+'</p><button class="primary" onclick="'+(i?'simList()':'liveLab(1)')+'">'+(i?'Все лабораторные':'Второй этап →')+'</button>':''}</article>`)
 const ed=$('editor'),run=$('run')
 ed.value=d.code
 $('agentHelp').checked=!!d.help
 $('agentHelp').disabled=!!d.hinted
 $('agentHelp').onchange=e=>{d.help=e.target.checked;save()}
 ed.oninput=()=>{
  stopCode?.();run.disabled=false;d.code=ed.value;d.passed=false;d.report='';save();render()
 }
 ed.onkeydown=e=>{
  if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();run.click()}
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();ed.setRangeText('    ',ed.selectionStart,ed.selectionEnd,'end');ed.oninput()}
 }
 function render(){
  $('verdict').innerHTML=d.report?'<pre>'+esc(d.report)+'</pre>':''
  $('reflection').innerHTML=''
  if(d.passed&&!d.done){
   $('reflection').innerHTML='<form class="stack" id="finish"><label for="scope">Какой дефект тест ловит и что остаётся недоказанным?</label><textarea id="scope" required maxlength="900"></textarea><button class="primary">Сохранить вывод и сверить</button></form>'
   $('scope').value=d.note
   $('scope').oninput=e=>{d.note=e.target.value;save()}
   $('finish').onsubmit=e=>{
    e.preventDefault()
    if(!d.note.trim())return
    d.done=true;d.answer=d.note;d.used=d.help||d.attempts.at(-1).help;save();liveLab(i)
   }
  }else if(d.attempts.length&&!d.done){
   $('reflection').innerHTML=d.hinted?'<p>'+p.hint+'</p>':'<button id="hint">Подсказка · отметить помощь</button>'
   if($('hint'))$('hint').onclick=()=>{d.help=d.hinted=true;save();liveLab(i)}
  }
 }
 run.onclick=()=>{
  if(!ed.value.trim())return
  run.disabled=true
  $('reflection').innerHTML=''
  $('verdict').textContent='Идёт проверка…'
  const attempt={code:ed.value,help:!!d.help}
  if(d.attempts.length>1)delete d.attempts.at(-1).code
  d.attempts.push(attempt);d.passed=false;d.report='';save()
  evaluateCode({cases:p.cases},attempt.code+'\n'+p.harness,r=>{
   attempt.pass=d.passed=!!r.ok
   d.report=r.results?[(r.ok?'✓ Все проверки пройдены':'Есть ошибки'),...r.results.map((x,j)=>(x.pass?'✓ ':'✗ ')+p.feedback[j]+(x.pass?'':' · '+x.actual))].join('\n'):String(r.log||'Ошибка запуска')
   save();liveLab(i)
  })
 }
 render()
}
