import { useEffect, useRef, useState } from "react";
import { Channel, invoke, isTauri } from "@tauri-apps/api/core";
import { getVersion } from "@tauri-apps/api/app";
import { openUrl } from "@tauri-apps/plugin-opener";
import "./Updater.css";

export default function Updater() {
  const [version, setVersion] = useState("");
  const [update, setUpdate] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(null);
  const dialog = useRef(null);

  async function check(manual) {
    setBusy(true);
    setMessage(manual ? "Buscando…" : "");
    try {
      const result = await invoke("check_update");
      setUpdate(result);
      if (result || manual) {
        setMessage(result ? "" : "Ya tenés la última versión.");
        dialog.current.showModal();
      }
    } catch (error) {
      if (manual) {
        setMessage(String(error));
        dialog.current.showModal();
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!isTauri()) return;
    getVersion().then(setVersion);
    const timer = setTimeout(() => check(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  async function install() {
    setBusy(true);
    setMessage("Descargando…");
    const progress = new Channel();
    progress.onmessage = value => {
      setPercent(value);
      setMessage(value < 0 ? "Verificando e instalando…" : "Descargando " + value + "%");
    };
    try {
      await invoke("install_update", { version: update.version, progress });
    } catch (error) {
      setMessage(String(error));
      setPercent(null);
      setUpdate(null);
      setBusy(false);
    }
  }

  if (!isTauri()) return null;
  return <aside className="updates">
    <button disabled={busy} onClick={() => check(true)}>
      v{version} · {busy ? "Actualizando…" : "Buscar actualizaciones"}
    </button>
    <dialog ref={dialog} aria-labelledby="update-title"
      onCancel={e => { if (busy) e.preventDefault(); }}>
      <strong>DULCE ANA · v{version}</strong>
      <h2 id="update-title">{update ? "Nueva versión " + update.version : "Actualizaciones"}</h2>
      {update && <>
        <p>{update.notes}</p>
        <button disabled={busy} onClick={() => openUrl(update.history)}>Ver historial</button>
        <p>Guardá tu trabajo antes de instalar. La aplicación se reiniciará.</p>
      </>}
      <p role="status">{message}</p>
      {busy && <progress max="100" value={percent > 0 ? percent : undefined} />}
      <footer>
        <button disabled={busy} onClick={() => dialog.current.close()}>{update ? "Más tarde" : "Cerrar"}</button>
        {update && <button disabled={busy} onClick={install}>Actualizar ahora</button>}
      </footer>
    </dialog>
  </aside>;
}
