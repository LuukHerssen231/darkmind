# DARKMIND Vision MCP — persistence installer
# Registers a Windows Scheduled Task that launches the MCP server at every user logon,
# so it keeps running independently of VS Code and survives reboots.
# Run once (PowerShell):  powershell -ExecutionPolicy Bypass -File install-persistence.ps1

$ErrorActionPreference = 'Stop'

$taskName = 'DARKMIND Vision MCP'
$baseDir = 'D:\AI_Projects\DARKMIND\DARKMIND_MAIN\vision-mcp\darkmind-vision-mcp'
$wrapper = Join-Path $baseDir 'start-server.bat'

if (-not (Test-Path $wrapper)) {
    throw "Wrapper script not found: $wrapper"
}

# Launch the auto-restart wrapper at each interactive logon
$action = New-ScheduledTaskAction -Execute $wrapper -WorkingDirectory $baseDir

# Trigger: at user logon (starts after reboot, without VS Code)
$trigger = New-ScheduledTaskTrigger -AtLogOn

# Settings: start on battery, don't stop on battery, retry on failure
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -StartWhenAvailable `
    -RestartCount 3 `
    -RestartInterval (New-TimeSpan -Minutes 1) `
    -DisallowHardTerminate `
    -WakeToRun:$false

# Run as current user, highest level (needed for clipboard access via PowerShell)
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -RunLevel Highest | Out-Null

Write-Host "Scheduled task '$taskName' registered successfully."
Write-Host "It will launch $wrapper at each logon; the wrapper auto-restarts the server on crash."
Write-Host "Server will listen on http://127.0.0.1:8083/mcp"
