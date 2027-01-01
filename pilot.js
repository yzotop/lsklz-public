// Append only. Existing draft keys are exercise indices.
exercises.push({
 title:'Python · отчёт на заданный час',
 body:'Велопрокат хранит строки (id, час публикации, час одобрения, выручка, поездки). В момент h оба часа должны быть известны и не позже h. Выбери самое позднее одобрение. Верни кортеж (id, выручка, поездки, средняя цена). При ничьей за первое место, отсутствии версии или нуле поездок верни None.',
 code:'def report(rows, h):\n    return None',
 cases:[
 ['report([(1,8,9,180,3),(2,9,11,300,5)],10)','(1,180,3,60)'],
 ['report([(2,9,11,300,5),(1,8,9,180,3)],11)','(2,300,5,60)'],
 ['report([(4,8,9,15,2),(5,12,10,40,1),(6,9,None,50,2)],10)','(4,15,2,7.5)'],
 ['report([(1,8,8,60,1),(2,7,8,90,2)],9)','None'],
 ['report([(1,8,8,60,1),(2,9,9,0,0)],10)','None'],
 ['report([(1,None,8,30,1)],10)','None'],
 ['report([],10)','None']
 ],
 hint:'Сначала исключи недоступные строки. Затем найди максимальный час и посчитай кандидатов на него.',
 lesson:'На границе часа одобрение уже действует. Средняя цена может совпасть у двух разных редакций.',
 explain:'Какая проверка поймает ошибку, если всегда возвращать первую версию с правильной ценой?',
 solution:`def report(rows, h):
    ready = [r for r in rows if r[1] is not None and r[2] is not None
             and r[1] <= h and r[2] <= h]
    if not ready:
        return None
    latest = max([r[2] for r in ready])
    best = [r for r in ready if r[2] == latest]
    if len(best) != 1 or not best[0][4]:
        return None
    key, pub, approval, sales, trips = best[0]
    return (key, sales, trips, sales / trips)`
})
const rideData=`CREATE TABLE rides(id INTEGER, published INTEGER, approved INTEGER, sales INTEGER, trips INTEGER);
INSERT INTO rides VALUES (1,8,9,180,3),(2,9,11,300,5),(3,12,10,500,2),(4,9,NULL,200,1);`
exercises.push({
 title:'SQL · цена поездки на 10 утра',
 body:'В rides выбери последнюю по одобрению редакцию проката, опубликованную и одобренную к 10 часам включительно. Верни id, sales, trips и дробное sales / trips. При совпадении последних одобрений, отсутствии редакции или нуле поездок верни ноль строк.',
 tables:rideData,expected:[[1,180,3,60]],
 alt:rideData+'\nINSERT INTO rides VALUES (5,10,10,125,2);',altResult:[[5,125,2,62.5]],
 extra:[['Два одобрения', '(5,10,10,125,2),(6,9,10,12,1)'],['Нет поездок','(7,10,10,0,0)']],
 code:'SELECT * FROM rides;',
 hint:'Выдели доступные строки в WITH. Проверь число строк с максимальным approved до деления.',
 lesson:'NULL не проходит сравнение с часом. Множитель 1.0 сохраняет дробную часть при делении целых.',
 explain:'Почему фильтр trips > 0 до выбора редакции может вернуть устаревшие данные?',
 solution:`WITH ready AS (
  SELECT * FROM rides WHERE published <= 10 AND approved <= 10
), latest AS (
  SELECT * FROM ready WHERE approved = (SELECT MAX(approved) FROM ready)
)
SELECT id, sales, trips, sales * 1.0 / trips FROM latest
WHERE trips > 0 AND (SELECT COUNT(*) FROM latest) = 1;`
})
const pilotSteps=[
 ['Цена правильная. А источник?', 'Велопрокат считает среднюю цену как выручку за неделю, делённую на число поездок. A опубликована в 8 и одобрена в 9 (180 ₽, 3 поездки). B опубликована в 9 и одобрена в 11 (300 ₽, 5 поездок). Берём последнюю одобренную из опубликованных на час запроса. Что записать в 10 и в 11?', ['Оба раза B, цена 60 ₽','Сначала A, затем B, оба раза 60 ₽','Оба раза A, цена не менялась'],1,'В 10 доступна A (180 / 3). В 11 уже действует B (300 / 5). Проверка одной цены пропустит подмену источника.'],
 34,35,
 ['Доступ изменился','Помощник нашёл B. До выдачи доступ отозван. Клиенту нужна строго текущая версия. Что делать при отзыве и при сбое проверки прав?', ['Выдать A с предупреждением','В обоих случаях выдать сохранённый ответ','Отказать при отзыве, при сбое сообщить о временной недоступности'],2,'Проверь права ещё раз перед выдачей. В обоих случаях исключи содержимое и метаданные из ответа и кеша выдачи.'],
 ['Передача смены','Следующая смена должна воспроизвести оба расчёта без истории чата. Что оставить?', ['Две записи с часом, ссылкой на снимок, одобрением, суммой, числом поездок и формулой','Ссылку на последнюю таблицу и цену','Один расчёт, заменив A на B'],0,'Ссылка на изменяемую таблицу со временем потеряет контекст. Снимки храни в разрешённом хранилище с проверкой доступа.'],
 ['Проверяющий экономит время?','Вручную отчёт занимает 25 минут работы человека. Теперь агент работает 8 минут самостоятельно, затем человек проверяет 14 минут и исправляет 5. Цель — ускорить выдачу и освободить человека. Что показал этот запуск?', ['Обе цели достигнуты','Человек сэкономил 6 минут, клиент ждал на 2 минуты дольше','Сэкономили 17 минут ожидания'],1,'Человек занят 19 минут, выдача занимает 27. Перед расширением сравни ошибки и время на нескольких сопоставимых партиях, включая стоимость исправлений.'],
 ['Защита решения','За 45 секунд объясни по-английски, почему правильной цены недостаточно и что ты проверишь перед расширением пилота. Запиши свою версию.',null,null,'Самопроверка. Названы ли обе версии, граница времени и оба результата пилота? Например, “Both reports show 60 per ride, but only A was approved at ten. Review saved six minutes of staff time and delayed delivery by two. I would compare error rates and turnaround across more batches.”']
]
function pilotCard(){
 return '<button class="topic wide" onclick="pilot()"><small>ПРАКТИКУМ · 7 ШАГОВ</small><b>Можно ли доверять отчёту? →</b><span>Велопрокат · от проверки цены до решения о пилоте</span></button>'
}
function pilot(i){
 const p=drafts.pilot??={}
 if(i===undefined){
  show(2,'<h2>Можно ли доверять отчёту?</h2><p>Ты проверяешь отчёт сервиса проката. Начни с выбора версии. Шаги 2 и 3 удобнее пройти на компьютере. Остальные доступны отдельно.</p><div class="stack">'+pilotSteps.map((s,k)=>{
   const code=typeof s==='number'
   const status=code?(drafts[s]?.done?'✓':''):k===6?(p.finished?'✓':p.note?'Черновик':''):p[k]===s[3]?'✓':p[k]!=null?'Повторить':''
   return '<button class="topic" onclick="pilot('+k+')">'+(k+1)+'. '+(code?exercises[s].title:s[0])+' '+status+'</button>'
  }).join('')+'</div>')
  return
 }
 remember('route',0);p.step=i;saveDrafts()
 const s=pilotSteps[i]
 if(typeof s==='number')return editCode(s)
 const [title,body,options,key,why]=s
 show(2,`<button onclick="pilot()">← Все шаги</button><article><small>ПРОКАТ · ${i+1} / 7</small><h2>${title}</h2><p>${body}</p><div class="stack" id="choices">${options?options.map((v,k)=>'<button>'+v+'</button>').join(''):'<textarea aria-label="Ответ на английском" id="speech"></textarea><button>Сверить ответ</button>'}</div><div id="result" aria-live="polite"></div></article>`)
 if(!options){
  $('speech').value=p.note||''
  $('speech').oninput=e=>{p.note=e.target.value;saveDrafts()}
 }
 $('choices').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
  if(!options&&!p.note?.trim())return $('speech').focus()
  if(options)p[i]=k;else p.finished=true
  saveDrafts()
  $('result').innerHTML='<p class="explain">'+(options?(k===key?'Верно. ':'Ошибка. '):'')+why+'</p><button class="primary" onclick="pilot('+(options?i+1:'')+')">'+(options?'Дальше →':'Все шаги')+'</button>'
 })
}
