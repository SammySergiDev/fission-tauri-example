# Chroma · Fission for Tauri

Build a collection of color palettes and inspect one successful action in
[Fission](https://fission.gg). Try this Tauri 2 app without a key or an account.

![Chroma Tauri window showing a saved palette and its local Fission event](preview.png)

## Run locally

Use Node.js 22.12 or newer and npm. Install [Tauri’s prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS and current stable Rust (1.92 or newer). The first run downloads and builds the Rust dependencies.
The lockfiles pin [`@fissiongg/sdk` 0.5.2](https://www.npmjs.com/package/@fissiongg/sdk/v/0.5.2)
and [`tauri-plugin-fission` 0.3.1](https://crates.io/crates/tauri-plugin-fission/0.3.1).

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

## Send a save to Development

**Only do this with permission.** Real events count toward usage. Use
[your app’s SDK key](https://docs.fission.gg/quickstart/#before-you-start)
and a fresh desktop profile. Chroma remembers consent on that profile.
The plugin labels `tauri dev` runs for Development, so these events stay out of
your [Production reports](https://docs.fission.gg/guide/environments).

1. Close Chroma. In the terminal you’ll start it from, set the SDK key and
   the flag that allows sending. Copy the key from
   **Developers → SDK & Keys**. Keep it out of source files, screenshots and
   prompts. Never give the app a read token.

   **macOS or Linux**

   ```sh
   export FISSION_API_KEY="your SDK key"
   export FISSION_SEND_DEV=1
   ```

   **Windows PowerShell**

   ```powershell
   $env:FISSION_API_KEY = "your SDK key"
   $env:FISSION_SEND_DEV = "1"
   ```

   **Windows Command Prompt**

   ```bat
   set "FISSION_API_KEY=your SDK key"
   set "FISSION_SEND_DEV=1"
   ```

2. Run `npm start` in that terminal. Rust copies the key into the app when it
   **compiles**, so a new key triggers a rebuild. On a fresh profile,
   **Analytics off** means the app is waiting for consent. If the terminal says
   the key is missing or was rejected, set it again and restart.
3. In Chroma, check **Share saves**, then save a new palette.
4. Open [Events](https://app.fission.gg/app/events) for that app and select
   **Development**. Wait for the batch, reload history, open `palette.saved` and check
   `runtime: "tauri"` and `colors: 5`. Copy **Reference → Event id**
   to verify this exact save. The local panel alone can’t confirm delivery.
5. Uncheck **Share saves**, save another palette and confirm no new save
   arrives. Close the app and clear both environment variables. A fresh
   terminal with the flag unset restores local preview.

## Follow setup progress

Open [Setup](https://app.fission.gg/app/onboarding#setup-progress) for the
same app. It moves from **Waiting** to **Connected** once Fission stores an
event. Development events never make an app **Live**. That takes a completed
action from a released build. Processing can take a moment, so
[check the existing event](https://docs.fission.gg/guide/first-event#setup-progress)
before resending.

### Optional read-only agent

Connect [Fission MCP](https://docs.fission.gg/guide/mcp#connect-with-oauth)
at `https://app.fission.gg/mcp`. Access covers every app in the approved
organization. Reports can reach the agent’s model provider. Sign in and approve
only an organization whose reports you can share. Give the agent the event
UUID from **Reference**, then ask it to do this.

> List my apps with `analytics_list_apps` and let me choose one. Use its
> public `appId` and the supplied `eventId` with `analytics_verify_setup`.
> Show the setup stage, which environments have data and the detected
> runtime. Don’t send any events.

A pending check can be repeated with the same IDs. To check the CLI separately,
[review the optional development command](https://docs.fission.gg/guide/first-event#development-check)
first. `npx --no-install fission doctor --live --json` requires permission and
sends two additional events, a session start and `fission.setup_verified`. They
count toward usage but never appear in reports. Its returned `eventId`
identifies the synthetic event. Use the UUID from `palette.saved` for Chroma.

## Use this pattern

```ts
sdk().track('palette.saved', { runtime: 'tauri', colors: 5 })
```

- [Rust entry point](src-tauri/src/main.rs) copies the SDK key in at compile time and registers the plugin only with that key and the development flag. Rust owns consent, the queue and the session. The webview adapter reports a choice as saved only when `saveConsent` returns `true`, and otherwise asks for a retry.
- [Window permissions](src-tauri/capabilities/default.json) grant the two plugin calls used by the [webview adapter](src/analytics.ts).
- [Save handler](src/main.ts) tracks after [local storage](src/palettes.ts)
  succeeds. Replace this step with a real success in your app.

Fission also manages sessions, an installation ID, version and device metadata.
Once you opt in, it also counts fatal Rust panics, without the message or a
stack trace. Add `.capture_crashes(false)` in Rust to turn that off. Chroma never
sends palette names, hex codes or clipboard contents and never calls `identify`.

### Before you ship your own app

`FISSION_SEND_DEV` is for this example only. Unsetting it isn’t enough: the
app then skips the plugin and stays in **Local preview**.

1. In [`main.rs`](src-tauri/src/main.rs), remove the
   `if std::env::var("FISSION_SEND_DEV")` check around the plugin. Keep the key
   check inside it, so a build without a key leaves analytics off.
2. Keep `.require_consent()`. Nothing is sent until someone opts in.
3. Set `FISSION_API_KEY` wherever `tauri build` runs. Those builds report to
   Production, even with `--debug`.

Anyone can extract a key from a desktop app, so use only an SDK key.

[Tauri quickstart](https://docs.fission.gg/quickstart/tauri) ·
[Electron version](https://github.com/SammySergiDev/fission-electron-example) ·
[MIT license](LICENSE)

Distributed by A.C.N. 699 749 570 PTY LTD.
