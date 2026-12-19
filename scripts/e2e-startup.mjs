// После npm run build. Отдельное хранилище и локальные профили без изменения прокси Windows.
import { _electron as electron } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, mkdtempSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'

const data = mkdtempSync(join(tmpdir(), 'orbita-perf-'))
mkdirSync(join(data, 'data'))
const profiles = Array.from({ length: 89 }, (_, i) => ({
  id: 'p' + i, groupId: 'default', name: 'Test ' + i, createdAt: Date.now(),
  outbound: { type: 'socks', server: '127.0.0.1', server_port: 31999 }
}))
const settings = {
  hotkey: '', notifications: false, runAsAdmin: false, checkUpdates: false,
  connectMode: 'proxy', mixedPort: 32188, clashPort: 32189, routeMode: 'global'
}
writeFileSync(join(data, 'data', 'orbita.json'), JSON.stringify({ profiles, settings }))

const times = []
for (let i = 0; i < 5; i++) {
  const start = Date.now()
  const app = await electron.launch({ args: ['.', '--no-elevate'], env: { ...process.env, ORBITA_DATA: data } })
  try {
    const win = await app.firstWindow()
    const errors = []
    win.on('pageerror', e => errors.push(e.message))
    await win.waitForSelector('.dash', { timeout: 15000 })
    times.push(Date.now() - start)
    assert.deepEqual(errors, [])
    if (i !== 4) continue
    console.log('До главной, мс', times, 'медиана', [...times].sort((a,b) => a-b)[2])
    const call = (ch, ...args) => win.evaluate(([ch, args]) => window.orbita.call(ch, ...args), [ch, args])
    assert.equal((await call('state')).profiles.length, 89)
    const pages = ['dash', 'servers', 'empty', 'rules', 'stats', 'logs', 'settings', 'about']
    for (const [index, name] of pages.entries()) {
      await win.locator('.nav').nth(index).click()
      await win.waitForSelector('.page .' + name, { timeout: 5000 })
    }
    await call('connect')
    assert.equal((await call('state')).status.state, 'running')
    await win.locator('.nav').nth(2).click()
    await win.waitForSelector('.conns')
    await win.locator('.nav').nth(5).click()
    await win.waitForSelector('.log')
    await call('select', 'p1')
    assert.equal((await call('state')).status.profileId, 'p1')
    await call('disconnect')
    assert.equal((await call('state')).status.state, 'stopped')
    const batch = await call('logs:poll')
    assert.ok(batch.lines.length)
    assert.equal(await call('logs:poll', batch.revision), null)
    await call('logs:clear')
    assert.deepEqual((await call('logs:poll', batch.revision)).lines, [])
    await win.waitForSelector('.log-empty')
    assert.deepEqual(errors, [])
    console.log('8 разделов, подключение, смена профиля, отключение и журнал проверены')
  } finally {
    await app.close()
  }
}
