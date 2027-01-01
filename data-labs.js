// Append-only positions 41–46 in the local draft store.
const dataLabs=[
 {
 title:'SQL и API',
 prompt:'За 8 апреля SQL вернул A = 12, B = 9, C = 4. Справочник прислал сроки обновления C = 0 и A = 15 за 8 апреля, B = 5 за 7 апреля. Какие три строки покажешь за 8 апреля в порядке SQL?',
 review:'A · 12 · 15 минут, B · 9 · срок неизвестен, C · 4 · 0 минут. Вчерашний срок не подходит. Ноль и пропуск означают разное.',
 body:'Напиши merge(sql, api, day). SQL уже отфильтрован и содержит пары (ключ, значение). В API тройки (ключ, день, срок). Верни список троек (ключ, значение, срок) в порядке SQL. При пропуске ставь None, при нескольких совпадениях — строку conflict. Если api равен None из-за тайм-аута, сохрани все строки со сроком timeout.',
 code:'def merge(sql, api, day):\n    return []',
 cases:[
 ["merge([('A',12),('B',9),('C',4)], [('A',8,15),('B',7,5),('C',8,0)],8)","[('A',12,15),('B',9,None),('C',4,0)]"],
 ["merge([('A',12),('B',9),('C',4)], [('C',8,0),('A',8,15),('B',7,5)],8)","[('A',12,15),('B',9,None),('C',4,0)]"],
 ["merge([('B',1),('A',3)], [('A',7,8),('B',7,4)],7)","[('B',1,4),('A',3,8)]"],
 ["merge([('X',1)], [],2)","[('X',1,None)]"],
 ["merge([('X',1)], [('X',2,1),('X',2,4)],2)","[('X',1,'conflict')]"],
 ["merge([('D',0),('E',7)], None,9)","[('D',0,'timeout'),('E',7,'timeout')]"]],
 hint:'Собери сроки в списки по ключу только за нужный день.',
 lesson:'SQL задаёт состав ответа. Справочник добавляет сведения к каждой строке. Тайм-аут здесь моделируется входным значением.',
 explain:'Как изменится решение, если без второго источника выпуск запрещён? Как двумя заглушками доказать, что оба чтения стартовали до завершения первого?',
 solution:`def merge(sql, api, day):
    by_key = {}
    for key, date, age in api or []:
        if date == day:
            by_key.setdefault(key, []).append(age)
    out = []
    for key, value in sql:
        hits = by_key.get(key, [])
        age = hits[0] if len(hits) == 1 else ('conflict' if hits else None)
        out.append((key, value, 'timeout' if api is None else age))
    return out`
 },{
 title:'Журнал двух команд',
 prompt:'За закрытую заявку команда платит 3, за открытую на конец дня — 1. Потолок в сутки 5, в месяц 8, последнее списание можно уменьшить. Команда A закрыла по две заявки 29 и 30 апреля, B оставила одну открытой 30 апреля. Других заявок нет. Сколько спишут по каждой команде за каждый день?',
 review:'29 апреля A платит 5. На 30 апреля у A остаётся 3, а B платит 1 независимо от A. В мае месячный лимит начинается заново.',
 body:'ledger(days) получает полные дни UTC по порядку. День — пара (YYYY-MM-DD, события). Событие — (уникальный ID, команда, заявка, знак + или -). Игнорируй повторы ID, повторные открытия активной заявки и закрытия без открытия. На границе суток закрой остаток за 1. Верни список словарей расходов по дням, включая нулевой расход участвовавшей команды. Повтор ID сам по себе не считается участием.',
 code:'def ledger(days):\n    return []',
 cases:[
 ["ledger([('2026-04-29',[(1,'A','x','+'),(2,'B','x','+'),(3,'A','x','-'),(3,'A','x','-'),(4,'A','y','+'),(5,'A','y','-')]),('2026-04-30',[(6,'B','x','-'),(7,'A','a','+'),(8,'A','a','-'),(9,'A','b','+'),(10,'A','b','-')]),('2026-05-01',[(11,'A','c','+'),(12,'A','c','-')])])","[{'A':5,'B':1},{'B':0,'A':3},{'A':3}]"],
 ["ledger([('2026-01-01',[(1,'A','x','+'),(2,'A','x','-'),(1,'A','x','+')]),('2026-01-02',[(1,'A','x','+')])])","[{'A':3},{}]"],
 ["ledger([('2026-02-01',[(1,'B','x','+'),(2,'B','x','+')])])","[{'B':1}]"]],
 hint:'Держи отдельно множество ID, активные пары команды и заявки, а также расход по месяцу и команде.',
 lesson:'Для дневного итога можно ограничить сумму после подсчёта событий. Для построчного аудита пришлось бы распределить остаток по порядку операций.',
 explain:'Почему конец одного файла событий не завершает день?',
 solution:`def ledger(days):
    seen, used, out = set(), {}, []
    for date, events in days:
        active, costs = set(), {}
        for uid, team, job, op in events:
            if uid in seen:
                continue
            seen.add(uid)
            costs.setdefault(team, 0)
            key = (team, job)
            if op == '+':
                active.add(key)
            elif key in active:
                active.remove(key)
                costs[team] += 3
        for team, job in active:
            costs[team] += 1
        for team in costs:
            key = (date[:7], team)
            spent = used.get(key, 0)
            costs[team] = min(costs[team], 5, 8-spent)
            used[key] = spent + costs[team]
        out.append(costs)
    return out`
 },{
 title:'Первое нарушение',
 prompt:'Версию нужно одобрить до публикации. Журнал по порядку — создание v1, одобрение v1, создание v2, публикация v2, одобрение v2, публикация v2. Какой шаг первым нарушил правило?',
 review:'Шаг 4. Одобрение v1 не действует на v2. Позднее одобрение не исправляет ранее совершённое действие.',
 body:'first_error(events) получает тройки (ID, версия, действие). new создаёт очередную уникальную версию и отменяет прошлое одобрение. approve и publish допустимы только для текущей версии. Для publish нужно её одобрение. Идентичный повтор ID пропускай, изменение события под тем же ID запрещено. Верни номер первой ошибки с 1 или 0 при отсутствии ошибок.',
 code:'def first_error(events):\n    return 0',
 cases:[
 ["first_error([(1,1,'new'),(2,1,'approve'),(3,2,'new'),(4,2,'publish'),(5,2,'approve'),(6,2,'publish')])",4],
 ["first_error([(1,1,'new'),(2,1,'approve'),(2,1,'approve'),(3,1,'publish')])",0],
 ["first_error([(1,1,'new'),(1,1,'approve')])",2],
 ["first_error([(1,2,'new'),(2,1,'approve')])",2],
 ["first_error([(1,2,'new'),(2,2,'new')])",2]],
 hint:'Сохраняй исходный номер шага даже при пропуске дубля.',
 lesson:'Проверяй переходы в порядке журнала. Последний статус не содержит всей истории.',
 explain:'Может ли этот тест установить, что из журнала не удалили строку?',
 solution:`def first_error(events):
    seen, versions = {}, set()
    current, approved = None, False
    for n, (uid, v, op) in enumerate(events, 1):
        if uid in seen:
            if seen[uid] != (v, op):
                return n
            continue
        seen[uid] = (v, op)
        if op == 'new' and v not in versions:
            current, approved = v, False
            versions.add(v)
        elif v != current:
            return n
        elif op == 'approve':
            approved = True
        elif op != 'publish' or not approved:
            return n
    return 0`
 },{
 title:'Реестр метрик',
 prompt:'Реестр считает дефис и подчёркивание равными, игнорирует регистр и внешние пробелы. Первое определение сохраняется. Последовательно пришли « AOV-RU » со смыслом «чек», «aov_ru» со смыслом «чек» и «AOV_ru» со смыслом «выручка». Какие статусы вернёшь?',
 review:'Новая запись, повтор, конфликт. При конфликте сохрани первое определение и исходное написание.',
 body:'register(rows) принимает пары (ID, определение). Допустимы непустое имя из латинских букв ASCII, ровно один разделитель - или _ и суффикс ru или kz. Внешние пробелы допустимы. Верни пару (список статусов new, repeat, conflict или invalid, словарь по каноническому ID в нижнем регистре с _). Значение словаря — первая исходная пара.',
 code:'def register(rows):\n    return ([], {})',
 cases:[
 ["register([(' AOV-RU ','x'),('aov_ru','x'),('AOV_ru','y')])","(['new','repeat','conflict'],{'aov_ru':(' AOV-RU ','x')})"],
 ["register([('x--ru','a'),('а_ru','b'),('x_en','c'),('9_kz','d'),('_ru','e')])","(['invalid']*5,{})"],
 ["register([('D-KZ','z'),('d_kz','z')])","(['new','repeat'],{'d_kz':('D-KZ','z')})"]],
 hint:'Проверь символы до приведения регистра. Сравнивай определения только для корректного ключа.',
 lesson:'У визуально похожих букв могут быть разные коды. Явный алфавит задаёт проверяемое правило.',
 explain:'Проверь повторную обработку уже нормализованного ключа.',
 solution:`def register(rows):
    db, status = {}, []
    for raw, meaning in rows:
        token = raw.strip(' ')
        key = token.lower().replace('-', '_')
        name = key[:-3]
        if (not name or key[-3:] not in ('_ru', '_kz')
            or any(ord(c) > 127 for c in token)
            or not all('a' <= c <= 'z' for c in name)):
            status.append('invalid')
        elif key in db:
            status.append('repeat' if db[key][1] == meaning else 'conflict')
        else:
            db[key] = (raw, meaning)
            status.append('new')
    return (status, db)`
 },{
 title:'Две очереди',
 prompt:'В момент 0 пришли 10 коротких задач по минуте и 10 долгих по 11 минут. У четырёх исполнителей общий холодный старт 2 минуты. Сравни закрепление 1 + 3 и 2 + 2. При каком распределении все короткие завершатся к минуте 10?',
 review:'При 1 + 3 короткие завершатся на минуте 12. При 2 + 2 — на минуте 7. Последние долгие при фиксированном разделении закончатся на минутах 46 и 57 соответственно.',
 body:'plan(k, cold, move) выделяет k из четырёх исполнителей на короткие задачи (k равно 1 или 2). После запуска длиной cold все работают параллельно. При move=True освободившиеся переходят к долгим. Верни кортеж из времени последнего старта короткой, последнего старта долгой, конца коротких, конца долгих и общего простоя в исполнитель-минутах без подготовки.',
 code:'def plan(k, cold, move):\n    return None',
 cases:[['plan(1,0,False)','(9,33,10,44,56)'],['plan(2,0,False)','(4,44,5,55,100)'],['plan(1,0,True)','(9,22,10,33,12)'],['plan(2,2,True)','(6,24,7,35,12)'],['plan(1,2,False)','(11,35,12,46,56)'],['plan(1,2,True)','(11,24,12,35,12)'],['plan(2,2,False)','(6,46,7,57,100)'],['plan(2,0,True)','(4,22,5,33,12)']],
 hint:'Для долгих задач храни время освобождения каждого доступного исполнителя.',
 lesson:'Полезная работа равна 120 исполнитель-минутам. Вычти её из доступного времени после прогрева.',
 explain:'Как повлияет ненулевое время переключения?',
 solution:`def plan(k, cold, move):
    short = cold + 10 // k
    free = [cold] * (4-k)
    if move:
        free += [short] * k
    for _ in range(10):
        free[free.index(min(free))] += 11
    end = max(free)
    return (short-1, end-11, short, end, 4*(end-cold)-120)`
 },{
 title:'Конкурентный план',
 prompt:'У A нет мест, у B, C и D по одному. Каждая заявка занимает по месту у обеих сторон либо отклоняется целиком. Заявки приняты в порядке AB, BC, CD. Кто победит при строгом порядке и при запуске AB и CD раньше BC?',
 review:'По порядку выигрывает BC. При переносе BC выигрывает CD. Число победителей совпало, но приоритет нарушен.',
 body:'Напиши batches(order). В каждом раунде просматривай оставшиеся заявки по порядку. Запускай одновременно только те, чьи буквы не встречались ни в одной более ранней заявке этого раунда, включая отложенные. Остальные перенеси в следующий раунд с сохранением порядка. Верни список списков пар. Сравни с последовательным исполнением на шести перестановках.',
 code:'def batches(order):\n    return []',
 cases:[
 ["batches(['AB','BC','CD'])","[['AB'],['BC'],['CD']]"],
 ["batches(['AB','CD','BC'])","[['AB','CD'],['BC']]"],
 ["batches(['BC','AB','CD'])","[['BC'],['AB','CD']]"],
 ["batches(['BC','CD','AB'])","[['BC'],['CD','AB']]"],
 ["batches(['CD','AB','BC'])","[['CD','AB'],['BC']]"],
 ["batches(['CD','BC','AB'])","[['CD'],['BC'],['AB']]"],
 ["batches(['XY','YZ','AB','ZT'])","[['XY','AB'],['YZ'],['ZT']]"]],
 hint:'После каждой заявки добавляй обе буквы в множество текущего раунда.',
 lesson:'Порядок конфликтующих заявок сохраняется даже через цепочку отложенных зависимостей.',
 explain:'Проверки сравнивают состав раундов. Они не запускают настоящие потоки и не доказывают отсутствие гонок.',
 solution:`def batches(order):
    result = []
    while order:
        used, ready, later = set(), [], []
        for pair in order:
            if any(c in used for c in pair):
                later.append(pair)
            else:
                ready.append(pair)
            used.update(pair)
        result.append(ready)
        order = later
    return result`
 }
]
const dataStart=exercises.length
exercises.push(...dataLabs)
function dataCard(){
 const n=dataLabs.filter((_,k)=>drafts[dataStart+k]?.done).length
 return '<button class="topic wide" onclick="dataList()"><small>ПРАКТИКУМ · КОД '+n+' / 6</small><b>Данные, API и конкурентность →</b><span>Сначала прогноз, затем Python</span></button>'
}
function dataList(){
 show(2,'<h2>Данные, API и конкурентность</h2><p>На телефоне запиши прогноз и сравни с разбором. В редакторе проверь код. История остаётся в этом браузере. На другом устройстве можно сразу перейти к коду после отметки о предыдущем ответе.</p><div class="stack">'+dataLabs.map((t,k)=>{
  const d=drafts[dataStart+k]
  return (k===4?'<h3>Второй круг</h3><button onclick="simulate(1)">Сначала разберись с задержкой →</button>':'')+`<button class="topic" onclick="forecast(${k})"><small>0${k+1} · ${d?.done?'✓ КОД ПРОШЁЛ':d?.tried?'ЕСТЬ ПОПЫТКА':d?.locked?'К РЕДАКТОРУ':'НАЧАТЬ'}</small><b>${t.title}</b></button>`
 }).join('')+'</div>')
}
function forecast(k){
 remember('data',k)
 const i=dataStart+k,d=drafts[i]??={},t=dataLabs[k]
 const next=k===5?'dataList()':'forecast('+(k+1)+')'
 show(2,`<button class="plain" onclick="dataList()">← Все шесть занятий</button><article><small>0${k+1} / 06 · ${t.title}</small><h2>${t.prompt}</h2>`+
 (d.locked?`<small>${d.elsewhere?'ОТВЕТ НА ДРУГОМ УСТРОЙСТВЕ':d.aided?'С ПОМОЩЬЮ':'САМОСТОЯТЕЛЬНО'}</small><pre>${esc(d.prediction||'')}</pre><p class="explain">${t.review}</p>
 <div class="stack"><button class="primary" onclick="editCode(${i})">Написать код →</button><button onclick="${next}">${k===5?'К списку':'Следующий прогноз →'}</button><button onclick="deliver(2)">Deliver · SQL и HTTP</button></div>`:
 `<form id="forecastForm" class="stack"><label for="prediction">Твой первый ответ</label><textarea id="prediction" maxlength="1600"></textarea><label><input id="aided" type="checkbox" style="width:auto"> С помощью</label><button class="primary">Зафиксировать и сверить</button></form>
 <button class="plain" id="elsewhere">Уже отвечал на другом устройстве</button>` )+'</article>')
 if(d.locked)return
 $('prediction').value=d.prediction||''
 $('aided').checked=!!d.aided
 $('forecastForm').oninput=()=>{d.prediction=$('prediction').value;d.aided=$('aided').checked;saveDrafts()}
 $('forecastForm').onsubmit=e=>{
  e.preventDefault()
  if(!d.prediction?.trim())return $('prediction').focus()
  d.locked=true;saveDrafts();forecast(k)
 }
 $('elsewhere').onclick=()=>{
  if(confirm('Открыть редактор без зачёта прогноза в этом браузере?')){
   d.elsewhere=d.locked=true;saveDrafts();editCode(i)
  }
 }
}
function dataNext(i){
 const k=i-dataStart
 return '<button class="wide" onclick="forecast('+k+')">Мой прогноз и разбор</button>'+
 (k<5?'<button class="wide" onclick="forecast('+(k+1)+')">Следующее занятие →</button>':'')+
 '<button class="wide" onclick="dataList()">Все шесть занятий</button>'
}
