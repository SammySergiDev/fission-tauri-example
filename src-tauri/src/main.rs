#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{AppHandle, Manager};
use tauri_plugin_fission::{ConsentValue, Fission};

// Only expose whether analytics can run and whether the user has opted in.
#[tauri::command]
fn analytics_mode(app: AppHandle) -> &'static str {
    match app.try_state::<Fission>() {
        None => "preview",
        Some(client) if client.consent().analytics == ConsentValue::Granted => "on",
        Some(_) => "off",
    }
}

fn main() {
    let mut builder = tauri::Builder::default();
    if std::env::var("FISSION_SEND_DEV").as_deref() == Ok("1") {
        if let Ok(key) = std::env::var("FISSION_API_KEY") {
            let key = key.trim();
            if !key.is_empty() {
                builder = builder.plugin(
                    tauri_plugin_fission::Builder::new(key)
                        .require_consent()
                        .track_focus(false)
                        .capture_crashes(false)
                        .build(),
                );
            }
        }
    }

    builder
        .invoke_handler(tauri::generate_handler![analytics_mode])
        .run(tauri::generate_context!())
        .expect("Chroma could not open its desktop window");
}
