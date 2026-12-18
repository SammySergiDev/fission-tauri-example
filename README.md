# Chroma · Fission for Tauri

Build a collection of color palettes and inspect one successful action in
[Fission](https://fission.gg). Try this Tauri 2 app without a key or an account.

![Chroma Tauri window showing a saved palette and its local Fission event](preview.png)

## Run locally

Use Node.js 22.12 or newer and npm. Install [Tauri’s prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS and current stable Rust (1.92 or newer). The first run downloads and builds the Rust dependencies.
The lockfiles pin [`@fissiongg/sdk` 0.3.2](https://www.npmjs.com/package/@fissiongg/sdk/v/0.3.2)
and [`tauri-plugin-fission` 0.1.2](https://crates.io/crates/tauri-plugin-fission/0.1.2).

Start in a terminal with `FISSION_SEND_DEV` unset.

```sh
git clone https://github.com/SammySergiDev/fission-tauri-example.git
cd fission-tauri-example
npm ci
npm start
```

Use the arrow keys to browse. Click a swatch to copy its hex code, choose
**Save palette**, then open **Saved**. Your collection stays on your device.

The Fission panel shows `palette.saved` once the local write succeeds.
In **Local preview**, the webview previews the event. The Rust plugin stays off.
No analytics leave your device. Failed saves, removals and color copies
never trigger `palette.saved`.

## Check the integration offline

Once dependencies are installed, these checks send no analytics.

- `npm run doctor` checks SDK installation and local recording. Look for
  `installed: true`, `offline: true` and `runtime: "tauri"`.
  `liveVerified: false` is expected.
- `npm test` runs the build and doctor. It exercises opt-in, tracking and withdrawal through a local IPC mock and runs `cargo check --locked` for the native app.

## Send a save to a development app

**Only do this with permission.** Real events count toward usage. Use a
[separate development app](https://docs.fission.gg/quickstart/#before-you-start)
and a fresh desktop profile. Chroma remembers consent on that profile.

1. Close Chroma. Supply the development app’s SDK key as `FISSION_API_KEY`
   through your local environment. Keep keys out of source files, shell
   history, screenshots and prompts. Never give the app a read token.
2. Run `FISSION_SEND_DEV=1 npm start`. In PowerShell, set
   `$env:FISSION_SEND_DEV = '1'` before `npm start`. On a fresh profile,
   **Analytics off** means the app is waiting for consent.
3. Open [Events](https://app.fission.gg/app/events) for that app and select
   **Live**. In Chroma, check **Share saves**, then save a new palette.
4. Wait for the batch. In event history, open `palette.saved` and check
   `runtime: "tauri"` and `colors: 5`. Copy **Reference → Event id**
   to verify this exact save. The local panel alone can’t confirm delivery.
5. Uncheck **Share saves**, save another palette and confirm no new save
   arrives. Close the app and clear both environment variables. A fresh
   terminal with the flag unset restores local preview.

## Follow the five setup checks

Open [Onboarding](https://app.fission.gg/app/onboarding) for the same app.
Look for **SDK installed**, **Runtime detected**, **Event received**,
**Event visible in reports** and **First dashboard populated**. Processing
can take a moment. [Check the existing event](https://docs.fission.gg/guide/first-event#setup-progress)
before resending.

### Optional read-only agent

Connect [Fission MCP](https://docs.fission.gg/guide/mcp#connect-with-oauth)
at `https://app.fission.gg/mcp`. Access covers every app in the approved
organization. Reports can reach the agent’s model provider. Sign in and approve
only an organization whose reports you can share. Give the agent the event
UUID from **Reference**, then ask it to do this.

> List my apps with `analytics_list_apps` and let me choose one. Use its
> public `appId` and the supplied `eventId` with `analytics_verify_setup`.
> Show all five checks and the detected runtime. Don’t send any events.

A pending check can be repeated with the same IDs. To check the CLI separately,
[review the optional development command](https://docs.fission.gg/guide/first-event#development-check)
first. `--send-development-event` requires permission and sends two additional
events, a session start and `fission.setup_verified`. Its returned `eventId`
identifies the synthetic event. Use the UUID from `palette.saved` for Chroma.

## Use this pattern

```ts
sdk().track('palette.saved', { runtime: 'tauri', colors: 5 })
```

- [Rust entry point](src-tauri/src/main.rs) registers the plugin only with the development flag and SDK key. Rust owns consent, the queue and the session.
- [Window permissions](src-tauri/capabilities/default.json) grant the three plugin calls used by the [webview adapter](src/analytics.ts).
- [Save handler](src/main.ts) tracks after [local storage](src/palettes.ts)
  succeeds. Replace this step with a real success in your app.

Fission also manages sessions, an installation ID, version and device metadata.
Chroma never sends palette names, hex codes or clipboard contents. Crash
capture stays off and the app never calls `identify`.

[Tauri quickstart](https://docs.fission.gg/quickstart/tauri) ·
[Electron version](https://github.com/SammySergiDev/fission-electron-example) ·
[MIT license](LICENSE)

Distributed by A.C.N. 699 749 570 PTY LTD.
