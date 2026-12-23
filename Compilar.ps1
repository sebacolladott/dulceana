$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$dir = Join-Path $PSScriptRoot '.firma.local'
$env:DULCEANA_RELEASES = 'sebacolladott/dulceana'
$env:DULCEANA_PUBLIC_KEY = (Get-Content "$dir/dulceana.key.pub" -Raw).Trim()
$env:TAURI_SIGNING_PRIVATE_KEY = (Get-Content "$dir/dulceana.key" -Raw).Trim()
$secure = Get-Content "$dir/password.dpapi" | ConvertTo-SecureString
try {
    $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = [Net.NetworkCredential]::new('', $secure).Password
    npm.cmd run tauri build -- --bundles nsis --config src-tauri/release.json
    if ($LASTEXITCODE) { throw "Falló la compilación" }
} finally {
    Remove-Item Env:TAURI_SIGNING_PRIVATE_KEY,Env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD -ErrorAction SilentlyContinue
}
node publicar.mjs --solo-manifiesto
if ($LASTEXITCODE) { throw "Falló el manifiesto" }
