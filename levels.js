// Fields: title, prerequisite, implementation, brief, fixture, command, change.
const exams=[
 ['Реестр чеков','openCase(15)','editCode(51)',
 'Собери CLI на Python и SQLite. Вход — локальные события [позиция, ID, точка, сумма] и независимый реестр [ID, точка, сумма]. После обрыва продолжай с сохранённой позиции. Повтор того же события безопасен. Сверяй ID, кратность, владельца и сумму. Покажи расхождения и разрешай публикацию AOV только после сверки завершённой партии. Защити границу транзакции.',
 {events:[[1,101,'A',50],[2,102,'A',80],[3,103,'B',50]],complete:true,ref:[[101,'A',50],[102,'A',80],[103,'B',50]]},
 'python3 app.py receipts input.json --db local.db','Новый источник может прислать событие 3 до 2. Измени проверку позиции и объясни поведение после перезапуска.'],
 ['Поиск определений','openCase(0)','editCode(47)',
 'Создай локальный API версий определений с датой, цитатой и отказом при отсутствии основания. Собери размеченные запросы и сравни поиск по словам с локальным семантическим индексом по Recall@3. Для запросов без релевантных документов отдельно оцени отказ. Обоснуй порог.',
 {docs:[['A',1,5,'Стоимость поездки'],['B',5,9,'Средняя цена аренды']],queries:[['Сколько стоит прокат?',6,['B']],['Доступность',6,[]]]},
 'python3 app.py search input.json','Добавь пересекающуюся редакцию. Покажи, как не выдать недоказанную цитату.'],
 ['SQL и HTTP','forecast(0)','editCode(41)',
 'Создай витрину значений из SQLite и локального HTTP-справочника. Покажи свежесть и полноту на дату. Различай отсутствие ключа и тайм-аут. Перестановка и повтор не меняют результат. Представь EXPLAIN QUERY PLAN и защити индекс.',
 {day:8,sql:[['A',12],['B',9]],api:[['B',8,0],['A',7,12]]},
 'python3 app.py dashboard input.json','Один ключ имеет два разных срока на ту же дату. Покажи поведение API.'],
 ['Право на публикацию','openCase(5)','editCode(43)',
 'По истории JSON верни решение, список применимых правил и первую причину отказа. Требуй создания, одобрения действующей редакции и проверки данных до выпуска. Проверь повторы и перестановку независимых событий. Добавь правило без изменения остальных.',
 {events:[[1,1,'new'],[2,1,'approve'],[3,1,'check'],[4,1,'publish']]},
 'python3 app.py release input.json','Для отчётов с персональными полями введи обязательное второе согласование.'],
 ['Очередь уведомлений','openCase(10)','editCode(49)',
 'Создай очередь с локальным получателем, ограничением числа исполнителей и штатной остановкой. Покажи пик параллелизма, задержку и сверку множеств принятых, отклонённых, завершённых и ожидающих ID. Проверь медленного получателя, отмену и перезапуск.',
 {workers:2,capacity:3,jobs:[['A',20],['B',300],['C',50],['D',10]]},
 'python3 app.py notify input.json','Теперь у задачи два обязательных получателя. Один вернул ответ после тайм-аута.'],
 ['Планирование пакетов','openCase(12)','editCode(50)',
 'Сделай локальные API и клиент. Подбери целые пакеты с повторениями для покрытия спроса. Минимизируй сначала объём, потом число пакетов. Верни явную невозможность при лимите запусков. Сверь малые входы полным перебором и объясни сложность.',
 {sizes:[4,6,10],demand:8,max_runs:2},
 'python3 app.py plan input.json','Доступен только один пакет каждого размера. Измени контрольный пример.'],
 ['Расписание UTC','algorithm(0)','auditGroup(3,10)',
 'Сделай CLI расчёта следующих запусков в полуоткрытом окне UTC. Опиши грамматику, шаг и смысл сочетания дня месяца и дня недели. Проверь независимые группы, переход месяца, неверный шаг и пустое окно. Сверь результаты независимым перебором по минутам.',
 {minutes:'2-10/4,11-14',hours:[0,23],from:'2026-04-30T23:00Z',to:'2026-05-01T01:00Z'},
 'python3 app.py schedule input.json','Поменяй смысл сочетания ограничений дней с И на ИЛИ. Приведи различающий тест.']
]
function levelPath(){
 ui(1,'<h1>Проверка данных</h1><p>Три независимых уровня. Время предварительное. Ревью можно проходить отдельно.</p>'+
 tile('openCase(15)','Understand · 10–20 мин','Кейс 16 · '+(drafts.case15?.done?'✓ завершён':'прогноз и инвариант'))+
 tile('startImplementation()','Implement · 30–90 мин','Сверка чеков · '+(drafts[51]?.independent?'✓ самостоятельно':'функция и свои тесты'))+
 tile('deliver(0)','Deliver · 4–8 ч','Проект · '+examStatus(0))+
 '<h2>Review AI Code</h2>'+tile('reviewMode()','Выбрать уровень','Фрагмент, изменение или полный diff')+
 tile('examList()','Семь итоговых проектов','Все направления')+
 '<h2>По тому же навыку</h2>'+tile('editCode(3)',exercises[3].title,drafts[3]?.done?'✓ SQL':'SQL')+
 tile('simulate(3)','Пропавший заказ',simData().history.some(r=>r.id===3)?'✓ Инцидент':'Инцидент')+
 tile('challenge(10)',skills[10][0],'Самостоятельная оценка '+grade(10)+'/4'))
}
function reviewMode(){
 ui(1,'<h1>Review AI Code</h1>'+tile('inspectDiff(0)','Understand','Прогноз и вердикт по фрагменту')+
 auditGroups.map(([t],i)=>tile('auditGroup('+i+')','Implement · '+t,'Различающий тест и правка')).join('')+
 tile('inspectDiff(1)','Deliver','Изменение реестра чеков целиком')+tile('examList()','Итоговые проекты','Сдача и защита')+
 '<h2>Журнал решений</h2>'+reviewLog())
}
function reviewLog(){
 const log=drafts.reviewLog||[]
 return '<p>Пропущено дефектов · '+log.filter(a=>a.miss).length+' · Ложных отклонений · '+log.filter(a=>a.falseAlarm).length+'</p>'+
 log.slice().reverse().map(a=>'<details><summary>'+a.title+' · '+(a.miss?'Пропуск':a.falseAlarm?'Ложное отклонение':'Верно')+'</summary><pre>'+esc([a.first,a.reason,a.test,a.english].filter(Boolean).join('\n'))+'</pre></details>').join('')
}
function logVerdict(title,d,bad){
 const verdict=d.verdict
 ;(drafts.reviewLog??=[]).push({title,first:d.first,reason:d.reason,test:d.test||d.tests,english:d.english,
  miss:bad&&verdict==='accept',falseAlarm:!bad&&verdict==='reject'})
 saveDrafts()
}
function inspectDiff(mode){
 remember('diff',mode)
 const key='diff'+mode,d=drafts[key]??={round:0,seed:Math.floor(Math.random()*2)}
 const bad=(d.seed+d.round)%2===1
 const title=mode?'Deliver · ревью проекта':'Understand · ревью фрагмента'
 const n=10+d.round
 const snippet=mode?`--- a/report.py
+++ b/report.py
@@
-def publish(rows, ref):
-    return len(rows) == len(ref)
+def publish(rows, ref):
+    unique = len({r[0] for r in ref}) == len(ref)
+    return unique and ${bad?'sorted(r[2] for r in rows) == sorted(r[2] for r in ref)':'sorted(rows) == sorted(ref)'}
--- a/test_report.py
+++ b/test_report.py
@@
+def test_control():
+    ref = [(1,"A",${n}), (2,"B",${n})]
+    assert publish(ref[::-1], ref)`:
 `def count(rows):
    return len({r[${bad?1:0}] for r in rows})

rows = [(1, ${n}), (2, ${n}), (1, ${n})]`
 const prompt=mode?'Сравниваем партии троек (целый ID, точка, сумма). Требуем уникальные ID и точное совпадение строк в любом порядке. Определи риск для данных.':'Нужно посчитать уникальные ID в парах (ID, время). Предскажи результат.'
 ui(1,`<article><h2>${title}</h2><p>${prompt}</p><pre>${esc(snippet)}</pre>`+
 (d.done?`<p>${d.correct?'Вердикт верный.':bad?'Дефект пропущен.':'Ложное отклонение.'} ${mode?'Перестановка владельцев при равных суммах проверяет, сохранена ли принадлежность.':'Разные ID с одинаковым временем должны учитываться отдельно.'}</p><button id="again">Новый вход →</button><button onclick="reviewMode()">Журнал</button>`:
 `<form id="diffForm" class="stack">${field('first','Прогноз и инвариант')}
 ${mode?field('test','Независимый тест и контроль'):''}
 <select id="verdict" aria-label="Решение" required><option value="">Решение</option><option value="accept">Принять</option><option value="reject">Запросить правку</option></select>
 ${field('reason','Основание и риск для данных')}${mode?field('english','Краткая защита на английском'):''}
 <button type="button" id="more">Запросить дополнительную проверку</button><p id="probe"></p><button class="primary">Зафиксировать вердикт</button></form>`)+'</article>')
 if(d.done){$('again').onclick=()=>{drafts[key]={round:d.round+1,seed:d.seed};saveDrafts();inspectDiff(mode)};return}
 bindNotes(d,['first','test','verdict','reason','english'])
 $('more').onclick=()=>{
  if(!d.first?.trim()||!d.reason?.trim()||!d.verdict){$('probe').textContent='Сначала запиши прогноз, решение и причину.';return}
  if(!d.initial)d.initial={first:d.first,reason:d.reason,verdict:d.verdict}
  saveDrafts()
  $('probe').textContent=mode?'После обмена точками у 1 и 2 получено '+(bad?'True':'False'):'В примере получено '+(bad?1:2)
 }
 $('diffForm').onsubmit=e=>{
  e.preventDefault()
  if([...e.target.querySelectorAll('textarea')].some(el=>!el.value.trim()))return
  logVerdict(title,{...d,...d.initial},bad)
  d.correct=(d.verdict==='reject')===bad
  d.done=true;saveDrafts();inspectDiff(mode)
 }
}
function examStatus(i){
 const d=drafts['exam'+i]
 return d?.pass?'✓ по рубрике':d?.submitted?'защита':d?.started?'в работе':'задание'
}
function examList(){
 ui(1,'<h1>Deliver</h1><p>Семь самостоятельных проектов. Ориентир 4–8 часов ещё не проверен.</p>'+exams.map(([name],i)=>tile('deliver('+i+')',name,'0'+(i+1)+' · '+examStatus(i))).join(''))
}
function deliver(i){
 remember('exam',i)
 const [title,under,impl,brief,data,cmd,change]=exams[i],d=drafts['exam'+i]??={}
 const rubric=['Корректность','Поведение при сбое','Независимые тесты','Воспроизводимость','Защита']
 ui(1,`<button onclick="examList()">← Все проекты</button><article><small>DELIVER · ${examStatus(i)}</small><h2>${title}</h2><p>${brief}</p><pre>${esc(JSON.stringify(data,null,2))}</pre><button id="fixture">Скачать input.json</button><pre>${cmd}</pre>
 <p>Подготовь репозиторий с README на английском, одной командой запуска, тестами, журналом решений и описанием вклада агента. Передай проверяющему отдельно. Здесь хранится только локальная запись о сдаче.</p>
 ${!d.submitted?`<form id="submission" class="stack">${field('repo','Ссылка или локальный путь и коммит')}${field('evidence','Результат запуска, тесты, решения и вклад агента')}<button class="primary">Зафиксировать сдачу</button></form>`:
 `<pre>${esc(d.repo+'\n'+d.evidence)}</pre><h3>Изменение требования</h3><p>${change}</p><p>Без агента измени один тест или фрагмент кода и защити решение на английском за 2–3 минуты.</p>
 <form id="rubric" class="stack">${field('changeNote','Что изменил и как проверил')}${field('speech','Защита на английском')}
 <label>Фактические минуты <input type="number" id="minutesSpent" min="1" required></label>
 <p>Внеси оценки проверяющего. Проходной балл 8/10 при ненулевой защите и подтверждённой целостности.</p>
 ${rubric.map((name,j)=>'<label>'+name+'<select id="mark'+j+'" required><option value="">Балл</option><option>0</option><option>1</option><option>2</option></select></label>').join('')}
 <label><input id="integrity" type="checkbox"> Проверяющий подтвердил обязательные проверки целостности</label><button>Записать оценку</button></form>
 ${d.score!=null?'<p>'+d.score+'/10 · '+(d.pass?'зачёт':'вернись к реализации')+'</p><button id="resubmit">Новая сдача</button>':''}`}
 </article><div class="stack"><button onclick="${under}">Understand</button><button onclick="${impl}">К реализации</button><button onclick="reviewMode()">Review AI Code</button></div>`)
 $('fixture').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='input.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 bindNotes(d,['repo','evidence','speech','changeNote','minutesSpent',...rubric.map((_,j)=>'mark'+j)])
 if(!d.submitted){
  $('submission').oninput=()=>{d.started=true;saveDrafts()}
  $('submission').onsubmit=e=>{e.preventDefault();if(!d.repo?.trim()||!d.evidence?.trim())return;d.submitted=true;saveDrafts();deliver(i)}
 }else{
  $('integrity').checked=!!d.integrity
  $('integrity').onchange=e=>{d.integrity=e.target.checked;saveDrafts()}
  $('rubric').onsubmit=e=>{
   e.preventDefault()
   if(!d.speech?.trim()||!d.changeNote?.trim())return
   d.score=rubric.reduce((sum,_,j)=>sum+Number(d['mark'+j]),0)
   d.pass=d.score>=8&&Number(d.mark4)>0&&d.integrity===true
   saveDrafts();deliver(i)
  }
  if($('resubmit'))$('resubmit').onclick=()=>{
   const {past=[],...entry}=d
   drafts['exam'+i]={past:[...past,entry]}
   saveDrafts();deliver(i)
  }
 }
}

function startImplementation(){
 const d=drafts[51]??={}
 d.implementing=true
 saveDrafts()
 if(!drafts.case15?.locked)return openCase(15)
 editCode(51)
}
