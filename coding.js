const drafts = (() => {
 try { return JSON.parse(localStorage.getItem('coding-v1')) || {} } catch { return {} }
})()
function saveDrafts(){
 try { localStorage.setItem('coding-v1',JSON.stringify(drafts)) }
 catch { $('notice').textContent='Черновик доступен только до перезагрузки.' }
}
function codeList(){pickCatalog(1)}
// The opaque frame gives each disposable worker a separate origin and network policy.
let stopCode
async function evaluateCode(task,code,finish){
 const frame=document.createElement('iframe')
 frame.hidden=true
 frame.sandbox='allow-scripts'
 let timer
 function stop(){
  clearTimeout(timer)
  window.removeEventListener('message',receive)
  frame.remove()
  stopCode=null
 }
 function receive(e){
  if(e.source!==frame.contentWindow)return
  stop()
  finish(e.data)
 }
 stopCode=stop
 try {
  const files=task.tables?['sql-asm.js','sql.js']:['skulpt.min.js','skulpt-stdlib.js','py.js']
  const source=window.inlineEngines?files.map(f=>window.inlineEngines[f]).join("\n"):(await Promise.all(files.map(async file=>{
   const path='./engines/'+file
   const cached=await window.caches?.match(path).catch(()=>null)
   const r=cached||await fetch(path)
   if(!r.ok)throw Error(file)
   return r.text()
  }))).join('\n')
  if(stopCode!==stop)return
  window.addEventListener('message',receive)
  frame.onload=()=>frame.contentWindow.postMessage({source,input:{...task,code}},'*')
  frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'">
  <script>
  onmessage=({data})=>{
   const url=URL.createObjectURL(new Blob([data.source],{type:'text/javascript'}))
   const worker=new Worker(url)
   worker.onmessage=e=>parent.postMessage(e.data,'*')
   worker.onerror=()=>parent.postMessage({log:'Ошибка запуска интерпретатора'},'*')
   worker.postMessage(data.input)
  }
  </script>`
  document.body.append(frame)
  timer=setTimeout(()=>{stop();finish({log:'Время вышло. Проверь циклы и объём данных.'})},8000)
 }catch{
  if(stopCode===stop){stop();finish({log:'Не удалось загрузить интерпретатор. Открой сайт с интернетом и повтори.'})}
 }
}
function editCode(i){
 if(i>=caseCodeStart&&!drafts['case'+caseCode[i-caseCodeStart].at]?.locked)return openCase(caseCode[i-caseCodeStart].at)
 if(i>=dataStart&&i<caseCodeStart&&!drafts[i]?.locked)return forecast(i-dataStart)
 remember('code',i)
 const t=exercises[i],d=drafts[i]??={}
 drafts.last=i
 saveDrafts()
 const next=i>=34?-1:i<17?i+17:exercises.findIndex((x,k)=>k>i-17&&k<17&&!!x.tables===!!t.tables)
 const details=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>'
 const pre=s=>'<pre>'+esc(s)+'</pre>'
 show(2,`<button class="plain" onclick="codeList()">← Все задания</button>
 <article><small>${i>=36?'ПРАКТИКУМ':i>=34?'ПРОКАТ':i<17?'ОСНОВА':'ЗАКРЕПЛЕНИЕ'}</small><h2>${esc(t.title)}</h2><p>${esc(t.body)}</p>
 ${details('Входные данные',t.tables?pre(t.tables)+'Вторая проверка'+pre(t.alt.slice(t.tables.length)||t.alt):pre(t.cases.map(c=>c[0]).join('\n')))}
 <label for="editor">${t.tables?'SQLite':'Python 3 · Skulpt'} · ⌘ / Ctrl + Enter</label>
 <textarea id="editor" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off"></textarea>
 ${i===51?'<details '+(d.implementing?'open':'')+' id="independent"><summary>Implement · самостоятельная проверка</summary><p>Напиши функцию без генерации решения и два своих теста. Введи список Python из пар ((реестр, партия), ожидаемый bool). Нужны положительный и отрицательный примеры. Используй разные входы.</p><textarea id="ownTests" spellcheck="false" aria-label="Свои тесты"></textarea><label><input id="alone" type="checkbox"> Код и тесты написаны самостоятельно</label></details>':''}
 <div class="row"><button id="run" class="primary">Запустить и проверить</button><button id="restore">Вернуть шаблон</button></div>
 <div id="output" aria-live="polite"></div><div id="help"></div></article>
 ${i>=caseCodeStart?caseCodeBack(i):i>=dataStart?dataNext(i):i>=36?trackNext(i):i>=34?'<button class="wide" onclick="pilot('+(i-32)+')">Следующий шаг →</button>':''}
 <button class="wide" onclick="${next<0?'codeList()':'editCode('+next+')'}">${next<0?'Все задания':esc(exercises[next].title)+' →'}</button>`)
 const editor=$('editor'),run=$('run'),out=$('output')
 editor.value=d.code??t.code
 if(i===51){
  $('ownTests').value=d.ownTests||''
  $('alone').checked=!!d.alone
  $('independent').ontoggle=()=>{d.implementing=$('independent').open;saveDrafts()}
  $('ownTests').oninput=e=>{d.ownTests=e.target.value;editor.oninput()}
  $('alone').onchange=e=>{d.alone=e.target.checked;editor.oninput()}
 }
 function help(){
  $('help').innerHTML=details('Подсказка','<p>'+esc(t.hint)+'</p>')+
   details('Разбор и решение','<p>'+esc(t.lesson)+'</p>'+pre(t.solution)+'<p>'+esc(t.explain)+'</p>')
 }
 if(d.tried&&!d.implementing)help()
 if(i===51&&d.lastRun)out.textContent=d.lastRun.ok?'Предыдущий прогон прошёл':'Предыдущий прогон не прошёл'
 editor.oninput=()=>{
  stopCode?.()
  run.disabled=false
  out.textContent=''
  if(i===40 && drafts.project)drafts.project.exported=false
  d.code=editor.value
  saveDrafts()
 }
 $('restore').onclick=()=>{
  if(confirm('Заменить текущий код исходным шаблоном?')){editor.value=t.code;editor.oninput()}
 }
 editor.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run.click()}
  if(e.key==='Tab'&&!e.shiftKey){
   e.preventDefault()
   editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end')
   editor.oninput()
  }
 }
 run.onclick=()=>{
  run.disabled=true
  out.textContent='Проверяю…'
  const personal=i===51&&$('independent').open
  const task=personal?{...t,cases:[...t.cases,['own()','True']]}:t
  const code=editor.value
  const input=personal?code+'\nsamples = '+(d.ownTests?.trim()||'[]')+`
def own():
    return (any(y is True for args,y in samples) and any(y is False for args,y in samples)
        and all(same(*args) == y and (len(set(row[0] for row in args[0])) == len(args[0]) and sorted(args[0]) == sorted(args[1])) == y for args,y in samples))
`:code
  evaluateCode(task,input,r=>{
   run.disabled=false
   d.tried=true
   if(r.ok)d.done=true
   if(personal){
    d.lastRun={code,tests:d.ownTests,ok:!!r.ok,alone:d.alone}
    if(r.ok&&d.alone)d.independent=d.lastRun
   }
   saveDrafts()
   const rows=r.results||[]
   out.innerHTML='<h3>'+(r.ok?'✓ Верно':'Попробуй ещё раз')+'</h3>'+
    (r.log?pre(r.log):'')+rows.map(x=>pre((x.pass?'✓ ':'✗ ')+x.call+'\nПолучено → '+x.actual+(x.pass?'':'\nОжидалось → '+x.expected))).join('')
   if(personal)out.innerHTML+='<p>'+(r.ok?(d.alone?'Самостоятельная проверка пройдена':'Прогон с помощью · без самостоятельного зачёта'):'Проверь код и свои тесты')+'</p><button onclick="pathUX()">К уровням</button>'
   if(!personal)help()
  })
 }
}
