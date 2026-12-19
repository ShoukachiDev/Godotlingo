import { checkChallenge, correctedCode } from './answers.js'
import { language, setLanguage, t } from './language.js'
import { catalog as germanCatalog, englishCatalog, arrangeLesson } from './catalog.js'
import { icon, flag, scene } from './art.js'

const app = document.querySelector('#app')
const modal = document.querySelector('#modal')
const currentKey = 'godotlingo.current'
const languageKey = 'godotlingo.language'
let storageOK = true
try { setLanguage(localStorage.getItem(languageKey)) } catch { storageOK = false }
const currentCatalog = () => language==='en' ? englishCatalog : germanCatalog
let catalog = currentCatalog()
function loadCourse(c) {
  const state = {lesson:0, solved:[], review:[]}
  try {
    const data = JSON.parse(localStorage.getItem(c.key))
    if (Number.isInteger(data?.lesson) && c.lessons[data.lesson]) state.lesson=data.lesson
    for (const k of ['solved','review']) {
      if (Array.isArray(data?.[k])) state[k]=c.ids.filter(id=>data[k].includes(id))
    }
  } catch { storageOK = false }
  return state
}
const states = new Map(catalog.map(c=>[c.id,loadCourse(c)]))
let course = catalog[0]
try {
  const current = localStorage.getItem(currentKey)
  course = catalog.find(c=>c.id===current) || course
} catch { storageOK = false }

