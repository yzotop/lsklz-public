// Stable indices 36–40 follow the two pilot exercises.
exercises.push({
 title:'Python · цитата на дату',
 body:'В rows лежат (редакция, первый день действия, первый день после действия, цитата). None вместо конца означает бессрочно. Верни пару (редакция, цитата) только для одной действующей записи, если её редакция есть в allowed. Иначе верни None. Сначала установи единственность версии, потом проверь доступ.',
 code:'def cite(rows, day, allowed):\n    return None',
 cases:[
 ["cite([('A',1,5,'20 min'),('B',5,None,'10 min')],4,['A'])","('A','20 min')"],
 ["cite([('A',1,5,'20 min'),('B',5,None,'10 min')],5,['A','B'])","('B','10 min')"],
 ["cite([('A',1,5,'20 min'),('B',5,None,'10 min')],5,['A'])",'None'],
 ["cite([('A',1,6,'20 min'),('B',5,None,'10 min')],5,['A'])",'None'],
 ["cite([('B',5,None,'10 min')],4,['B'])",'None'],
 ["cite([],2,[])",'None']],
 hint:'Начало входит в интервал. Конец уже принадлежит следующей редакции.',
 lesson:'Для RAG поиск по сходству даёт кандидатов. Чтобы подтвердить ответ, проверь срок действия, доступ и точный текст.',
 explain:'Что произойдёт при отзыве доступа между поиском и выдачей?',
 solution:`def cite(rows, day, allowed):
    active = [r for r in rows if r[1] <= day and (r[2] is None or day < r[2])]
    if len(active) != 1 or active[0][0] not in allowed:
        return None
    return (active[0][0], active[0][3])`
},{
 title:'Python · ответ потерян',
 body:'Симулятор приёма задач. known хранит ключ → тело уже принятого запроса. Для известного ключа верни replay при том же теле или conflict при другом. Для нового ключа верни full при нуле свободных мест, иначе accept. Словарь менять не нужно.',
 code:"def submit(known, key, body, free):\n    return 'accept'",
 cases:[["submit({'k':'x'},'k','x',0)","'replay'"],["submit({'k':'x'},'k','y',0)","'conflict'"],["submit({'k':'x'},'n','x',0)","'full'"],["submit({'k':'x'},'n','x',1)","'accept'"],["submit({'k':''},'k','',2)","'replay'"]],
 hint:'Когда вообще нужно занимать новое место?',
 lesson:'Потерянный HTTP-ответ не отменяет приём. В сервисе резервирование места и запись ключа должны выдерживать конкуренцию.',
 explain:'Почему два одновременных запроса могут пройти отдельные проверки?',
 solution:`def submit(known, key, body, free):
    if key in known:
        return 'replay' if known[key] == body else 'conflict'
    return 'accept' if free else 'full'`
},{
 title:'Python · повторная доставка',
 body:'Дан начальный баланс и события (id, изменение, сбой). Сбой откатывает и изменение, и отметку id. Повтор успешно применённого id игнорируй. Верни (итоговый баланс, число зафиксированных id). Это модель одной транзакции на событие.',
 code:'def apply_events(start, events):\n    return (start, 0)',
 cases:[["apply_events(10, [('a',3,True)])",'(10,0)'],["apply_events(10, [('a',3,True),('a',3,False),('a',3,False)])",'(13,1)'],["apply_events(0, [('a',4,False),('b',4,False),('a',4,True)])",'(8,2)'],["apply_events(2, [('x',-1,False),('y',0,False)])",'(1,2)'],['apply_events(7,[])','(7,0)']],
 hint:'Добавляй id в множество только в ветке успешной фиксации.',
 lesson:'Если сохранить только id, повтор не восстановит баланс. Если сохранить только баланс, повтор удвоит изменение.',
 explain:'В реальной базе проверь откат с обрывом соединения и уникальность id при двух обработчиках.',
 solution:`def apply_events(start, events):
    seen = set()
    for key, delta, failed in events:
        if failed or key in seen:
            continue
        seen.add(key)
        start += delta
    return (start, len(seen))`
},{
 title:'Python · сломай проверку',
 body:'Напиши тест suite(check). Функция check(version, missing) должна разрешать только версию 2 с пустым списком пропусков. Твой тест возвращает True для правильной реализации и False для каждой поломки. Тренажёр подставляет разные функции.',
 code:'def suite(check):\n    return check(2, [])',
 cases:[['suite(lambda v,m: v == 2 and not m)','True'],['suite(lambda v,m: not m)','False'],['suite(lambda v,m: v == 2)','False'],['suite(lambda v,m: False)','False'],['suite(lambda v,m: v == 2 and len(m) < 2)','False'],['suite(lambda v,m: v >= 2 and not m)','False']],
 hint:'Зафиксируй нормальный случай. Затем меняй по одному условию, включая версии по обе стороны от 2.',
 lesson:'Мутационное тестирование проверяет, замечают ли тесты намеренно внесённые ошибки. Выжившая мутация указывает, какой сценарий стоит проверить.',
 explain:'Какая поломка останется незамеченной, если проверять пропуски только парами?',
 solution:`def suite(check):
    return (check(2, []) and not check(1, []) and not check(3, [])
            and not check(2, ['price']))`
},{
 title:'Python · отчёт для смены',
 body:'Собери build(rows, events, day, allowed). rows содержит (версия, начало включительно, конец исключая или None, тариф за минуту). Нужна ровно одна активная версия и доступ к ней. events содержит (id поездки, минуты, сбой) за этот день. Учитывай только первую успешную доставку каждого id. Верни (версия, выручка, число поездок, средний чек). При неоднозначности, отсутствии версии, доступа или поездок верни None.',
 code:'def build(rows, events, day, allowed):\n    return None',
 cases:[
 ["build([('A',1,5,3),('B',5,None,5)], [('x',2,False),('x',2,False),('y',3,False)],5,['B'])","('B',25,2,12.5)"],
 ["build([('A',1,5,3),('B',5,None,5)], [('x',2,True),('x',2,False)],4,['A'])","('A',6,1,6)"],
 ["build([('A',1,None,3)], [('x',0,False)],4,['A'])","('A',0,1,0)"],
 ["build([('A',1,None,3)], [('x',2,False)],4,[])",'None'],
 ["build([('A',1,None,3),('B',3,None,5)], [('x',2,False)],4,['A'])",'None'],
 ["build([('A',1,4,3)], [('x',2,False)],4,['A'])",'None'],
 ["build([('A',1,None,3)], [('x',2,True)],4,['A'])",'None']],
 hint:'Сначала выбери тариф, затем собери успешные поездки по id. Нулевая длительность допустима.',
 lesson:'Сохраняй версию вместе с суммой и числом поездок. Эти поля позволят другой смене повторить расчёт.',
 explain:'Добавь собственный тест на две разные поездки одинаковой длительности.',
 solution:`def build(rows, events, day, allowed):
    active = [r for r in rows if r[1] <= day and (r[2] is None or day < r[2])]
    if len(active) != 1 or active[0][0] not in allowed:
        return None
    version, start, end, rate = active[0]
    rides = {}
    for key, minutes, failed in events:
        if not failed and key not in rides:
            rides[key] = minutes
    if not rides:
        return None
    total = sum(rides.values()) * rate
    return (version, total, len(rides), total / len(rides))`
})
const tracks=[
 ['rag','Поиск с доказательствами','RAG связывает ответ модели с найденными документами. Проверь, на какой фрагмент можно сослаться.',
 ['В день 4 клиент спрашивает о бесплатном ожидании. A §2 действует в дни 1–4 и говорит «20 минут». B §3 действует с дня 5 и говорит «10 минут». Поиск поставил B выше. Что отправишь?',['10 минут по B §3','20 минут по A §2','Среднее двух правил'],1,'Рейтинг поиска показывает сходство с вопросом. Доказательством служит точная цитата из действующей редакции.'],
 36,
 ['Теперь день 5. B доступна, но поиск вернул из неё только раздел о парковке. Что делать с вопросом об ожидании?',['Процитировать парковку','Взять A без ссылки','Уточнить поиск в B и при отсутствии доказательства отказаться от ответа'],2,'Проверь, подтверждает ли сам фрагмент утверждение. Правильной версии недостаточно.']],
 ['queue','Надёжная очередь','Повтор запроса и повтор доставки события происходят в разных местах. Проверь обе границы.',
 ['Сервис принял задачу, связь оборвалась до ответа. Очередь заполнена. Как узнать результат той же попытки?',['Повторить с прежним ключом и телом','Создать новый ключ','Изменить параметры под прежним ключом'],0,'Сохрани связь ключа и задачи. Новый ключ нужен для намеренно новой операции.'],
 37,38,
 ['Два обработчика одновременно получили одну поездку. Что защитит баланс в общей базе?',['Проверка локального множества','Уникальный id события и изменение баланса в одной транзакции только при успешной вставке','Подтверждение доставки до записи'],1,'Второй обработчик не должен повторять эффект при конфликте. Подтверждай доставку после фиксации.']],
 ['review','Проверка проверяющего','Отдели ошибки проверяемого кода от пробелов в тестах.',
 ['Сервис отвергает все пять неверных входов. После удаления двух проверок тесты по-прежнему зелёные. Что установлено?',['Сервис уже принимает два плохих входа','Релиз безопасен','Тесты не различили исходный и изменённый код'],2,'Сначала найди вход, на котором поведение действительно различается. Затем добавь проверку результата.'],
 39,
 ['На новой выборке из 20 запрещённых ответов проверяющий пропустил 2. Из 80 допустимых отклонил 4. Каковы доли ложных допусков и ложных отказов в своих группах?',['10% и 5%','2% и 4%','5% и 10%'],0,'Делим 2 на 20 и 4 на 80. Общая точность 94% скрывает разницу рисков.']],
 ['project','Отчёт для следующей смены','Собери небольшой воспроизводимый проект на Python. Все входы вымышлены. Для выгрузки понадобится пройти проверки и оставить записку.',
 ['В журнале два одинаковых события с id X и ещё одно с id Y. Все успешны, у всех длительность 2 минуты. Тариф 5 ₽ за минуту. Что попадёт в отчёт?',['30 ₽ за три поездки','20 ₽ за две поездки','10 ₽ за одну поездку'],1,'Сверяй id. Две поездки одинаковой длительности могут быть разными.'],
 40,'export']
]
function trackCard(){
 return '<button class="topic wide" onclick="trackList()"><small>ПРАКТИКУМЫ 02–05</small><b>От поиска до мини-проекта →</b><span>RAG · очередь · тесты · отчёт</span></button>'
}
function trackList(){
 show(2,'<h2>Инженерные практикумы</h2>'+pilotCard()+tracks.map(([id,title,about],i)=>
  `<button class="topic wide" onclick="track(${i})"><small>0${i+2}</small><b>${title} →</b><span>${about}</span></button>`).join(''))
}
function track(i,k){
 const [id,title,about,...steps]=tracks[i]
 const data=drafts[id]??={}
 const back='<button class="plain" onclick="trackList()">← Все практикумы</button>'
 if(k===undefined){
  show(2,back+'<article><h2>'+title+'</h2><p>'+about+'</p><div class="stack">'+steps.map((s,j)=>{
   const label=typeof s==='number'?exercises[s].title:s==='export'?'Передать проект':j?'Проверить вывод':'Разобрать ситуацию'
   const done=typeof s==='number'?drafts[s]?.done:s==='export'?data.exported:data[j]===s[2]
   return `<button class="topic" onclick="track(${i},${j})">${j+1}. ${label} ${done?'✓':''}</button>`
  }).join('')+'</div></article>')
  return
 }
 remember('route',i+1);data.step=k;saveDrafts()
 const s=steps[k]
 if(typeof s==='number')return editCode(s)
 if(s==='export')return handover(data)
 const [q,opts,key,reason]=s
 const next=k+1<steps.length?'track('+i+','+(k+1)+')':'track('+(i+1)+')'
 show(2,`<button onclick="track(${i})">← ${title}</button><article><small>ШАГ ${k+1} / ${steps.length}</small><p>${q}</p><div class="stack" id="answers">${opts.map(v=>'<button>'+v+'</button>').join('')}</div><div aria-live="polite" id="why"></div></article>`)
 $('answers').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
  data[k]=j
  saveDrafts()
  $('why').innerHTML='<p class="explain">'+(j===key?'Верно. ':'Ошибка. ')+reason+'</p><button class="primary" onclick="'+next+'">Дальше →</button>'
 })
}
function trackNext(n){
 const i=tracks.findIndex(t=>t.includes(n))
 return '<button class="wide" onclick="track('+i+','+(tracks[i].indexOf(n)-2)+')">Следующий шаг →</button>'
}
function handover(data){
 const task=exercises[40], code=drafts[40]?.code
 show(2,`<button onclick="track(3)">← Мини-проект</button><article><h2>Передача смены</h2>
 <p>Другой участник сможет сохранить файл и выполнить python3 report.py. Внутри будут твоя функция, тесты и записка. Используй только учебные данные.</p>
 <p>Для той же партии вручную нужно 32 минуты. Агент работает 7 минут сам, затем человек проверяет 18 минут и исправляет 4. В записке сравни занятость человека и время выдачи.</p>
 <label for="memo">Укажи правило выбора тарифа, защиту от повторов, оценку времени и решение о пилоте.</label>
 <textarea id="memo"></textarea><button id="download" class="primary">Проверить и скачать report.py</button><p id="status" aria-live="polite"></p>
 <button onclick="editCode(40)">К реализации →</button></article>`)
 $('memo').value=data.note||''
 $('memo').oninput=e=>{data.note=e.target.value;data.exported=false;saveDrafts()}
 $('download').onclick=()=>{
  const status=$('status')
  if(!code)return status.textContent='Сначала напиши функцию build.'
  if(!data.note?.trim())return status.textContent='Добавь записку для следующей смены.'
  $('download').disabled=true
  status.textContent='Проверяю текущую версию…'
  evaluateCode(task,code,r=>{
   $('download').disabled=false
   if(!r.ok)return status.textContent='Вернись к реализации и исправь ошибки в проверках.'
   if(!data.note?.trim())return status.textContent='Добавь записку.'
   const source=['# Python 3 · Отчёт смены','# '+task.body,code,'',...task.cases.map(([call,v],j)=>'assert '+call+' == '+v+', "Case '+(j+1)+'"'), 'print('+task.cases[0][0]+')','',...data.note.split(/[\r\n]/).map(line=>'# '+line),''].join('\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([source],{type:'text/plain;charset=utf-8'}))
   a.download='report.py'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   data.exported=true
   drafts[40].done=true
   saveDrafts()
   status.textContent='Семь проверок пройдены. При запуске ожидается B, 25, 2, 12.5. Записку оцени самостоятельно. Человек занят 22 минуты, выдача занимает 29.'
  })
 }
}
