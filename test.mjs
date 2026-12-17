import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, webkit } from 'playwright'
import { checkWriting } from './docs/answers.js'
import { catalog, arrangeLesson } from './docs/catalog.js'
import { readdir } from 'node:fs/promises'

for (const c of catalog) {
  const oldCount=c.id==='platformer'?72:45
  for (const [i,l] of c.lessons.entries()) {
    assert.ok(l.ids.includes(oldCount+i))
    assert.equal(l.tasks.filter(t=>t.type==='write').length,1+l.tier+Number(c.questions[oldCount+i].task.type==='write'))
    const replay=arrangeLesson(l.ids,c.questions)
    assert.notDeepEqual(replay,l.ids)
    for(const list of [l.ids,replay]) {
      assert.deepEqual([...list].sort(),[...l.ids].sort())
      const types=list.map(id=>c.questions[id].task.type||'choice')
      assert.ok(types.every((type,j)=>type!==types[j-1]))
    }
    for (const t of l.tasks.filter(t=>t.type==='write')) {
      for(const solution of [t.code,...t.alternatives]) assert.equal(checkWriting(solution,t),'',solution)
      assert.ok(checkWriting(t.code+'\npass',t))
      if(t.code.includes(':\n')) assert.match(checkWriting(t.code.replace(/\n    /g,'\n'),t),/Einrückung/)
      assert.equal(checkWriting(t.code.replaceAll('    ','\t'),t),'')
    }
  }
  assert.deepEqual(c.lessons.flatMap(l=>l.ids).sort((a,b)=>a-b),c.ids)
}
const nested=catalog[0].lessons[10].tasks.find(t=>t.type==='write' && t.code.startsWith('match'))
assert.match(checkWriting(nested.code.replace('        ','    '),nested),/Einrückung/)
const lap=catalog[3].lessons[7].tasks.find(t=>t.code.startsWith('func elapsed'))
assert.ok(checkWriting(lap.code.replace('1000.0','1000'),lap))
const coins=catalog[0].questions[74].task
assert.equal(checkWriting('body.coins=body.coins+3.0; # Bonus',coins),'')
assert.ok(checkWriting('body.coins + = 3',coins))
assert.ok(checkWriting('body.Coins += 3',coins))
assert.ok(checkWriting('body.coins += 30',coins))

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
  await page.locator('.setup summary').click()
  assert.equal(await page.locator('.setup p').innerText(),catalog[0].lessons[0].intro)
  await click('solve')
  await click('help')
  assert.equal(await page.locator('dialog code').count(),1)
  await click('dismiss')
  await select('const')
  await click('submit')
  assert.equal(await page.locator('.wrong h1').innerText(),'Fast!')
  await click('exit')
  await click('train')
  await click('review')
  await click('solve')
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
  assert.equal(await page.locator('.taskHead span').last().innerText(),'2/6')
  const testCourse = async(c,skipFirst=false)=>{
    for(const [position,index] of c.order.entries()){
      const l=c.lessons[index]
      for(const [j,t] of l.tasks.entries()){
        if(skipFirst && index===0 && j===0) continue
        assert.equal(await page.locator('.intro h1').innerText(),l.title)
        assert.equal(await page.locator('.intro > p').textContent(),t.learn)
        assert.ok(t.learn.length>30 && t.example && !t.example.includes('§'))
        if (t.type==='write' && l.tier>0) {
          assert.equal(await page.locator('.intro .example[open]').count(),0)
          assert.equal(await page.locator('.intro .example code').count(),1)
        }
        if (!t.type) assert.equal(new Set(t.options).size,3)
        await checkLayout('intro-'+c.id+'-'+index+'-'+j)
        await click('solve')
        assert.equal(await page.locator('mark').count(),Number(t.code.includes('§')))
        if (t.type) assert.ok(await page.locator('[data-action=submit]').isDisabled())
        if (t.type==='order') {
          const order=await page.locator('.grip code').allTextContents()
          assert.notEqual(order.join('\n'),t.code)
          for (const [pos,line] of t.code.split('\n').entries()) {
            const from=order.indexOf(line,pos)
            assert.ok(from>=pos)
            for (let k=from;k>pos;k--) await click('up:'+k)
            order.splice(pos,0,order.splice(from,1)[0])
          }
        } else if (t.type==='bug') {
          assert.notEqual(t.code.split('\n')[t.line-1],t.fix)
          await click('line:'+t.line)
        } else if (t.type==='write') {
          await page.fill('#draft',t.code)
        } else await select(t.options[0])
        await checkLayout('task-'+c.id+'-'+index+'-'+j)
        await click('submit')
        assert.equal(await page.locator('.good h1').innerText(),'Richtig!')
        if(!t.type && !t.code.includes('§')) assert.equal(await page.locator('.solution').innerText(),t.options[0])
        await click('submit')
      }
      if(position<c.order.length-1) await click('continue')
    }
    assert.equal(await page.locator('h1').innerText(),'Kurs geschafft!')
    await page.reload()
    await status()
    assert.equal(await page.locator('.mapHead h1').innerText(),c.title)
    await click('train')
    assert.equal(await page.locator('.stats b').innerText(),c.ids.length+' von '+c.ids.length+' Aufgaben')
    assert.equal(await page.locator('[data-action=review]').count(),0)
    console.log(c.title,c.ids.length,'OK')
  }
  await testCourse(catalog[0],true)
  for(const type of ['bug','order','write']) {
    await click('drill:'+type)
    await click('solve')
    const widget={bug:'.fault',order:'.grip',write:'#draft'}[type]
    await page.locator(widget).first().waitFor()
    await click('exit')
  }
  // Target specific old IDs for retry checks, regardless of lesson order.
  async function reviewTask(index) {
    await page.evaluate(id=>{
      const key='godotlingo.platformer.v1'
      const state=JSON.parse(localStorage.getItem(key))
      localStorage.setItem(key,JSON.stringify({...state,review:[id]}))
    },72+index)
    await page.reload()
    await status()
    await click('train')
    await click('review')
    await click('solve')
  }
  await reviewTask(1)
  await click('line:2')
  await click('submit')
  assert.equal(await page.locator('aside').evaluate(el=>getComputedStyle(el).position),'static')
  await click('exit')
  await click('review')
  await click('solve')
  await click('line:3')
  await click('submit')
  assert.match(await page.locator('.good code').textContent(),/velocity.y = -power/)
  await click('exit')
  await reviewTask(2)
  await page.fill('#draft','</textarea><img id=unsafe>')
  await click('submit')
  assert.equal(await page.locator('#unsafe').count(),0)
  assert.equal(await page.inputValue('#draft'),'</textarea><img id=unsafe>')
  await page.locator('aside summary').click()
  assert.match(await page.locator('aside code').textContent(),/body.coins \+= 3/)
  await page.fill('#draft','body.coins ')
  await click('insert:2')
  await page.keyboard.type(' body.coins + 3')
  await click('submit')
  await page.locator('.good').waitFor()
  await click('exit')
  await reviewTask(11)
  await page.fill('#draft','if hp <= 0:')
  await page.keyboard.press('Enter')
  assert.equal(await page.inputValue('#draft'),'if hp <= 0:\n    ')
  await page.keyboard.type('defeated.emit()')
  await click('submit')
  await page.locator('.good').waitFor()
  await click('exit')
  await click('mix')
  await click('solve')
  await click('exit')
  await click('repeat:8')
  await click('solve')
  await click('exit')
  await click('courses')
  await click('course:fps')
  await click('start')
  await click('solve')
  await select('Camera2D')
  await click('submit')
  await click('exit')
  await click('courses')
  await click('course:platformer')
  await click('train')
  assert.equal(await page.locator('[data-action=review]').count(),0)
  assert.equal(await page.locator('.stats b').innerText(),'168 von 168 Aufgaben')
  for (const c of catalog.slice(1)) {
    await click('courses')
    await click('course:'+c.id)
    await click('train')
    assert.equal(await page.locator('[data-action=review]').count(),Number(c.id==='fps'))
    assert.equal(await page.locator('.stats b').innerText(),'0 von 117 Aufgaben')
    await click('map')
    for (const tier of [2,1,0]) {
      await click('levels')
      await click('tier:'+tier)
      await checkLayout(c.id+tier)
      await click('chapter:1')
      await checkLayout('practice-'+c.id+tier)
      await click('chapter:0')
    }
    await click('start')
    await testCourse(c)
  }
  assert.deepEqual(errors,[])
  console.log('All 870 tasks, local progress, feedback, review, all worlds and practice OK')
} finally {
  server.close()
  await browser.close()
}
