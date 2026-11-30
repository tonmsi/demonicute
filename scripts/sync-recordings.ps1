param(
    [string]$Server = 'https://demonicute-alpha.onrender.com',
    [string]$TokenFile = (Join-Path $env:LOCALAPPDATA 'Demonicute/recordings-token.txt')
)
$ErrorActionPreference = 'Stop'
$origin = [Uri]$Server
if ($origin.Scheme -ne 'https' -or $origin.AbsolutePath -ne '/' -or $origin.Query -or $origin.Fragment -or $origin.UserInfo) {
    throw 'Specificare la sola origine HTTPS del gioco.'
}
$token = (Get-Content -LiteralPath $TokenFile -Raw).Trim()
if ($token.Length -lt 32) { throw 'Token di almeno 32 caratteri richiesto.' }
$headers = @{ Authorization = "Bearer $token" }
$endpoint = $origin.GetLeftPart([UriPartial]::Authority) + '/api/recordings'
$destination = Join-Path $PSScriptRoot '../artifacts/recordings'
New-Item -ItemType Directory -Force -Path $destination | Out-Null
$files = Invoke-RestMethod -Uri $endpoint -Headers $headers -TimeoutSec 90 -MaximumRedirection 0
foreach ($name in $files) {
    if ($name -cnotmatch '^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.json$') {
        throw 'Nome della registrazione non valido.'
    }
    $path = Join-Path $destination $name
    if (Test-Path -LiteralPath $path) { continue }
    $temporary = "$path.$([Guid]::NewGuid()).tmp"
    try {
        Invoke-WebRequest -UseBasicParsing -Uri "$endpoint/$name" -Headers $headers -OutFile $temporary -TimeoutSec 90 -MaximumRedirection 0
        Move-Item -LiteralPath $temporary -Destination $path
    } finally {
        if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary }
    }
}
