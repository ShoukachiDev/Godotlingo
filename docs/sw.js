// Increase this version when publishing a changed bundle.
const prefix = 'godotlingo:' + self.registration.scope + ':'
const version = prefix + '6'
const files = [
  'index.html', 'style.css', 'app.js', 'art.js', 'course.js', 'manifest.webmanifest',
  'language.js', 'english.js',
  'catalog.js','genres.js','guides.js','projects.js','challenges.js','answers.js','exercises.js',
  ...['fps','rpg','racing','survival','tower','space'].flatMap(id=>[
    'assets/'+id+'-map.webp','assets/'+id+'-scene.webp'
  ]),
  ...['nunito.woff2','OFL.txt','icon180.png','icon192.png','icon512.png',
      'map0.webp','map1.webp','map2.webp','scene0.webp','scene1.webp','scene2.webp',
      'back.webp','jump.webp','fox.webp','face.webp'].map(file=>'assets/'+file)
]
const urls = files.map(file=>new URL(file,self.registration.scope).href)
async function fill() {
  const cache = await caches.open(version)
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
}
self.addEventListener('install', event=>event.waitUntil(fill()))
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  for (const name of await caches.keys()) {
    if(name.startsWith(prefix) && name!==version) await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('message', event=>{
  if(event.data!=='check') return
  event.waitUntil((async()=>{
    try {
      const cache = await caches.open(version)
      const keys = new Set((await cache.keys()).map(req=>req.url))
      if (urls.some(url=>!keys.has(url))) await fill()
      event.ports[0].postMessage(true)
    } catch { event.ports[0].postMessage(false) }
  })())
})
self.addEventListener('fetch', event=>{
  if(event.request.method!=='GET') return
  const url = new URL(event.request.url)
  url.search = ''
  if(url.href===self.registration.scope) url.pathname+='index.html'
  if(!urls.includes(url.href)) return
  event.respondWith((async()=>{
    const cache = await caches.open(version)
    return (await cache.match(url.href)) || fetch(event.request)
  })())
})
