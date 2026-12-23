use std::sync::Mutex;
use tauri_plugin_updater::UpdaterExt;

pub type Pending = Mutex<Option<tauri_plugin_updater::Update>>;

#[tauri::command]
pub async fn check_update(
    app: tauri::AppHandle,
    pending: tauri::State<'_, Pending>,
) -> Result<Option<serde_json::Value>, String> {
    let key = option_env!("DULCEANA_PUBLIC_KEY").unwrap_or("").trim();
    let repo = "sebacolladott/dulceana";
    if key.is_empty() {
        return Err("Esta compilación todavía no tiene configuradas las actualizaciones.".into());
    }
    let url = format!("https://github.com/{repo}/releases/latest/download/latest.json");
    let updater = app
        .updater_builder()
        .pubkey(key)
        .endpoints(vec![url.parse().map_err(|_| "Dirección inválida")?])
        .and_then(|builder| builder.build())
        .map_err(|e| e.to_string())?;
    let update = updater
        .check()
        .await
        .map_err(|_| "No se pudo consultar GitHub. Revisá la conexión o intentá más tarde.")?;
    let info = update.as_ref().map(|u| serde_json::json!({
        "version": u.version, "notes": u.body, "history": format!("https://github.com/{repo}/releases")
    }));
    *pending.lock().map_err(|_| "Error interno")? = update;
    Ok(info)
}

#[tauri::command]
pub async fn install_update(
    app: tauri::AppHandle,
    pending: tauri::State<'_, Pending>,
    version: String,
    progress: tauri::ipc::Channel<i32>,
) -> Result<(), String> {
    let update = pending
        .lock()
        .map_err(|_| "Error interno")?
        .take()
        .filter(|u| u.version == version)
        .ok_or("Volvé a buscar actualizaciones.")?;
    let mut bytes = 0u64;
    let mut last = 0;
    update
        .download_and_install(
            |size, total| {
                bytes += size as u64;
                if let Some(total) = total.filter(|n| *n > 0) {
                    let pct = (100 * bytes / total).min(100) as i32;
                    if pct != last {
                        last = pct;
                        let _ = progress.send(pct);
                    }
                }
            },
            || {
                let _ = progress.send(-1);
            },
        )
        .await
        .map_err(|e| format!("No se pudo actualizar. {e}"))?;
    app.restart()
}
