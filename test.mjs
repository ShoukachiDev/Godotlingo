import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, webkit } from 'playwright'
import { lessons } from './docs/course.js'
import { catalog } from './docs/catalog.js'
import { readdir } from 'node:fs/promises'

process.env.PORT='0'
const {server} = await import('./serve.mjs')
await once(server, 'listening')
const url = 'http://127.0.0.1:'+server.address().port+'/godotlingo/'
const browser = process.argv[2]==='edge' ? await chromium.launch({channel:'msedge'}) : await webkit.launch()
const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const errors = []
context.on('weberror', err=>errors.push(err.error()))
try {
  const page = await context.newPage()
  page.setDefaultTimeout(7500)
  const click = value=>page.locator('[data-action="'+value+'"]:visible').first().click()
  const select = answer=>page.getByRole('button',{name:answer,exact:true}).click()
  const status = ()=>page.locator('.cloud.ready').waitFor({state:'attached'})
  async function checkLayout(name) {
    const overflow = await page.evaluate(()=>[...document.querySelectorAll('button,.line,mark')].filter(el=>el.getBoundingClientRect().right>innerWidth+1 || el.scrollWidth>el.clientWidth+1).map(el=>el.textContent))
    assert.deepEqual(overflow,[],name)
    if(process.env.SHOTS) await page.screenshot({path:'.test/'+name+'.png',fullPage:true})
  }
  await page.goto(url)
  await status()
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>document.fonts.ready))
  const cached = await page.evaluate(async()=>{
    const names = await caches.keys()
    const files = await (await caches.open(names[0])).keys()
    const images = files.filter(r=>/webp|png/.test(r.url))
    await Promise.all(images.map(r=>{const img=new Image();img.src=r.url;return img.decode()}))
    return files.map(r=>r.url.slice(location.href.length))
  })
  const files = await readdir('docs',{recursive:true,withFileTypes:true})
  const expected = files.filter(f=>f.isFile() && f.name!=='sw.js').map(f=>f.name)
  assert.deepEqual(cached.map(name=>name.split('/').pop()).sort(),expected.sort())
  await click('start')
  await click('help')
  await click('dismiss')
  await select('const')
  await click('submit')
  assert.equal(await page.locator('.wrong h1').innerText(),'Fast!')
  await click('exit')
  await click('train')
  await click('review')
  await select('var')
  await click('submit')
  await click('submit')
  await click('train')
  assert.equal(await page.locator('[data-action=review]').count(),0)
  await click('map')
  server.closeAllConnections()
  await new Promise(resolve=>server.close(resolve))
  await page.goto('about:blank')
  const response = await page.goto(url)
  assert.ok(response.fromServiceWorker())
  await status()
  await page.reload()
  await status()
  console.log('Offline navigation and refresh with server stopped OK')
  await page.addStyleTag({content:':root{--top:47px;--bottom:34px}'})
  await checkLayout('home')
  await click('courses')
  await checkLayout('kurs')
  await click('offline')
  assert.equal(await page.locator('#modal-title').innerText(),'Offline bereit')
  await click('dismiss')
  await click('map')
  for(const [w,width,height] of [[1,390,844],[2,390,844],[1,320,640],[2,375,667],[0,390,844]]) {
    await page.setViewportSize({width,height})
    await click('levels')
    await page.locator('dialog [data-action="tier:'+w+'"]').click()
    await checkLayout('world'+w+'-'+width)
  }
  await click('start')
  assert.equal(await page.locator('.taskHead span').last().innerText(),'2/3')
  for(const [i,l] of lessons.entries()) {
    for(const [j,t] of l.tasks.entries()) {
      if(!i&&!j) continue
      assert.equal(await page.locator('h1').innerText(),l.title)
      assert.equal(t.code.split('§').length,2)
      await select(t.options[0])
      await checkLayout('task'+i+'-'+j)
      await click('submit')
      assert.equal(await page.locator('.good h1').innerText(),'Richtig!')
      await click('submit')
    }
    await checkLayout('finish'+i)
    if(i<11) await click('continue')
  }
  assert.equal(await page.locator('h1').innerText(),'Kurs geschafft!')
  await page.reload()
  await status()
  await click('train')
  await checkLayout('practice')
  assert.equal(await page.locator('.stats b').innerText(),'36 von 36 Aufgaben')
  await click('mix')
  await click('exit')
  await click('repeat:8')
  await click('exit')
  // Change courses offline. An unfinished task and its error must stay with FPS.
  await click('courses')
  await click('course:fps')
  await click('start')
  await select('Camera2D')
  await click('submit')
  await click('exit')
  await click('courses')
  await click('course:platformer')
  await click('train')
  assert.equal(await page.locator('[data-action=review]').count(),0)
  assert.equal(await page.locator('.stats b').innerText(),'36 von 36 Aufgaben')
  for (const c of catalog.slice(1)) {
    await click('courses')
    await click('course:'+c.id)
    await click('train')
    assert.equal(await page.locator('[data-action=review]').count(),Number(c.id==='fps'))
    assert.equal(await page.locator('.stats b').innerText(),'0 von 18 Aufgaben')
    await click('map')
    for (const tier of [2,1,0]) {
      await click('levels')
      await click('tier:'+tier)
      await checkLayout(c.id+tier)
    }
    await click('start')
    for (const [index,l] of c.lessons.entries()) {
      for (const [j,t] of l.tasks.entries()) {
        assert.equal(await page.locator('h1').innerText(),l.title)
        assert.equal(new Set(t.options).size,3)
        assert.equal(await page.locator('mark').count(),1)
        await select(t.options[0])
        await checkLayout(c.id+'-'+index+'-'+j)
        await click('submit')
        assert.equal(await page.locator('.good h1').innerText(),'Richtig!')
        await click('submit')
      }
      if (index<c.lessons.length-1) await click('continue')
    }
    assert.equal(await page.locator('h1').innerText(),'Kurs geschafft!')
    await page.reload()
    await status()
    assert.equal(await page.locator('.mapHead h1').innerText(),c.title)
    await click('train')
    assert.equal(await page.locator('.stats b').innerText(),'18 von 18 Aufgaben')
    assert.equal(await page.locator('[data-action=review]').count(),0)
    console.log(c.title,'OK')
  }
  assert.deepEqual(errors,[])
  console.log('All 144 tasks, local progress, feedback, review, all worlds and practice OK')
} finally {
  server.close()
  await browser.close()
}
