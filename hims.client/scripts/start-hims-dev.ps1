$ErrorActionPreference = "Stop"

$scriptsPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$clientPath = Split-Path -Parent $scriptsPath
$repoRoot = Split-Path -Parent $clientPath
$serverPath = Join-Path $repoRoot "HIMS.Server"

$backendUrl = "http://localhost:5206"
$frontendUrl = "http://localhost:64809"

Write-Host "Starting HIMS backend..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$serverPath'; dotnet run --launch-profile http"
)

Start-Sleep -Seconds 3

Write-Host "Starting HIMS React dev server..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$clientPath'; npm run dev"
)

Start-Sleep -Seconds 8

Write-Host "Opening React app in browser..."
Start-Process $frontendUrl

Write-Host ""
Write-Host "Frontend: $frontendUrl"
Write-Host "Backend:  $backendUrl"
