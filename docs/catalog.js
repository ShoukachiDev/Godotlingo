import { guides } from './guides.js'
import { projects } from './projects.js'
import { exercises } from './exercises.js'
import { challenges } from './challenges.js'
import { lessons, worlds } from './course.js'
import { genres } from './genres.js'
import { english } from './english.js'

// Keep the original Platformer numbering and storage key across upgrades.
const platformer = { id:'platformer', title:'Platformer', lessons, worlds, dimension:'2D' }
const paths = [
  [[37,92],[26,68],[44,32]],
  [[40,92],[24,67],[43,32]],
  [[46,92],[26,68],[43,32]]
]

// Keep the learning steps in each format in order. Interleave them without
// consecutive choices or writing tasks, even in the writing-heavy final tier.
export function arrangeLesson(ids,questions,variant) {
  const groups = {choice:[],write:[],other:[]}
  for (const id of ids) {
    const {type}=questions[id].task
    groups[!type?'choice':type==='write'?'write':'other'].push(id)
  }
  // Introduce short statements before combining them into full blocks.
  const length=id=>questions[id].task.code.split('\n').length
  groups.write.sort((a,b)=>length(a)-length(b))
  const arrangements=[]
  function visit(path,last) {
    if (path.length===ids.length) {
      arrangements.push(path)
      return
    }
    for (const [key,group] of Object.entries(groups)) {
      if (!group.length || key===last) continue
      const id=group.shift()
      visit([...path,id],key)
      group.unshift(id)
    }
  }
  visit([],null)
  if (!arrangements.length) return [...ids]
  if (variant===undefined) {
    const different=arrangements.filter(path=>path.some((id,i)=>id!==ids[i]))
    return different.length ? different[Math.floor(Math.random()*different.length)] : arrangements[0]
  }
  // Introduce the basics first when possible. Finish harder lessons with code.
  const preferred=arrangements.filter(path=>path[0]===groups.choice[0] && path.at(-1)===groups.write.at(-1))
  const options=preferred.length?preferred:arrangements
  return options[variant%options.length]
}

function courseData(course) {
  const size = course.lessons.length / course.worlds.length
  // Append practice units to preserve saved lesson and question IDs. The visual
  // order is separate, so each practice chapter follows its own tier.
  const questions = []
  const units = [...course.lessons, ...projects[course.id]].map((lesson,index)=>{
    const chapter = index < course.lessons.length ? 0 : 1
    const baseIndex = index % course.lessons.length
    const tier = Math.floor(baseIndex / size)
    const tasks = lesson.tasks.map((task,j)=>{
      if (chapter) return {...task}
      const [example, ...steps] = guides[course.id][index]
      return {...task, example, learn:steps[j]}
    })
    const ids = tasks.map(task=>questions.push({index,task})-1)
    return {prop:course.lessons[baseIndex].prop, ...lesson, tasks, tier, chapter, ids}
  })
  // Allocate the new IDs after every legacy question, including practice.
  challenges[course.id].forEach((challenge,index)=>{
    const unit = units[index]
    const {learn,example} = unit.tasks[challenge.step]
    const task = {...challenge,learn,example}
    unit.tasks.push(task)
    unit.ids.push(questions.push({index,task})-1)
  })
  // Append in a separate pass so all previously stored answers keep their IDs.
  units.forEach((unit,index)=>{
    for (const exercise of exercises[course.id][index]) {
      const {example,learn}=unit.tasks[exercise.step]
      const task={...exercise,example,learn,hint:learn,why:learn}
      unit.ids.push(questions.push({index,task})-1)
    }
    unit.ids=arrangeLesson(unit.ids,questions,index)
    unit.tasks=unit.ids.map(id=>questions[id].task)
  })
  const tiers = course.worlds.map((w,i)=>{
    const indices = units.flatMap((u,j)=>u.tier===i?[j]:[])
    const chapters = ['Grundlagen','Praxis'].map((title,chapter)=>({
      title, indices:indices.filter(j=>units[j].chapter===chapter)
    }))
    const total = indices.reduce((sum,j)=>sum+units[j].ids.length,0)
    return {...w, indices, chapters, total, image:course.dimension==='2D' ? `assets/map${i}.webp` : `assets/${course.id}-map.webp`}
  })
  const order = tiers.flatMap(t=>t.indices)
  return {...course, lessons:units, order, worlds:tiers, questions, ids:questions.map((_,i)=>i), key:`godotlingo.${course.id}.v1`}
}

export const catalog = [
  platformer,
  ...genres.map(genre=>({
    ...genre, dimension:'3D',
    worlds:worlds.map(({title},i)=>({title, subtitle:genre.topics[i], points:paths[i]}))
  }))
].map(courseData)

// Localize after assigning IDs so translations cannot affect progress or task order.
const translate = text => Object.hasOwn(english,text) ? english[text] : undefined
const translateCode = source => source.replace(/"([^"\n]*)"/g, (literal, value) =>
  translate(value) ? JSON.stringify(translate(value)) : literal)

function englishTask(task) {
  const result = {...task, code:translateCode(task.code), example:translateCode(task.example)}
  for (const key of ['learn','ask','hint','why']) result[key] = translate(task[key])
  if (task.options && !task.code.includes('§')) {
    result.options = task.options.map(value => translate(value) ?? value)
  }
  if (task.fix) result.fix = translateCode(task.fix)
  if (task.type==='write') {
    // Keep a valid draft valid when the prompt switches languages mid-answer.
    const originals = [task.code,...task.alternatives]
    const solutions = new Set([...originals,...originals.map(translateCode)])
    task.alternatives = [...solutions].filter(code=>code!==task.code)
    result.alternatives = [...solutions].filter(code=>code!==result.code)
  }
  return result
}

export const englishCatalog = catalog.map(course => {
  const questions = course.questions.map(({index,task}) => ({index,task:englishTask(task)}))
  const lessons = course.lessons.map(lesson => ({
    ...lesson, title:translate(lesson.title), intro:translate(lesson.intro),
    tasks:lesson.ids.map(id => questions[id].task)
  }))
  const worlds = course.worlds.map(world => ({
    ...world, title:translate(world.title), subtitle:translate(world.subtitle),
    ...(world.name && {name:translate(world.name)}),
    chapters:world.chapters.map(chapter => ({...chapter,title:translate(chapter.title)}))
  }))
  return {...course, title:translate(course.title), questions, lessons, worlds,
    ...(course.topics && {topics:course.topics.map(translate)})}
})
