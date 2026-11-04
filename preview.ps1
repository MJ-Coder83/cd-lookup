# preview.ps1 - serve the latest pushed `preview` branch on a public tunnel.
#   .\preview.ps1              # port 8798
#   .\preview.ps1 -Port 8799
#
# main    = production  https://mj-coder83.github.io/cd-lookup/   (Pages builds on push to main)
# preview = staging     features get built here, tested on the tunnel URL, then merged to main.
#
# It exports the committed state of the origin/preview branch into a build folder and serves
# that, so it never fights over a checkout and always shows exactly what is on the branch.

param([int]$Port = 8798)

$ErrorActionPreference = "Stop"
$root  = "C:\Users\Windows 11\Documents\cd-lookup"
$stage = "C:\Users\Windows 11\Documents\cd-lookup-preview\build"
$logdir = "C:\ProgramData\hermes-media"
$cf    = "C:\Users\Windows 11\.local\bin\cloudflared.exe"
$python = (Get-Command python).Source

git -C "$root" fetch -q origin preview

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage -Force | Out-Null
$zip = Join-Path $env:TEMP ("cdpreview-" + (Get-Random) + ".zip")
git -C "$root" archive --format=zip -o "$zip" origin/preview
Expand-Archive -Path $zip -DestinationPath $stage -Force
Remove-Item $zip -Force

# free the port (a stale server owns it more often than not)
Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }

Start-Process -FilePath $python -ArgumentList "`"$root\tools\serve-dir.py`" `"$stage`" $Port" -WindowStyle Hidden
Start-Sleep -Seconds 2

$log = Join-Path $logdir ("cf-preview-" + (Get-Random) + ".log")
Start-Process -FilePath $cf -ArgumentList "tunnel --url http://localhost:$Port --logfile `"$log`"" -WindowStyle Hidden
Start-Sleep -Seconds 12

$url = (Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' |
        Select-Object -First 1).Matches.Value
if (-not $url) { throw "no tunnel URL in $log yet - check the log" }

$rev = (git -C "$root" rev-parse --short origin/preview)
Write-Host ""
Write-Host "preview: $url" -ForegroundColor Cyan
Write-Host "local:   http://127.0.0.1:$Port"
Write-Host "branch:  preview @ $rev"
Write-Host ("ship:    git -C " + $root + " checkout main; git -C " + $root + " merge preview; git -C " + $root + " push")
