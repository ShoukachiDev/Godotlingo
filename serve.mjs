import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain'}
export const server = createServer(async(req,res)=>{
  let path = new URL(req.url,'http://localhost').pathname.replace(/^\/godotlingo\//,'/')
  if(path==='/') path='/index.html'
  try {
    if(!/^\/(assets\/)?[a-zA-Z0-9.-]+$/.test(path) || !mime[extname(path)]) throw Error()
    const file = await readFile(new URL('./docs'+path,import.meta.url))
    res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-cache'})
    res.end(file)
  } catch {res.writeHead(404).end()}
}).listen(process.env.PORT||4173,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/godotlingo/'))