let {lessons, worlds, ids} = course
let saved = states.get(course.id)
function save() {
  try {
    localStorage.setItem(course.key, JSON.stringify(saved))
    localStorage.setItem(currentKey, course.id)
    storageOK = true
  } catch { storageOK = false }
}
function bindCourse(id) {
  course=catalog.find(c=>c.id===id)
  lessons=course.lessons
  worlds=course.worlds
  ids=course.ids
  saved=states.get(course.id)
}
function selectCourse(id) {
  bindCourse(id)
  save()
  render('map')
}
let offline = 'loading'
let page = 'map'
let libraryScroll = 0
let run
const worldOf = i => lessons[i].tier
const taskIds = i => lessons[i].ids
const count = i => taskIds(i).filter(id=>saved.solved.includes(id)).length
const progress = w => worlds[w].indices.reduce((total,i)=>total+count(i),0)
const fraction = (n,total) => n+t(' von ',' of ')+total
const solved = (n,total) => fraction(n,total)+t(' gelöst',' solved')
const meter = (n,total) => `<span class="meter" role="progressbar" aria-label="${t('Fortschritt','Progress')}" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${n/total*100}%"></i></span>`
const action = (id,text,cls='primary') => `<button data-action="${id}" class="${cls}">${text}</button>`
const small = (id,name,label) => `<button class="small" data-action="${id}" aria-label="${label}">${icon(name)}</button>`
function languagePicker() {
  return `<label class="language">${icon('globe',19)}
    <select aria-label="${t('Sprache','Language')}">
      <option lang="de" value="de" ${language==='de'?'selected':''}>Deutsch</option>
      <option lang="en" value="en" ${language==='en'?'selected':''}>English</option>
    </select>${icon('down',16)}</label>`
}
function toolbar() {
  document.documentElement.lang = language
  document.title = 'Godotlingo · '+t('GDScript lernen','Learn GDScript')
  document.querySelector('.toolbar').innerHTML = `
    <div class="brand"><img src="assets/face.webp" alt="">Godotlingo</div>
    ${languagePicker()}
    <button class="cloud" data-action="offline" aria-label="${t('Offline-Status','Offline status')}"></button>`
}
function updateStatus() {
  document.querySelectorAll('.cloud').forEach(el=>{
    el.innerHTML = icon(offline==='ready'?'ready':'cloud',29)
    el.classList.toggle('ready', offline==='ready')
    el.setAttribute('aria-label',offline==='ready'?t('Offline bereit','Ready offline'):t('Offline-Status','Offline status'))
  })
}
function tabs() {
  return `<nav aria-label="${t('Hauptmenü','Main menu')}">${[['courses',t('Kurse','Courses')],['map',t('Lernpfad','Learning path')],['train',t('Üben','Practice')]].map(([id,title])=>
    `<button data-action="${id}" ${page===id?'aria-current="page"':''}>${icon(id,27)}${title}</button>`).join('')}</nav>`
}
function tiers() {
  return `<div class="tiers">${worlds.map((w,i)=>`<button class="tier ${worldOf(saved.lesson)===i?'current':''}" data-action="tier:${i}">
    <img class="tone${i}" src="${w.image}" alt=""><span><b>${w.title}</b><small>${w.subtitle}</small></span>${icon('next',20)}</button>`).join('')}</div>`
}
function courseScene(c, tier, prop, success=false) {
  if(c.dimension==='2D') return scene(tier,prop,success)
  return `<div class="scene panorama tone${tier}" style="background-image:url(assets/${c.id}-scene.webp)" aria-hidden="true"></div>`
}
function courses() {
  return `<section class="course panel">
    <h1>${t('Meine Kurse','My courses')}</h1>
    <div class="library">${catalog.map(c=>{
      const done = states.get(c.id).solved.length
      return `<button class="banner" data-action="course:${c.id}" aria-pressed="${course===c}">
        ${courseScene(c,0,'coin',true)}
        <span class="badge">${c.dimension}</span>
        <span class="bannerInfo"><b>${c.title}</b><span>${done} / ${c.ids.length}</span>${meter(done,c.ids.length)}</span>
      </button>`
    }).join('')}</div>
  </section>`
}
function mapView() {
  const l = saved.lesson
  const w = worldOf(l)
  const {title,points,image,chapters} = worlds[w]
  const chapter = lessons[l].chapter
  const indices = chapters[chapter].indices
  const label = count(l)===taskIds(l).length ? t('wiederholen','Review') : count(l) ? t('fortsetzen','Continue') : t('üben','Practice')
  return `<section class="map panel">
    <header class="mapHead">${small('courses','back',t('Zu den Kursen','Back to courses'))}<h1>${course.title}</h1>
    ${action('levels',title+icon('down',18),'dropdown')}</header>
    <div class="chapters" role="group" aria-label="${t('Kartenabschnitt','Map section')}">
      ${chapters.map((part,j)=>{
        const done = part.indices.filter(i=>count(i)===taskIds(i).length).length
        return `<button data-action="chapter:${j}" aria-pressed="${chapter===j}">${part.title}<span>${done}/${part.indices.length}</span></button>`
      }).join('')}
    </div>
    <div class="world"><div class="terrain ${course.dimension==='3D'?'tone'+w:''}" style="background-image:url(${image})"></div>
      ${points.map(([x,y],j)=>{
        const i = indices[j]
        const total = taskIds(i).length
        const active = l===i
        const n = count(i)
        return `<button data-action="pick:${i}" class="stop ${active?'active':''}" style="left:min(${x}%, calc(100% - 146px));top:${y}%" aria-pressed="${active}" aria-label="${lessons[i].title}, ${solved(n,total)}">
          ${active?'<img src="assets/back.webp" alt="">':''}${flag(active,n===total)}
          <span>${lessons[i].title}${n>0&&n<total?`<i style="width:${n/total*100}%"></i>`:''}</span>
        </button>`
      }).join('')}
    </div>
    ${action('start',t(lessons[l].title+' '+label,label+' · '+lessons[l].title))}
  </section>`
}
function train() {
  return `<section class="train panel"><h1>${t('Üben · ','Practice · ')}${course.title}</h1>
    <div class="stats"><img src="assets/jump.webp" alt=""><b>${fraction(saved.solved.length,ids.length)} ${t('Aufgaben','tasks')}</b>${meter(saved.solved.length,ids.length)}</div>
    ${action('mix',icon('shuffle')+t(' 5 zufällige Aufgaben',' 5 random tasks'))}
    ${saved.review.length ? action('review',icon('retry')+` ${t('Fehler üben','Review mistakes')} (${saved.review.length})`,'secondary') : `<p>${t('Hier kannst du später auch deine Fehler wiederholen.','You can review your mistakes here once you have some.')}</p>`}
    <h2>${t('Nach Aufgabentyp','By task type')}</h2>
    <div class="drills">${Object.entries(formats()).map(([type,[title,symbol]])=>
      action('drill:'+type,icon(symbol,21)+title+'<span>'+t('5 Aufgaben','5 tasks')+'</span>'+icon('next',16),'row')).join('')}</div>
    <h2>${t('Nach Thema','By topic')}</h2>
    ${worlds.map((w,i)=>`<details ${worldOf(saved.lesson)===i?'open':''}><summary>${w.title}<span>${progress(i)} / ${w.total}</span>${icon('down',18)}</summary>
      ${w.indices.map(j=>action('repeat:'+j,lessons[j].title+`<span>${count(j)} / ${taskIds(j).length}</span>`+icon('next',16),'row')).join('')}</details>`).join('')}
  </section>`
}

