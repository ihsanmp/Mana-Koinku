# Memasang "Ke Mana Koinku" di Windows: pintasan di Desktop dan Start Menu
# yang membuka aplikasi di jendela sendiri (tanpa tab dan bilah alamat).
# Tidak butuh hak admin dan tidak mengunduh apa pun.
#
# Pasang : .\scripts\pasang-windows.ps1
# Copot  : .\scripts\pasang-windows.ps1 -Copot
param([switch]$Copot)
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$html = Join-Path $root "Ke Mana Koinku.html"
$icon = Join-Path $PSScriptRoot "koinku.ico"
$links = @("Desktop", "Programs") | ForEach-Object {
  Join-Path ([Environment]::GetFolderPath($_)) "Ke Mana Koinku.lnk"
}

if ($Copot) {
  $links | Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object {
    Remove-Item -LiteralPath $_
    "Dihapus: $_"
  }
  return
}

if (-not (Test-Path -LiteralPath $html)) { throw "File aplikasi tidak ditemukan: $html" }

$browser = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $browser) { throw "Chrome atau Edge tidak ditemukan." }

$url = ([Uri]$html).AbsoluteUri
$shell = New-Object -ComObject WScript.Shell
foreach ($path in $links) {
  $s = $shell.CreateShortcut($path)
  $s.TargetPath = $browser
  $s.Arguments = "--app=`"$url`""
  $s.WorkingDirectory = $root
  $s.IconLocation = "$icon,0"
  $s.Description = "Simulasi peluang untuk kelas 5-6"
  $s.Save()
  "Dipasang: $path"
}
