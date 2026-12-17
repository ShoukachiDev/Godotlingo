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
  const questions = []
  const units = course.lessons.map((lesson,index)=>{
    const tier = Math.floor(index / size)
    const ids = lesson.tasks.map(task=>questions.push({index,task})-1)
    return {...lesson, tier, ids}
  })
  const tiers = course.worlds.map((w,i)=>{
    const indices = units.flatMap((u,j)=>u.tier===i?[j]:[])
    const total = indices.reduce((sum,j)=>sum+units[j].ids.length,0)
    return {...w, indices, total, image:course.dimension==='2D' ? `assets/map${i}.webp` : `assets/${course.id}-map.webp`}
  })
  return {...course, lessons:units, worlds:tiers, questions, ids:questions.map((_,i)=>i), key:`godotlingo.${course.id}.v1`}
}

export const catalog = [
  platformer,
  ...genres.map(genre=>({
    ...genre, dimension:'3D',
    worlds:worlds.map(({title},i)=>({title, subtitle:genre.topics[i], points:paths[i]}))
  }))
].map(courseData)
