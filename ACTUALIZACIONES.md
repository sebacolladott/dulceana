# Publicación para Windows x64

La clave pública de esta instalación está fijada en .github/workflows/publicar.yml. Conservá el mismo par de claves para todas las versiones. Nunca publiques la carpeta .firma.local ni los secretos.

## Firma en la PC original

Con la misma cuenta de Windows, incrementá version en src-tauri/tauri.conf.json y editá NOVEDADES.md. Ejecutá .\\Compilar.ps1 desde PowerShell. Usa la clave privada cifrada y la contraseña protegida por Windows de .firma.local. Respaldá la clave y la contraseña en un gestor seguro antes de reinstalar Windows. La protección DPAPI depende del perfil original.

Para publicar con GitHub CLI autenticado en esta PC, ejecutá en PowerShell:

    $env:DULCEANA_RELEASES = 'sebacolladott/dulceana'
    node publicar.mjs

También podés adjuntar manualmente el EXE y su .sig de src-tauri/target/release/bundle/nsis junto con latest.json a la versión correspondiente en GitHub Releases. Conservá los nombres originales y la etiqueta v seguida de la versión.

## Firma opcional en GitHub Actions

Solo si querés firmar en GitHub, configurá los secretos TAURI_SIGNING_PRIVATE_KEY (contenido de dulceana.key) y TAURI_SIGNING_PRIVATE_KEY_PASSWORD (contraseña original). Después subí una etiqueta como v0.1.1 que coincida con la versión. El flujo compila y publica usando el token temporal de Actions.

Instalá el primer EXE manualmente. Para probar la actualización se necesita una segunda versión superior. Guardá el trabajo antes de instalar.
