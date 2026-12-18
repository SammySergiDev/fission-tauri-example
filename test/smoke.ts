import assert from 'node:assert/strict'
import { mockIPC, clearMocks } from '@tauri-apps/api/mocks'
import type { Mode } from '../src/types.js'

// Exercise the real webview SDK with local IPC. No network, account or key.
Object.defineProperty(globalThis, 'window', { value: {}, configurable: true })
Object.defineProperty(globalThis, 'isTauri', { value: true, configurable: true })
let mode: Mode = 'preview'
const events: unknown[] = []
mockIPC((command, payload) => {
  switch (command) {
    case 'analytics_mode': return mode
    case 'plugin:fission|session_id': return 'local'
    case 'plugin:fission|set_consent': {
      const { patch } = payload as { patch: { analytics: string } }
      mode = patch.analytics === 'granted' ? 'on' : 'off'
      return
    }
    case 'plugin:fission|track': events.push(payload); return
    default: throw new Error(`Unexpected command ${command}`)
  }
})

try {
  const { analytics } = await import('../src/analytics.ts')
  assert.equal(await analytics.saved(), 'preview')
  assert.equal(await analytics.allow(true), 'preview')
  mode = 'off'
  assert.equal(await analytics.saved(), 'off')
  assert.equal(await analytics.allow(true), 'on')
  assert.equal(await analytics.saved(), 'tracked')
  assert.equal(await analytics.allow(false), 'off')
  assert.equal(await analytics.saved(), 'off')
  assert.deepEqual(events, [{
    name: 'palette.saved',
    properties: { runtime: 'tauri', colors: 5 },
  }])
  console.log('Tauri preview, consent, tracking and withdrawal passed.')
} finally {
  clearMocks()
}
