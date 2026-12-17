import { guides } from './guides.js'
import { projects } from './projects.js'
import { lessons, worlds } from './course.js'
import { genres } from './genres.js'

// Keep the original Platformer numbering and storage key across upgrades.
const platformer = { id:'platformer', title:'Platformer', lessons, worlds, dimension:'2D' }
const paths = [
  [[37,92],[26,68],[44,32]],
  [[40,92],[24,67],[43,32]],
  [[46,92],[26,68],[43,32]]
]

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
      if (chapter) return task
      const [example, ...steps] = guides[course.id][index]
      return {...task, example, learn:steps[j]}
    })
    const ids = tasks.map(task=>questions.push({index,task})-1)
    return {prop:course.lessons[baseIndex].prop, ...lesson, tasks, tier, chapter, ids}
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
