const icons = {
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
  back: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  close: 'M5 5l14 14M19 5 5 19',
  check: 'm4 12 5 5L20 6',
  courses: 'm1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-1v7',
  map: 'm2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15',
  train: 'm7 6-6 6 6 6m10-12 6 6-6 6m-3-15-4 18',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',
  retry: 'M3 11a9 9 0 0 1 16-5l2 3M21 4v5h-5M21 13a9 9 0 0 1-16 5l-2-3m0 5v-5h5',
  cloud: 'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1 0 9H6',
  ready: 'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1 0 9H6m2-7 3 3 5-6',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  shuffle: 'M3 6h2c6 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3M15 8q1-2 3-2h3m-3-3 3 3-3 3'
}
export function icon(name, size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
}

export function flag(active, done) {
  const color = active ? '#57ffc0' : done ? '#70ee46' : '#ba6aff'
  return `<svg class="flag" viewBox="0 0 52 66" aria-hidden="true">
    <g stroke="#27162a" stroke-width="2.4" stroke-linejoin="round">
      <ellipse cx="16" cy="58" rx="14" ry="5" fill="#ffb534"/>
      <path d="M12 57V8h6v49z" fill="#ad642d"/><path d="M14 55V10" stroke="#ffe189"/>
      <path d="M17 9q8-6 17-2t15 1l-6 12 6 9q-8 3-15 0t-17 2Z" fill="${color}"/>
      <path d="M20 11q6-4 13-1t11 1" stroke="#fff9fc" opacity=".8" fill="none"/>
      <circle cx="15" cy="7" r="4.5" fill="#ffba32"/>
    </g>
    ${done ? '<path d="m24 18 5 5 10-10" fill="none" stroke="#153522" stroke-width="4"/>' : active ? '<path d="M28 12v13l10-6z" fill="#102337"/>' : ''}
  </svg>`
}

const props = {
  coin:'<path fill="#f69712" d="M7 1h10v2h3v3h2v12h-2v3h-3v2H7v-2H4v-3H2V6h2V3h3z"/><path fill="#ffed52" d="M7 3h9v2h3v14h-3v2H7v-2H5V5h2z"/><path d="M10 6h4v12h-4z" fill="#ffae00"/><path d="M7 5h3v5H7z" fill="white" stroke="none"/>',
  arrow:'<path fill="#64ffc1" d="M1 8h11V2l11 10-11 10v-6H1z"/>',
  slime:'<path fill="#56cfff" d="M1 21v-8h2V9h3V6h12v3h3v4h2v8z"/><path fill="#122245" d="M6 12h2v4H6zm6 0h2v4h-2z"/><path stroke="white" d="M8 9h6"/>',
  spikes:'<path fill="#dce8f8" d="M0 22 4 9l4 13L12 7l4 15 4-13 4 13Z"/>',
  platform:'<path fill="#92502c" d="M0 11h24v7H0z"/><path fill="#8de042" d="M0 8h24v5H0z"/>',
  boss:'<path fill="#b04cff" d="M1 21V4l6 5h10l6-5v17Z"/><path d="m4 13 5 2m6 0 5-2" stroke="#ffed52" stroke-width="3"/>'
}
export function scene(world, prop, success=false) {
  const item = prop === 'flag' ? flag(true, success) : `<svg class="prop ${prop}" viewBox="0 0 24 24" stroke="#3a1936">${props[prop]}</svg>`
  return `<div class="scene w${world} ${success?'win':''}" aria-hidden="true"><img src="assets/${success?'jump':'fox'}.webp" alt="">${item}</div>`
}
