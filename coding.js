const drafts = (() => {
 try { return JSON.parse(localStorage.getItem('coding-v1')) || {} } catch { return {} }
})()
function saveDrafts(){
 try { localStorage.setItem('coding-v1',JSON.stringify(drafts)) }
 catch { $('notice').textContent='Черновик доступен только до перезагрузки.' }
}
function codeCard(){
 const count=exercises.filter((_,i)=>drafts[i]?.done).length
 return '<button class="topic wide" onclick="codeList()"><small>КОД В БРАУЗЕРЕ · '+count+' / 52</small><b>Python и SQL →</b><progress value="'+count+'" max="52"></progress></button>'+pilotCard()+trackCard()
}
function codeList(){
 let html='<h2>Код в браузере</h2><p>35 задач на Python (Skulpt) и 17 на SQLite. Всё выполняется локально. Используй свой код и учебные данные.</p>'
 if(Number.isInteger(drafts.last))html+='<button class="primary" onclick="editCode('+drafts.last+')">Продолжить · '+esc(exercises[drafts.last].title)+'</button>'
 for(const sql of [false,true]){
  html+='<h2>'+(sql?'SQL':'Python')+'</h2><div class="grid">'
  for(let i=0;i<17;i++)if(!!exercises[i].tables===sql){
   for(const j of [i,i+17]){
    const d=drafts[j]
    html+='<button class="topic" onclick="editCode('+j+')"><small>'+(j<17?'ОСНОВА':'ЗАКРЕПЛЕНИЕ')+(d?.done?' · ✓ РЕШЕНО':d?.code!=null?' · ЧЕРНОВИК':'')+'</small><b>'+esc(exercises[j].title.split(' · ')[1])+'</b></button>'
   }
  }
  html+='</div>'
 }
 show(2,html+caseCard()+dataCard()+pilotCard()+trackCard())
}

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
  const source=(await Promise.all(files.map(async file=>{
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
 <div class="row"><button id="run" class="primary">Запустить и проверить</button><button id="restore">Вернуть шаблон</button></div>
 <div id="output" aria-live="polite"></div><div id="help"></div></article>
 ${i>=caseCodeStart?caseCodeBack(i):i>=dataStart?dataNext(i):i>=36?trackNext(i):i>=34?'<button class="wide" onclick="pilot('+(i-32)+')">Следующий шаг →</button>':''}
 <button class="wide" onclick="${next<0?'codeList()':'editCode('+next+')'}">${next<0?'Все задания':esc(exercises[next].title)+' →'}</button>`)
 const editor=$('editor'),run=$('run'),out=$('output')
 editor.value=d.code??t.code
 function help(){
  $('help').innerHTML=details('Подсказка','<p>'+esc(t.hint)+'</p>')+
   details('Разбор и решение','<p>'+esc(t.lesson)+'</p>'+pre(t.solution)+'<p>'+esc(t.explain)+'</p>')
 }
 if(d.tried)help()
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
  evaluateCode(t,editor.value,r=>{
   run.disabled=false
   d.tried=true
   if(r.ok)d.done=true
   saveDrafts()
   const rows=r.results||[]
   out.innerHTML='<h3>'+(r.ok?'✓ Верно':'Попробуй ещё раз')+'</h3>'+
    (r.log?pre(r.log):'')+rows.map(x=>pre((x.pass?'✓ ':'✗ ')+x.call+'\nПолучено → '+x.actual+(x.pass?'':'\nОжидалось → '+x.expected))).join('')
   help()
  })
 }
}
