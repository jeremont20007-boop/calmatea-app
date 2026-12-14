# Arma el zip de CalmaTEA para Cloudflare Pages con las claves reales de Supabase.
# Uso: powershell -File _proyecto\armar_zip.ps1 -Url https://xxxx.supabase.co -Anon eyJ...
param([Parameter(Mandatory)][string]$Url, [Parameter(Mandatory)][string]$Anon)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$env:NEXT_PUBLIC_SUPABASE_URL = $Url
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY = $Anon
npm run build
if ($LASTEXITCODE) { throw 'Falló el build' }
$zip = "_proyecto\calmatea-cloudflare.zip"
Compress-Archive -Path out\* -DestinationPath $zip -Force
"Listo: $zip ($([math]::Round((Get-Item $zip).Length/1MB,1)) MB)"
