# Actualizaciones de Dulce Ana para Windows x64

1. El código y los instaladores se alojan en sebacolladott/dulceana. GitHub Actions usa el token temporal del repositorio para publicar.
2. Con Node 24 y acceso a npm, ejecutá npm install y después npm run tauri signer generate -- -w "$HOME/dulceana.key". Elegí una contraseña y respaldá ambos archivos y la contraseña fuera del proyecto. Conservá siempre el mismo par de claves.
3. En el repositorio, Settings > Secrets and variables > Actions, creá la variable DULCEANA_PUBLIC_KEY (contenido de dulceana.key.pub). Como secretos agregá TAURI_SIGNING_PRIVATE_KEY (contenido de dulceana.key) y TAURI_SIGNING_PRIVATE_KEY_PASSWORD. Nunca subas la clave privada al código.
4. Ejecutá Publicar Dulce Ana desde Actions para la primera versión. Instalá el EXE publicado en cada PC una vez. Las compilaciones locales sin DULCEANA_PUBLIC_KEY no buscan actualizaciones.
5. Para cada nueva versión incrementá version en src-tauri/tauri.conf.json, editá NOVEDADES.md y subí los cambios y la etiqueta correspondiente, por ejemplo v0.1.1. El flujo publica el instalador, firma y latest.json. No reutilices etiquetas ni publiques versiones anteriores.
6. Probá primero en una PC con la versión anterior. Verificá Más tarde, buscar manualmente, actualizar y confirmar la nueva versión al reiniciar. Guardá el trabajo antes de instalar. El historial se abre desde el aviso de versión nueva.
