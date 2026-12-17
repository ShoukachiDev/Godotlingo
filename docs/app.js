import { lessons, worlds } from './course.js'
import { icon, flag, scene } from './art.js'

const app = document.querySelector('#app')
const modal = document.querySelector('#modal')
const key = 'godotlingo.platformer.v1'
const initial = { lesson: 0, solved: [], review: [] }
const ids = lessons.flatMap((lesson,i) => lesson.tasks.map((_,j) => i*3+j))
let saved = initial
let storageOK = true
try {
  const data = JSON.parse(localStorage.getItem(key))
  if (data && lessons[data.lesson] && Array.isArray(data.solved) && Array.isArray(data.review)) {
    saved = { lesson:data.lesson, solved:ids.filter(i=>data.solved.includes(i)), review:ids.filter(i=>data.review.includes(i)) }
  }
} catch { storageOK = false }

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(saved))
    storageOK = true
  } catch { storageOK = false }
}
let offline = 'loading'
let page = 'map'
let run
const worldOf = i => Math.floor(i/4)
const lessonOf = id => Math.floor(id/3)
const taskIds = i => [3*i, 3*i+1, 3*i+2]
const count = i => taskIds(i).filter(id=>saved.solved.includes(id)).length
const progress = w => saved.solved.filter(id=>worldOf(lessonOf(id))===w).length
const meter = (n,total) => `<span class="meter" role="progressbar" aria-label="Fortschritt" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${n/total*100}%"></i></span>`
const action = (id,text,cls='primary') => `<button data-action="${id}" class="${cls}">${text}</button>`
const small = (id,name,label) => `<button class="small" data-action="${id}" aria-label="${label}">${icon(name)}</button>`
function brand() {
  return `<header class="brand"><img src="assets/face.webp" alt="">Godotlingo<button class="cloud" data-action="offline" aria-label="Offline-Status"></button></header>`
}
function updateStatus() {
  document.querySelectorAll('.cloud').forEach(el=>{
    el.innerHTML = icon(offline==='ready'?'ready':'cloud',29)
    el.classList.toggle('ready', offline==='ready')
    el.setAttribute('aria-label',offline==='ready'?'Offline bereit':'Offline-Status')
  })
}
function tabs() {
  return `<nav aria-label="Hauptmenü">${[['courses','Kurse'],['map','Lernpfad'],['train','Üben']].map(([id,title])=>
    `<button data-action="${id}" ${page===id?'aria-current="page"':''}>${icon(id,27)}${title}</button>`).join('')}</nav>`
}
function tiers() {
  return `<div class="tiers">${worlds.map((w,i)=>`<button class="tier ${worldOf(saved.lesson)===i?'current':''}" data-action="tier:${i}">
    <img src="assets/map${i}.webp" alt=""><span><b>${w.title}</b><small>${w.subtitle}</small></span>${icon('next',20)}</button>`).join('')}</div>`
}
function courses() {
  return `<section class="course panel">${brand()}
    <h1>Meine Kurse</h1>
    <button class="banner" data-action="map">${scene(0,'coin',true)}
      <span class="bannerInfo"><b>Platformer</b><span>${saved.solved.length} / 36</span>${meter(saved.solved.length,36)}</span>
    </button>
    <h2>Schwierigkeit</h2>${tiers()}
    ${action('map','Zum Lernpfad')}
  </section>`
}
function mapView() {
  const l = saved.lesson
  const w = worldOf(l)
  const {title,points} = worlds[w]
  const label = count(l)===3 ? 'wiederholen' : count(l) ? 'fortsetzen' : 'üben'
  return `<section class="map panel">
    <header class="mapHead">${small('courses','back','Zu den Kursen')}<h1>Platformer</h1>
    ${action('levels',title+icon('down',18),'dropdown')}</header>
    <div class="world" style="background-image:url(assets/map${w}.webp)">
      ${points.map(([x,y],j)=>{
        const i = w*4+j
        const active = l===i
        const n = count(i)
        return `<button data-action="pick:${i}" class="stop ${active?'active':''}" style="left:${x}%;top:${y}%" aria-pressed="${active}" aria-label="${lessons[i].title}, ${n} von 3 gelöst">
          ${active?'<img src="assets/back.webp" alt="">':''}${flag(active,n===3)}
          <span>${lessons[i].title}${n>0&&n<3?`<i style="width:${n/3*100}%"></i>`:''}</span>
        </button>`
      }).join('')}
    </div>
    ${action('start',lessons[l].title+' '+label)}
  </section>`
}
function train() {
  return `<section class="train panel"><h1>Üben</h1>
    <div class="stats"><img src="assets/jump.webp" alt=""><b>${saved.solved.length} von 36 Aufgaben</b>${meter(saved.solved.length,36)}</div>
    ${action('mix',icon('shuffle')+' 5 zufällige Aufgaben')}
    ${saved.review.length ? action('review',icon('retry')+` Fehler üben (${saved.review.length})`,'secondary') : '<p>Hier kannst du später auch deine Fehler wiederholen.</p>'}
    <h2>Nach Thema</h2>
    ${worlds.map((w,i)=>`<details ${worldOf(saved.lesson)===i?'open':''}><summary>${w.title}<span>${progress(i)} / 12</span>${icon('down',18)}</summary>
      ${lessons.slice(i*4,i*4+4).map((l,j)=>action('repeat:'+(i*4+j),l.title+`<span>${count(i*4+j)} / 3</span>`+icon('next',16),'row')).join('')}</details>`).join('')}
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
function begin(list, practice=false) {
  run = { list, practice, step:0, previous:0 }
  if (!practice && count(saved.lesson)<3) {
    run.list = list.filter(id=>!saved.solved.includes(id))
    run.previous = list.length-run.list.length
  }
  question()
}
function question() {
  const id = run.list[run.step]
  const index = lessonOf(id)
  const lesson = lessons[index]
  const task = lesson.tasks[id%3]
  Object.assign(run,{ id, index, lesson, task, choices:shuffle(task.options), selected:null, result:null })
  render('task')
}
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function codeLine(line) {
  return line.split(/("[^"]*"|\b(?:var|const|func|if|and|true|false|enum|match|signal|return|[0-9.]+)\b|§)/g)
    .map((token,i)=>{
      if (token==='§') return `<mark class="${run.result||''}">${escape(run.selected||'')}</mark>`
      if (i%2===0) return escape(token)
      const cls = /^(true|false|")/.test(token)?'str':/^\d/.test(token)?'num':'kw'
      return `<span class="${cls}">${token}</span>`
    }).join('')
}
function exercise() {
  const {lesson,task,index,choices,selected,result,step,list,previous} = run
  const ok = result==='good', wrong = result==='wrong'
  const heading = ok ? icon('check',30)+'Richtig!' : wrong ? icon('bulb',30)+'Fast!' : lesson.title
  const info = ok ? task.why : wrong ? task.hint : task.ask
  const stacked = choices.some(s=>s.length>7)
  const answers = choices.map((c,i)=>`<button class="choice" data-action="choice:${i}" aria-pressed="${c===selected}">${escape(c)}</button>`).join('')
  return `<section class="task panel ${result||''}">
    <header class="taskHead">${small('exit','close','Aufgabe verlassen')}
      ${meter(previous+step+Number(ok),list.length+previous)}
      <span>${previous+step+1}/${list.length+previous}</span>${small('help','book','Lernhilfe')}</header>
    <div aria-live="polite"><h1>${heading}</h1><p>${info}</p></div>
    ${scene(worldOf(index),lesson.prop,ok)}
    <div class="editor"><div>${icon('file',18)}${lesson.file}</div>
      <code>${task.code.split('\n').map((line,i)=>`<span class="line"><i>${i+1}</i><span>${codeLine(line)}</span></span>`).join('')}</code>
    </div>
    ${ok ? action('again',icon('retry')+' Nochmal üben','secondary') : `<div class="choices ${stacked?'stacked':''}">${answers}</div>`}
    <button data-action="submit" class="primary" ${!selected?'disabled':''}>${ok?'Weiter':wrong?'Nochmal versuchen':'Prüfen'}</button>
  </section>`
}
function submit() {
  if (!run.selected) return
  if (run.result==='wrong') {
    run.selected = run.result = null
  } else if (run.result==='good') {
    run.step++
    return run.step===run.list.length ? render('finish') : question()
  } else {
    const correct = run.selected===run.task.options[0]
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
  for (let i=1;i<=lessons.length;i++) {
    const next = (saved.lesson+i)%lessons.length
    if (count(next)<3) return next
  }
  return -1
}
function finish() {
  const w = worldOf(run.index)
  const next = nextLesson()
  const title = run.practice?'Runde geschafft!':next<0?'Kurs geschafft!':progress(w)===12?'Welt geschafft!':'Lektion geschafft!'
  return `<section class="finish panel">${scene(w,'flag',true)}
    <h1>${title}</h1><p>${run.practice?run.list.length+' Aufgaben gelöst':run.lesson.title+' · 3 von 3 gelöst'}</p>
    <div class="stats"><b>Platformer · ${saved.solved.length} von 36</b>${meter(saved.solved.length,36)}</div>
    ${run.practice?action('train','Zurück zum Üben'):next<0?action('map','Zum Lernpfad'):
    action('continue','Weiter zu „'+lessons[next].title+'“')+action('map','Zum Lernpfad','secondary')}
  </section>`
}
function render(view=page) {
  const changed = page!==view
  page=view
  const focus = page==='task'||page==='finish'
  app.className='view-'+page
  app.innerHTML = (focus ? (page==='task'?exercise():finish()) :
    `<div class="shell">${courses()}${page==='train'?train():mapView()}${tabs()}</div>`) +
    (storageOK?'':'<p role="alert">Speichern fehlgeschlagen. Dein Fortschritt bleibt nur in dieser Sitzung erhalten.</p>')
  updateStatus()
  if (changed||focus) window.scrollTo(0,0)
}
function popup(title,body) {
  modal.innerHTML = `<header><h2 id="modal-title">${title}</h2>${small('dismiss','close','Schließen')}</header>${body}`
  if (!modal.open) modal.showModal()
}
function offlineInfo() {
  const status = {loading:'Offline-Dateien werden geladen …',ready:'Offline bereit',error:'Offline-Dateien fehlen'}[offline]
  popup(status,`<p>${offline==='ready'?'Der gesamte Platformer-Kurs ist auf diesem Gerät gespeichert.':'Öffne die App über HTTPS mit Internetverbindung und warte, bis die Wolke einen Haken zeigt.'}</p>
    <h3>Auf dem iPhone</h3><p>Wähle in Safari „Teilen“ und „Zu Home-Bildschirm hinzufügen“. Aktiviere „Als Web-App öffnen“, falls angezeigt. Starte die App dort einmal online und prüfe den Haken erneut.</p>
    <p>Der Lernstand bleibt lokal. Beim Löschen der Websitedaten geht er verloren.</p>${offline==='error'?action('reload','Neu laden'):''}`)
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
    case 'help': return popup(run.lesson.title,`<p>${run.lesson.intro}</p><h3>Tipp</h3><p>${run.task.hint}</p>`+action('dismiss','Zur Aufgabe'))
    case 'levels': return popup('Schwierigkeit',tiers())
    case 'courses': case 'map': case 'train': return render(cmd)
    case 'tier': {
      const first = [0,1,2,3].map(j=>n*4+j).find(i=>count(i)<3)
      return pick(worldOf(saved.lesson)===n?saved.lesson:(first??n*4))
    }
    case 'pick': return n===saved.lesson?begin(taskIds(n)):pick(n)
    case 'start': return begin(taskIds(saved.lesson))
    case 'mix': return begin(shuffle(ids).slice(0,5),true)
    case 'repeat': return begin(taskIds(n),true)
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
      return begin(taskIds(saved.lesson))
    }
  }
})

render()
async function checkCache() {
  const existing = await navigator.serviceWorker.getRegistration()
  if (!existing?.active) await navigator.serviceWorker.register('./sw.js')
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
  if (modal.open && !modal.querySelector('.tiers') && page!=='task') offlineInfo()
}
setup()
window.addEventListener('online', setup)