function shuffle(items) {
  const copy = items.slice()
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]] = [copy[j],copy[i]]
  }
  return copy
}
function beginLesson(index,repeat=false) {
  const list=taskIds(index)
  const replay=repeat || count(index)===list.length
  begin(replay?arrangeLesson(list,course.questions):list,repeat)
}
function begin(list, practice=false) {
  run = { list, practice, step:0, previous:0 }
  if (!practice && count(saved.lesson)<list.length) {
    run.list = list.filter(id=>!saved.solved.includes(id))
    run.previous = list.length-run.list.length
  }
  question()
}
function question() {
  const id = run.list[run.step]
  const {index,task} = course.questions[id]
  const lesson = lessons[index]
  const lines=task.type==='order'?shuffle(task.code.split('\n')):[]
  if (lines.length && lines.join('\n')===task.code) lines.push(lines.shift())
  Object.assign(run,{ id, index, lesson, task, choices:shuffle(task.options||[]), selected:null, result:null, lines, draft:'', feedback:'' })
  render('intro')
}
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function codeLine(line) {
  return line.split(/("[^"]*"|\b(?:var|const|func|if|and|not|while|extends|await|else|elif|for|in|is|true|false|enum|match|signal|return|[0-9.]+)\b|§)/g)
    .map((token,i)=>{
      if (token==='§') return `<mark class="${run.result||''}">${escape(run.selected||'')}</mark>`
      if (i%2===0) return escape(token)
      const cls = /^(true|false|")/.test(token)?'str':/^\d/.test(token)?'num':'kw'
      return `<span class="${cls}">${escape(token)}</span>`
    }).join('')
}
function snippet(source, label) {
  return `<div class="editor"><div>${icon('file',18)}${label}</div>
    <code>${source.split('\n').map((line,i)=>`<span class="line"><i>${i+1}</i><span>${codeLine(line)}</span></span>`).join('')}</code>
  </div>`
}
function taskHeader(intro=false) {
  const {step,list,previous,result} = run
  return `<header class="taskHead">${small('exit','close',t('Aufgabe verlassen','Exit task'))}
    ${meter(previous+step+Number(result==='good'),list.length+previous)}
    <span>${previous+step+1}/${list.length+previous}</span>${intro?'':small('help','book',t('Lernhilfe','Lesson help'))}</header>`
}
function introduction() {
  const {lesson,task,index} = run
  const example=snippet(task.example, t('Beispiel · ','Example · ') + lesson.file)
  const optional=task.type==='write' && (lesson.tier>0 || task.example.includes(task.code))
  return `<section class="task intro panel">
    ${taskHeader(true)}
    <div class="context">${icon('book',19)} ${course.title} · ${worlds[lesson.tier].title}</div>
    <h1>${lesson.title}</h1>
    ${courseScene(course,worldOf(index),lesson.prop)}
    <p>${escape(task.learn)}</p>
    ${optional?`<details class="example"><summary>${t('Beispiel ansehen','View example')} ${icon('down',18)}</summary>${example}</details>`:example}
    <details class="setup"><summary>${icon('bulb',18)} In Godot ${icon('down',18)}</summary><p>${escape(lesson.intro)}</p></details>
    ${action('solve',(formats()[task.type]?.[0]||t('Zur Aufgabe','Start task'))+' '+icon('next',20))}
  </section>`
}

function formats() {
  return {
    order:[t('Zeilen sortieren','Order the lines'),'shuffle',t('Ziehe die Zeilen oder nutze die Pfeile.','Drag the lines or use the arrows.')],
    bug:[t('Fehler finden','Find the bug'),'bulb',t('Tippe auf die fehlerhafte Zeile.','Tap the line with the bug.')],
    write:[t('Code schreiben','Write code'),'train']
  }
}
const shortcuts = ['()', '.', '=', ':', '""', '_', '    ']
function inputArea() {
  const {task,lines,selected,draft} = run
  if (task.type==='write') return `
    <textarea id="draft" aria-label="${t('GDScript eingeben','Enter GDScript')}" placeholder="${t('# Dein Code','# Your code')}" rows="4" maxlength="800" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">
${escape(draft)}</textarea>
    <footer class="keys">${shortcuts.map((key,i)=>action('insert:'+i,key.trim()||t('Einrücken','Indent'),'key')).join('')}</footer>`
  if (task.type==='bug') return task.code.split('\n').map((line,i)=>`
    <button class="fault" data-action="line:${i+1}" aria-pressed="${selected===i+1}">
      <i>${i+1}</i><code>${codeLine(line)}</code><span></span>
    </button>`).join('')
  return lines.map((line,i)=>`
    <div class="sortRow ${selected===i?'moved':''}" data-index="${i}">
      <span class="grip"><i aria-hidden="true">⠿</i><code>${codeLine(line)}</code></span>
      <button data-action="up:${i}" aria-label="${t(`Zeile ${i+1} nach oben`,`Move line ${i+1} up`)}" ${i===0?'disabled':''}>${icon('down',21)}</button>
      <button data-action="down:${i}" aria-label="${t(`Zeile ${i+1} nach unten`,`Move line ${i+1} down`)}" ${i===lines.length-1?'disabled':''}>${icon('down',21)}</button>
    </div>`).join('')
}
function ready() {
  return run.task.type==='write' ? !!run.draft.trim() : run.selected!==null
}
function workshop() {
  const {task,lesson,result,index,feedback}=run
  const [title,symbol,tip]=formats()[task.type]
  const answer=task.type==='bug'?correctedCode(task):task.code
  if (result==='good') return `<section class="task panel good">
    ${taskHeader()}
    <div aria-live="polite"><h1>${icon('check',30)}${t('Richtig!','Correct!')}</h1><p>${escape(task.why)}</p></div>
    ${courseScene(course,worldOf(index),lesson.prop,true)}
    ${snippet(answer,task.type==='bug'?t(`Zeile ${task.line} korrigiert`,`Line ${task.line} corrected`):task.type==='write'?t('Musterlösung','Sample solution'):lesson.file)}
    ${action('again',icon('retry')+t(' Nochmal üben',' Practice again'),'secondary')}
    ${action('submit',t('Weiter','Continue'))}
  </section>`
  return `<section class="task panel workshop ${result||''}">
    ${taskHeader()}
    <div class="context">${icon(symbol,20)} ${lesson.title}</div>
    <div><h1>${title}</h1><p>${escape(task.ask)}</p></div>
    <div class="work">
      <p class="tip">${task.type==='write'?`GDScript · ${task.code.includes('\n')?task.code.split('\n').length+t(' Zeilen',' lines'):t('1 Zeile','1 line')}`:tip}</p>
      <div class="editor">
        <div>${icon('file',18)}${lesson.file}</div>
        <section class="inputs">${inputArea()}</section>
      </div>
    </div>
    ${result==='wrong'?`<aside role="alert">
      <p><b>${escape(feedback)}</b> ${escape(task.hint)}</p>
      <details><summary>${t('Musterlösung','Sample solution')} ${icon('down',18)}</summary>${snippet(answer,lesson.file)}</details>
    </aside>`:''}
    <button data-action="submit" class="primary" ${!ready()||result?'disabled':''}>${t('Prüfen','Check')}</button>
  </section>`
}

function moveLine(from,to) {
  if (from===to || to<0 || to>=run.lines.length) return
  const [line]=run.lines.splice(from,1)
  run.lines.splice(to,0,line)
  run.selected=to
  run.result=null
  render()
}

// Restrict direct manipulation to the code, leaving the rest of the page scrollable.
app.addEventListener('pointerdown',event=>{
  const grip=event.target.closest('.grip')
  if (!grip || !event.isPrimary || event.button!==0) return
  const row=grip.parentElement
  const rows=[...row.parentElement.children]
  const from=rows.indexOf(row)
  const start=event.clientY
  let to=from
  grip.setPointerCapture(event.pointerId)
  grip.onpointermove=e=>{
    if (e.pointerId!==event.pointerId) return
    row.classList.add('dragging')
    row.style.transform=`translateY(${e.clientY-start}px)`
    const target=rows.findIndex((r,i)=>i!==from && e.clientY>=r.getBoundingClientRect().top && e.clientY<=r.getBoundingClientRect().bottom)
    to=target<0?from:target
    rows.forEach((r,i)=>r.classList.toggle('drop',i===to && to!==from))
  }
  grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=e=>{
    if (e.pointerId!==event.pointerId) return
    grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
    row.classList.remove('dragging')
    row.style.transform=''
    rows[to].classList.remove('drop')
    if (e.type==='pointerup') moveLine(from,to)
  }
})
function updateDraft(field) {
  run.draft=field.value
  run.result=null
  app.querySelector('.workshop').classList.remove('wrong')
  app.querySelector('aside')?.remove()
  app.querySelector('[data-action="submit"]').disabled=!ready()
}
function insertCode(value) {
  const field=app.querySelector('#draft')
  const {selectionStart:start,selectionEnd:end}=field
  const pair=value==='()'||value==='""'
  const text=pair?value[0]+field.value.slice(start,end)+value[1]:value
  if (field.value.length-(end-start)+text.length>field.maxLength) return
  field.focus()
  field.setRangeText(text,start,end,'end')
  if (pair) field.setSelectionRange(start+1,end+1)
  updateDraft(field)
}
app.addEventListener('input',e=>{
  if (e.target.id==='draft') updateDraft(e.target)
})
app.addEventListener('mousedown',e=>{
  if (e.target.closest('.key')) e.preventDefault()
})
app.addEventListener('beforeinput',e=>{
  if (e.target.id!=='draft' || e.isComposing || !e.cancelable) return
  if (e.inputType==='insertLineBreak') {
    e.preventDefault()
    const before=e.target.value.slice(0,e.target.selectionStart).split('\n').at(-1)
    insertCode('\n'+before.match(/^\s*/)[0]+(before.trimEnd().endsWith(':')?'    ':''))
  }
})

function exercise() {
  if (run.task.type) return workshop()
  const {lesson,task,index,choices,selected,result} = run
  const ok = result==='good', wrong = result==='wrong'
  const heading = ok ? icon('check',30)+t('Richtig!','Correct!') : wrong ? icon('bulb',30)+t('Fast!','Almost!') : lesson.title
  const info = ok ? task.why : wrong ? task.hint : task.ask
  const stacked = choices.some(s=>s.length>7)
  const answers = choices.map((c,i)=>`<button class="choice" data-action="choice:${i}" aria-pressed="${c===selected}">${escape(c)}</button>`).join('')
  return `<section class="task panel ${result||''}">
    ${taskHeader()}
    <div aria-live="polite"><h1>${heading}</h1><p>${escape(info)}</p></div>
    ${courseScene(course,worldOf(index),lesson.prop,ok)}
    ${snippet(task.code,lesson.file)}
    ${ok&&!task.code.includes('§')?`<div class="solution">${icon('check',19)}${escape(selected)}</div>`:''}
    ${ok ? action('again',icon('retry')+t(' Nochmal üben',' Practice again'),'secondary') : `<div class="choices ${stacked?'stacked':''}">${answers}</div>`}
    <button data-action="submit" class="primary" ${!selected?'disabled':''}>${ok?t('Weiter','Continue'):wrong?t('Nochmal versuchen','Try again'):t('Prüfen','Check')}</button>
  </section>`
}
function submit() {
  if (run.result!=='good' && (!ready() || (run.task.type && run.result==='wrong'))) return
  if (run.result==='wrong') {
    run.selected = run.result = null
  } else if (run.result==='good') {
    run.step++
    return run.step===run.list.length ? render('finish') : question()
  } else {
    if (run.task.type) run.feedback=checkChallenge(run)
    const correct = run.task.type ? !run.feedback : run.selected===run.task.options[0]
    run.result = correct?'good':'wrong'
    if (correct) {
      if (!saved.solved.includes(run.id)) saved.solved.push(run.id)
      saved.review = saved.review.filter(n=>n!==run.id)
    } else if (!saved.review.includes(run.id)) saved.review.push(run.id)
    save()
  }
  render()
}
function nextLesson() {
  const position = course.order.indexOf(saved.lesson)
  for (let i=1;i<=lessons.length;i++) {
    const next = course.order[(position+i)%lessons.length]
    if (count(next)<taskIds(next).length) return next
  }
  return -1
}
function finish() {
  const w = worldOf(run.index)
  const next = nextLesson()
  const title = run.practice?t('Runde geschafft!','Round complete!'):next<0?t('Kurs geschafft!','Course complete!'):progress(w)===worlds[w].total?t('Welt geschafft!','World complete!'):t('Lektion geschafft!','Lesson complete!')
  return `<section class="finish panel">${courseScene(course,w,'flag',true)}
    <h1>${title}</h1><p>${run.practice?run.list.length+(run.list.length===1?t(' Aufgabe gelöst',' task solved'):t(' Aufgaben gelöst',' tasks solved')):run.lesson.title+' · '+solved(run.lesson.ids.length,run.lesson.ids.length)}</p>
    <div class="stats"><b>${course.title} · ${fraction(saved.solved.length,ids.length)}</b>${meter(saved.solved.length,ids.length)}</div>
    ${run.practice?action('train',t('Zurück zum Üben','Back to practice')):next<0?action('map',t('Zum Lernpfad','Learning path')):
    action('continue',t(`Weiter zu „${lessons[next].title}“`,`Continue to “${lessons[next].title}”`))+action('map',t('Zum Lernpfad','Learning path'),'secondary')}
  </section>`
}
function render(view=page) {
  const library = app.querySelector('.library')
  if (library) libraryScroll = library.scrollTop
  const changed = page!==view
  page=view
  const focus = ['intro','task','finish'].includes(page)
  app.className='view-'+page
  app.innerHTML = (focus ? ({intro:introduction,task:exercise,finish})[page]() :
    `<div class="shell">${courses()}${page==='train'?train():mapView()}${tabs()}</div>`) +
    (storageOK?'':`<p role="alert">${t('Speichern fehlgeschlagen. Dein Fortschritt bleibt nur in dieser Sitzung erhalten.','Could not save. Your progress will only last for this session.')}</p>`)
  if (!focus) app.querySelector('.library').scrollTop = libraryScroll
  updateStatus()
  if (changed||focus) window.scrollTo(0,0)
}
function difficulty() {
  popup('levels',t('Schwierigkeit','Difficulty'),tiers())
}
function lessonHelp() {
  popup('help',run.lesson.title,`<p>${escape(run.lesson.intro)}</p><h3>${t('So funktioniert es','How it works')}</h3><p>${escape(run.task.learn)}</p>${snippet(run.task.example,t('GDScript · Beispiel','GDScript · Example'))}${action('dismiss',t('Zurück zur Aufgabe','Back to task'))}`)
}
function popup(kind,title,body) {
  modal.dataset.kind=kind
  modal.innerHTML = `<header>${languagePicker()}${small('dismiss','close',t('Schließen','Close'))}</header><h2 id="modal-title">${title}</h2>${body}`
  if (!modal.open) modal.showModal()
}
function offlineInfo() {
  const status = {loading:t('Offline-Dateien werden geladen …','Downloading offline files …'),ready:t('Offline bereit','Ready offline'),error:t('Offline-Dateien fehlen','Offline files missing')}[offline]
  popup('offline',status,`<p>${offline==='ready'?t('Alle sieben Kurse sind auf diesem Gerät gespeichert.','All seven courses are saved on this device.'):t('Öffne die App über HTTPS mit Internetverbindung und warte, bis die Wolke einen Haken zeigt.','Open the app over HTTPS while online and wait for a check mark on the cloud.')}</p>
    <h3>${t('Auf dem iPhone','On iPhone')}</h3><p>${t('Wähle in Safari „Teilen“ und „Zu Home-Bildschirm hinzufügen“. Aktiviere „Als Web-App öffnen“, falls angezeigt. Starte die App dort einmal online und prüfe den Haken erneut.','In Safari, choose “Share” and “Add to Home Screen”. Enable “Open as Web App” if available. Launch the app from there once while online and check the cloud again.')}</p>
    <p>${t('Der Lernstand bleibt lokal. Beim Löschen der Websitedaten geht er verloren.','Progress is stored locally. Clearing website data erases it.')}</p>${offline==='error'?action('reload',t('Neu laden','Reload')):''}`)
}
function pick(i) {
  saved.lesson = i
  save()
  render('map')
}
document.addEventListener('click',e=>{
  if (e.target===modal) {
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close()
  }
  const btn = e.target.closest('button[data-action]')
  if (!btn) return
  const [cmd,arg] = btn.dataset.action.split(':')
  const n = Number(arg)
  if (modal.open) modal.close()
  switch (cmd) {
    case 'dismiss': return
    case 'offline': return offlineInfo()
    case 'reload': return location.reload()
    case 'solve': return render('task')
    case 'help': return lessonHelp()
    case 'chapter': {
      if (lessons[saved.lesson].chapter===n) return
      const {indices} = worlds[worldOf(saved.lesson)].chapters[n]
      return pick(indices.find(i=>count(i)<taskIds(i).length)??indices[0])
    }
    case 'course': return selectCourse(arg)
    case 'levels': return difficulty()
    case 'courses': case 'map': case 'train': return render(cmd)
    case 'tier': {
      const first = worlds[n].indices.find(i=>count(i)<taskIds(i).length)
      return pick(worldOf(saved.lesson)===n?saved.lesson:(first??worlds[n].indices[0]))
    }
    case 'pick': return n===saved.lesson?beginLesson(n):pick(n)
    case 'start': return beginLesson(saved.lesson)
    case 'drill': return begin(shuffle(ids.filter(id=>course.questions[id].task.type===arg)).slice(0,5),true)
    case 'line':
      run.selected=n
      run.result=null
      return render()
    case 'up': return moveLine(n,n-1)
    case 'down': return moveLine(n,n+1)
    case 'insert': return insertCode(shortcuts[n])
    case 'mix': return begin(shuffle(ids).slice(0,5),true)
    case 'repeat': return beginLesson(n,true)
    case 'review': return begin(shuffle(saved.review),true)
    case 'choice':
      run.result = null
      run.selected = run.choices[n]
      return render()
    case 'submit': return submit()
    case 'again': return question()
    case 'exit': return render(run.practice?'train':'map')
    case 'continue': {
      saved.lesson=nextLesson()
      save()
      return beginLesson(saved.lesson)
    }
  }
})

document.addEventListener('change', event => {
  if (!event.target.matches('.language select')) return
  const details = [...app.querySelectorAll('details')].map(el => el.open)
  const field = app.querySelector('#draft')
  const selection = field && [field.selectionStart,field.selectionEnd,field.selectionDirection]
  const editorScroll = field?.scrollTop
  const scroll = window.scrollY
  const dialogScroll = modal.scrollTop
  setLanguage(event.target.value)
  try { localStorage.setItem(languageKey,language) } catch { storageOK=false }
  catalog=currentCatalog()
  bindCourse(course.id)
  if (['intro','task','finish'].includes(page)) {
    const task = course.questions[run.id].task
    // Keep the shuffle, selection and edits intact across both translations.
    if (task.options) {
      const translateChoice = value => task.options[run.task.options.indexOf(value)]
      run.choices = run.choices.map(translateChoice)
      if (run.selected!==null) run.selected = translateChoice(run.selected)
    }
    if (task.type==='order' && task.code!==run.task.code) {
      const before = run.task.code.split('\n')
      const after = task.code.split('\n')
      run.lines = run.lines.map(line=>after[before.indexOf(line)])
    }
    run.lesson = lessons[run.index]
    run.task = task
    if (task.type && run.result==='wrong') run.feedback=checkChallenge(run)
  }
  toolbar()
  render()
  app.querySelectorAll('details').forEach((el,i)=>el.open=details[i])
  if (field) {
    const draft = app.querySelector('#draft')
    draft.setSelectionRange(...selection)
    draft.scrollTop=editorScroll
  }
  if (modal.open) {
    const dialogs={offline:offlineInfo,help:lessonHelp,levels:difficulty}
    dialogs[modal.dataset.kind]()
    modal.scrollTop=dialogScroll
  }
  window.scrollTo(0,scroll)
  document.querySelector(modal.open?'dialog select':'.toolbar select').focus({preventScroll:true})
})

toolbar()
render()
async function checkCache() {
  const existing = await navigator.serviceWorker.getRegistration()
  if (!existing?.active) await navigator.serviceWorker.register('./sw.js')
  else existing.update().catch(()=>{})
  const registration = await navigator.serviceWorker.ready
  return new Promise(resolve=>{
    const channel = new MessageChannel()
    channel.port1.onmessage = e=>resolve(e.data)
    registration.active.postMessage('check',[channel.port2])
  })
}
async function setup() {
  try {
    const timeout = new Promise(resolve=>setTimeout(()=>resolve(false),30000))
    const ready = await Promise.race([checkCache(),timeout])
    offline = ready?'ready':'error'
  } catch { offline='error' }
  updateStatus()
  if (modal.open && modal.dataset.kind==='offline') offlineInfo()
}
setup()
window.addEventListener('online', setup)
