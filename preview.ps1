# preview.ps1 - publish the preview branch to its own Pages site.
#   .\preview.ps1
#
# main    = production  https://mj-coder83.github.io/cd-lookup/
# preview = staging     https://mj-coder83.github.io/cd-lookup-preview/
#
# Pushes the committed preview branch to the cd-lookup-preview repo, which GitHub Pages
# builds. Stable URL, no tunnel to babysit. Production is untouched until you merge.

$ErrorActionPreference = "Stop"
$root = "C:\Users\Windows 11\Documents\cd-lookup"
$site = "https://mj-coder83.github.io/cd-lookup-preview/"

git -C "$root" fetch -q origin preview
$rev  = (git -C "$root" rev-parse --short origin/preview)
$head = (git -C "$root" rev-parse --short HEAD)
$br   = (git -C "$root" rev-parse --abbrev-ref HEAD)

if ($br -ne "preview") {
    Write-Host "note: you are on '$br'. Pushing origin/preview, not your working tree." -ForegroundColor DarkYellow
}
if ($head -ne $rev) {
    Write-Host "note: origin/preview is at $rev - commit and push the latest edits first." -ForegroundColor DarkYellow
}

git -C "$root" push -q previewsite preview:main
Write-Host "pushed preview @ $rev to the preview site" -ForegroundColor DarkCyan
Write-Host ""
Write-Host "preview: $site" -ForegroundColor Cyan
Write-Host "wait ~40s for Pages to rebuild, then reload (the page label should read PREVIEW)."
Write-Host ""
Write-Host ("ship:    git -C " + $root + " checkout main; git -C " + $root + " merge preview; git -C " + $root + " push")
