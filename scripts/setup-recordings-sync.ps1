param([switch]$Enable)
$ErrorActionPreference = 'Stop'
$directory = Join-Path $env:LOCALAPPDATA 'Demonicute'
$tokenFile = Join-Path $directory 'recordings-token.txt'
New-Item -ItemType Directory -Force -Path $directory | Out-Null
if (!(Test-Path -LiteralPath $tokenFile)) {
    $bytes = New-Object byte[] 32
    $random = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $random.GetBytes($bytes) } finally { $random.Dispose() }
    [IO.File]::WriteAllText($tokenFile, [Convert]::ToBase64String($bytes))
}
if (!$Enable) {
    Write-Output "Token salvato in $tokenFile"
    return
}
$sync = Join-Path $PSScriptRoot 'sync-recordings.ps1'
& $sync
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$sync`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 15)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName 'Demonicute - Scarica replay' -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
Write-Output 'Sincronizzazione attiva ogni 15 minuti.'
