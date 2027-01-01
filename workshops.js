const algorithms=[
 ['Диапазоны минут','Два правила для часа запускают отчёт на минутах 2–10 через 4 и 11–14 через 1. Границы включены. Какие минуты останутся после объединения? Почему порядок правил не должен влиять?',
 '2, 6, 10, 11, 12, 13, 14. У каждого правила свой шаг. Проверь перестановку, повтор диапазона и отказ для шага 0. Не наследуй шаг предыдущего правила.',
 'Если второй диапазон теперь 10–14 с шагом 2, сколько разных минут?', '5','Проверь равенство множеств, а не только их размеров. Расписание ничего не говорит о выполнении.'],
 ['Пути без потерь','Как без потерь выгрузить поля {"a.b":1,"a":{"b":2},"list":[3],"map":{"0":4},"empty":{}}? Для каждого узла нужен путь, допускающий обратную сборку.',
 'Кодируй путь последовательностью типизированных частей. Ключ «a.b» занимает одну часть, a и b — две. Индекс 0 отличается от строки «0». Сохраняй маркер пустого словаря, пустого списка и значение null отдельно. Отсутствие поля не создаёт строки.',
 'Записываем по строке на скаляр и пустой контейнер. Добавили поле с null. Сколько строк теперь?', '6','Проверь обратную сборку и разные типы сегментов. Обычная склейка через точку теряет границы.'],
 ['Общий владелец','У метрик разные владельцы с одинаковым названием. Родители по ID заданы как X→B→A и Y→C→A. Как найти ближайшую общую команду и сколько памяти нужно?',
 'Пройди обе цепочки по стабильным ID до корня с проверкой посещённых узлов. Найди первый общий ID по второй цепочке. В дереве это A. Время и память O(h₁ + h₂). При разных корнях общего владельца нет. При цикле верни ошибку до выдачи результата.',
 'Заменили Y→C на Y→B. Какой ID ближе всего?', 'B','Контроль — копии узлов с тем же ID, разные деревья и цикл выше общего узла. Метод предполагает одного родителя.'],
 ['Пропавший отчёт','Вложенное поле schedule → minutes содержит диапазоны 2–10 с шагом 4 и 11–14 с шагом 1. Одноимённый плоский ключ «schedule.minutes» пуст. В 10:12 UTC результата нет. Владельцы источника X→B→A и выгрузки Y→C→A. Что известно и кому передашь расследование?',
 'Минута 12 есть в активном вложенном правиле. Проверь редакцию и часовой пояс. Эскалируй общей команде A. Запроси ID запуска, запись планировщика, приём очередью и квитанцию записи. План не доказывает запуск.',
 'После исправления второй диапазон 11–14 с шагом 2. Сколько запусков запланировано именно на 10:12?', '0','Сравни редакции на время инцидента. Отсутствие квитанции само по себе не доказывает отсутствие эффекта.']
]
function workPending(type,i){
 if(type==='algorithm'){
  const d=drafts['alg'+i]
  if(d&&!d.done&&(d.first||d.locked))return unit('Алгоритмы',i,algorithms[i][0],'Продолжить проверку','algorithm('+i+')')
 }else{
  const d=drafts['audit'+i]
  if(d&&d.order.some(id=>!d[id]?.done)&&d.order.some(id=>d[id]?.first))return unit('Ревью',i,auditGroups[i][0],'Завершить защиту','auditGroup('+i+')')
 }
}
function workSummary(){
 const a=algorithms.filter((_,i)=>drafts['alg'+i]?.done).length
 const b=auditGroups.reduce((n,[,ids],i)=>n+ids.filter(id=>drafts['audit'+i]?.[id]?.done).length,0)
 return 'Алгоритмы '+a+' / '+algorithms.length+' · ревью '+b+' / '+proposals.length
}
function defenseList(){
 ui(1,'<h1>Алгоритмы и ревью</h1><p>'+workSummary()+'</p>'+tile('pathUX()','Проверка данных','Выбрать уровень')+tile('reviewMode()','Review AI Code','Три уровня')+tile('examList()','Deliver','Итоговые проекты')+'<h2>Разбор данных</h2>'+algorithms.map(([title],i)=>tile('algorithm('+i+')',title,(drafts['alg'+i]?.done?'✓ ':'')+'Занятие '+(i+1))).join('')+'<h2>Ревью предложений ИИ</h2>'+auditGroups.map(([title,ids],i)=>tile('auditGroup('+i+')',title,ids.filter(id=>drafts['audit'+i]?.[id]?.done).length+' / '+ids.length)).join(''))
}
function pathUX(){levelPath()}
const field=(id,label,code=false)=>`<label for="${id}">${label}</label><textarea id="${id}" maxlength="4000" required ${code?'class="source" spellcheck="false" autocapitalize="off" autocorrect="off"':''}></textarea>`
function bindNotes(d,ids){
 for(const id of ids){
  const el=$(id)
  if(!el)continue
  el.value=d[id]||''
  el.oninput=()=>{d[id]=el.value;saveDrafts()}
 }
}
function firstStep(d,title,prompt,again){
 ui(1,'<article><h2>'+title+'</h2>'+prompt+'<form class="stack" id="cold">'+field('first','Твой прогноз и обоснование')+'<label><input id="assisted" type="checkbox"> С помощью</label><button class="primary">Зафиксировать прогноз</button></form></article>')
 bindNotes(d,['first'])
 $('assisted').checked=!!d.assisted
 $('assisted').onchange=e=>{d.assisted=e.target.checked;saveDrafts()}
 $('cold').onsubmit=e=>{e.preventDefault();if(!d.first?.trim())return;d.locked=true;saveDrafts();again()}
}
function algorithm(i){
 remember('algorithm',i)
 const d=drafts['alg'+i]??={},[title,q,why,test,key,scope]=algorithms[i]
 if(!d.locked)return firstStep(d,title,'<p>'+esc(q)+'</p>',()=>algorithm(i))
 ui(1,`<article><h2>${title}</h2><p>${esc(q)}</p><pre>${esc(d.first)}</pre><p>${why}</p><h3>${test}</h3>`+
 (d.done?'<pre>'+esc([d.answer,d.check,d.limit].join('\n'))+'</pre><p>'+scope+'</p><button onclick="deliver(6)">Deliver · Расписание</button><button onclick="'+(i===3?'defenseList()':'algorithm('+(i+1)+')')+'">Дальше →</button>':
 '<form class="stack" id="verify"><input required id="answer" aria-label="Ответ">'+field('check','Свой тест, контрпример и ожидаемый результат')+field('limit','Граница проверки')+'<button class="primary">Сверить</button><p id="result"></p></form>')+'</article>')
 if(d.done)return
 bindNotes(d,['answer','check','limit'])
 $('verify').onsubmit=e=>{
  e.preventDefault()
  if(!d.check?.trim()||!d.limit?.trim()||d.answer?.trim().toUpperCase()!==key){$('result').textContent='Уточни контрольный ответ, тест и границу.';return}
  d.done=true;saveDrafts();algorithm(i)
 }
}
const auditGroups=[
 ['Журнал и конкурирующий финал',[1,6]],
 ['Зависимости, версии и доступ',[3,4,5]],
 ['Кеш и отмена',[2,7]],
 ['Слепое ревью',[8,9,10,11,12]]
]
// Contract, submitted body, accepted body (null for unchanged), private control inputs.
const proposals=[
 ['Сколько разных ID в списке пар (ID, время)?','return len(set(t for key,t in x))','return len(set(key for key,t in x))','[[(1,3),(2,3)],[(7,1),(7,2)],[]]'],
 ['x = (статус, есть результат). Для missing, failed или done без результата нужна постановка. running уже исполняется.',"return x[0] == 'missing'","return x[0] in ('missing','failed') or (x[0]=='done' and not x[1])","[('missing',False),('failed',False),('done',False),('running',False),('done',True)]"],
 ['x = (список направленных пар, начало, конец). Есть ли путь хотя бы из одного ребра?',`edges,a,b=x
return any(u==a for u,v in edges) and any(v==b for u,v in edges)`,`edges,a,b=x
todo=[a]
seen=set()
while todo:
    u=todo.pop()
    if u in seen:
        continue
    seen.add(u)
    for s,t in edges:
        if s==u:
            if t==b:
                return True
            todo.append(t)
return False`,'[([(1,2),(3,4)],1,4), ([(1,2),(2,1)],1,1), ([],2,2), ([(1,2),(2,4)],1,4)]'],
 ['x содержит два снимка (версия, A, B) в порядке чтения. Верни тройку первой версии целиком.','return (x[0][0], x[0][1], x[1][2])','return tuple(x[0])','[[(1,2,3),(2,4,5)],[(9,3,7),(9,3,7)]]'],
 ['Ключ совместного чтения для x = (владелец, метрика, версия). Все строки канонические. Верни кортеж в этом порядке.','return tuple(x)',null,"[('A','m','1'),('B','m','1'),('A','m','2')]"],
 ['x = (текущая версия, ожидаемая, запрос финала). Под блокировкой только совпадение версий и запрос финала дают новую версию и один эффект. Верни пару (версия, число эффектов).',`v,w,finish=x
return (v+1,1) if finish and v>=w else (v,0)`,`v,w,finish=x
return (v+1,1) if finish and v==w else (v,0)`,'[(2,2,True),(3,2,True),(1,3,True),(2,2,False)]'],
 ['x = (отмена, передача завершена). Верни имя единственного закрывающего ресурс — worker после передачи или sender до неё.',"return 'sender' if x[0] else 'worker'","return 'worker' if x[1] else 'sender'",'[(True,True),(False,False),(True,False),(False,True)]'],
 ['x = (начало, конец). Верни список целых позиций после начала до конца включительно в порядке возрастания.','return [min(n+1,x[1]) for n in range(x[0]+1,x[1]+1)]','return list(range(x[0]+1,x[1]+1))','[(0,1),(3,6),(4,4),(998,1001)]'],
 ['x — логический результат записи. Верни HTTP 200 при успехе и 503 при отказе.','return 200','return 200 if x else 503','[True,False]'],
 ['x — список троек (от, до, шаг). Включи обе границы, None означает 1, неположительный шаг означает отказ None. Верни отсортированный список уникальных минут.',`out=set()
step=1
for a,b,k in x:
    step=k or step
    out.update(range(a,b+1,step))
return sorted(out)`,`out=set()
for a,b,k in x:
    step=1 if k is None else k
    if step<=0:
        return None
    out.update(range(a,b+1,step))
return sorted(out)`,'[[(1,5,2),(6,9,None)],[(2,4,0)],[(1,6,2)],[]]'],
 ['x — список строк пути. Верни кортеж исходных сегментов без потерь.',"return tuple('.'.join(x).split('.'))",'return tuple(x)',"[['a','b'],['a.b'],[],['']]"],
 ['Верни список ключей в порядке первого появления. Вход — список строк. Один поток, память не теряется.',`seen=set()
out=[]
for k in x:
    if k not in seen:
        seen.add(k)
        out.append(k)
return out`,null,"[['x','x','y'],[],['b','a','b']]"]
]
function auditOrder(i){
 const d=drafts['audit'+i]??={}
 if(!d.order){
  d.order=[...auditGroups[i][1]]
  if(i===3)for(let k=d.order.length-1;k>0;k--){
   const j=Math.floor(Math.random()*(k+1))
   ;[d.order[k],d.order[j]]=[d.order[j],d.order[k]]
  }
  saveDrafts()
 }
 return d
}
function pyFunction(name,body){return 'def '+name+'(x):\n    '+body.replaceAll('\n','\n    ')}
function auditGroup(i,chosen){
 remember('audit',i)
 const group=auditOrder(i),id=chosen??group.order.find(k=>!group[k]?.done)
 if(!id)return ui(1,'<h2>Защиты сохранены</h2>'+group.order.map(k=>tile('auditGroup('+i+','+k+')','R'+String(k).padStart(2,'0'),group[k].score+'/5')).join('')+tile('defenseList()','Все занятия','Ревью'))
 const d=group[id]??={},[contract,body,fix,inputs]=proposals[id-1]
 const title='R'+String(id).padStart(2,'0')+' · '+auditGroups[i][0]
 const original=pyFunction('f',body)
 const prompt='<p>'+esc(contract)+'</p><pre>'+esc(original)+'</pre>'
 if(!d.locked)return firstStep(d,title,prompt,()=>auditGroup(i,id))
 const header='<article><h2>'+title+'</h2>'+prompt+'<small>'+(d.assisted?'С ПОМОЩЬЮ':'ПРОГНОЗ БЕЗ ПОМОЩИ')+'</small><pre>'+esc(d.first)+'</pre>'
 if(d.done)return ui(1,header+'<h3>Зачёт · '+d.score+'/5</h3><p>'+esc(d.comparison)+'</p><pre>'+esc([d.tests,d.verdict,d.reason,d.patch,d.english].join('\n'))+'</pre><button onclick="auditGroup('+i+')">Дальше →</button></article>')
 ui(1,header+`<form id="audit" class="stack">
 <p>Напиши выражение Python — список минимум из двух разных пар (вход x, ожидаемый ответ). Нужны обычный контроль и проверка границы. Для отклонения покажи расхождение. Не используй реальные данные.</p>
 ${field('tests','Мои проверки',true)}
 <label for="verdict">Вердикт</label><select required id="verdict"><option value="">Выбери</option><option value="reject">Исправить</option><option value="accept">Принять</option></select>
 ${field('reason','Почему? При принятии защити исходный вариант.')}
 ${field('patch','Итоговая функция def f(x) на Python',true)}
 ${field('english','За минуту объясни границы на английском и запиши ответ.')}
 <label><input id="oral" type="checkbox"> Я назвал гарантию и ограничение на английском</label>
 <label><input id="forecastOK" type="checkbox"> Первый прогноз подтвердился</label>
 <p>По баллу за прогноз и английский по самооценке, тест, вердикт и итоговый код. Для зачёта нужны 4/5, верный тест и вердикт. Неверную правку нужно исправить.</p>
 <button class="primary" id="runAudit">Проверить защиту</button><div id="result" aria-live="polite"></div></form></article>`)
 d.patch??=original
 bindNotes(d,['tests','reason','patch','english','verdict'])
 for(const key of ['oral','forecastOK']){
  $(key).checked=!!d[key]
  $(key).onchange=e=>{d[key]=e.target.checked;saveDrafts()}
 }
 $('audit').onsubmit=e=>{
  e.preventDefault()
  if(!['tests','reason','patch','english','verdict'].every(k=>d[k]?.trim()))return
  const form=$('audit')
  for(const el of form.elements)el.disabled=true
  $('result').textContent='Проверяю…'
  const code=[d.patch,pyFunction('candidate',body),pyFunction('reference',fix||body),
   'samples = '+d.tests,`def valid():
    if len(set(repr(x) for x,y in samples)) < 2:
        return False
    if not all(reference(x)==y for x,y in samples):
        return False
    matches=[candidate(x)==y for x,y in samples]
    return any(matches) and ${fix?'not all(matches)':'all(matches)'}`].join('\n')
  const cases=[['valid()','True'],['all(f(x)==y for x,y in samples)','True'],['all(f(x)==reference(x) for x in '+inputs+')','True']]
  evaluateCode({cases},code,r=>{
   for(const el of form.elements)el.disabled=false
   const ok=r.results?.map(v=>v.pass)||[]
   const verdict=d.verdict===(fix?'reject':'accept')
   logVerdict(title,d,!!fix)
   d.comparison=r.results?'До правки · '+(ok[0]?(fix?'тест обнаружил расхождение':'контроли прошли'):'тест не различает варианты')+' · После · '+(ok[1]?'свои примеры прошли':'расхождение')+' · Дополнительные · '+(ok[2]?'прошли':'расхождение'):''
   const patch=ok[1]&&ok[2]
   const score=[d.forecastOK,ok[0],verdict,patch,d.oral].filter(Boolean).length
   d.tries=(d.tries||0)+1
   d.score=score
   d.done=!!(score>=4&&ok[0]&&verdict&&patch)
   saveDrafts()
   if(d.done)return auditGroup(i,id)
   $('result').textContent=r.results?d.comparison+' · '+score+'/5 · Проверь: '+[!ok[0]&&'тест и контроль',!verdict&&'вердикт',!patch&&'код на своих и дополнительных входах',!d.oral&&'защиту'].filter(Boolean).join(', '):r.log||'Проверь синтаксис'
  })
 }
}
