# preview.ps1 — serve the `preview` branch and open a public tunnel for it.
#   .\preview.ps1              # port 8798
#   .\preview.ps1 -Port 8799
#
# main  = production (https://mj-coder83.github.io/cd-lookup/)
# preview = staging: build features here, test on the tunnel URL, then merge to main.

param([int]$Port = 8798)

$ErrorActionPreference = "Stop"
$root   = "C:\Users\Windows 11\Documents\cd-lookup"
$wt     = "C:\Users\Windows 11\Documents\cd-lookup-preview"
$log    = "C:\ProgramData\hermes-media\cf-preview.log"
$cf     = "C:\Users\Windows 11\.local\bin\cloudflared.exe"
$python = (Get-Command python).Source

if (-not (Test-Path $wt)) {
    Write-Host "creating worktree at $wt"
    git -C $root worktree add $wt preview
}
git -C $wt fetch -q origin preview
git -C $wt checkout -q preview
git -C $wt pull -q --ff-only origin preview

# free the port first (a stale server owns it more often than not)
Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }

Start-Process -FilePath $python -ArgumentList "`"$root\tools\serve-dir.py`" `"$wt`" $Port" -WindowStyle Hidden
Start-Sleep -Seconds 2

if (Test-Path $log) { Remove-Item $log -Force }
Start-Process -FilePath $cf -ArgumentList "tunnel --url http://localhost:$Port --logfile `"$log`"" -WindowStyle Hidden
Start-Sleep -Seconds 12

$url = (Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' |
        Select-Object -First 1).Matches.Value

if (-not $url) { throw "no tunnel URL in $log yet — check the log" }

Write-Host ""
Write-Host "preview: $url" -ForegroundColor Cyan
Write-Host "local:   http://127.0.0.1:$Port"
Write-Host "branch:  preview  (commit $(git -C $wt rev-parse --short HEAD))"
Write-Host ""
Write-Host "ship it: git -C `"$root`" checkout main; git -C `"$root`" merge preview; git -C `"$root`" push"
