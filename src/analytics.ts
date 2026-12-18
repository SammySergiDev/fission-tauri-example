import { createTauriAnalytics } from '@fissiongg/sdk/tauri'
import { invoke } from '@tauri-apps/api/core'
import type { Analytics, Mode } from './types.js'

// The app key, consent file, identity and event queue live in Rust.
const mode = () => invoke<Mode>('analytics_mode')
let client: ReturnType<typeof createTauriAnalytics> | undefined
const sdk = () => client ??= createTauriAnalytics({})

export const analytics: Analytics = {
  mode,
  allow: async (enabled) => {
    if (await mode() === 'preview') return 'preview'
    sdk().setConsent({ analytics: enabled ? 'granted' : 'denied' })
    // Calls are ordered. Wait for the consent change before reading back the Rust state.
    await sdk().sessionId()
    const updated = await mode()
    if (updated !== (enabled ? 'on' : 'off')) throw new Error('Consent could not be saved.')
    return updated
  },
  saved: async () => {
    const current = await mode()
    if (current !== 'on') return current
    sdk().track('palette.saved', { runtime: 'tauri', colors: 5 })
    return 'tracked'
  },
}
