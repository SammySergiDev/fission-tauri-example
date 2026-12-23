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
    // A failed save stops collection now, but an older choice may still be on disk.
    // Send the full choice so a retry replaces it, and never report it as saved.
    const saved = await sdk().saveConsent({
      analytics: enabled ? 'granted' : 'denied', identify: 'denied', diagnostics: 'denied',
    })
    if (!saved) throw new Error('Consent could not be saved.')
    return mode()
  },
  saved: async () => {
    const current = await mode()
    if (current !== 'on') return current
    sdk().track('palette.saved', { runtime: 'tauri', colors: 5 })
    return 'tracked'
  },
}
