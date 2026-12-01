<#
.SYNOPSIS
  Drive an already running Adobe InDesign (Windows) over COM. Prints JSON.
.EXAMPLE
  .\indesign.ps1 status
  .\indesign.ps1 links -Doc "report.indd"
  .\indesign.ps1 dump -Doc "report.indd" -Page 12
  .\indesign.ps1 preview -Doc "report.indd" -Page 12 -Out C:\temp\p12.png
  .\indesign.ps1 export-pdf -Doc "report.indd"
  .\indesign.ps1 run -Doc "report.indd" -Undo "Thicker lines" -Code "doc.pages.itemByName('3').allPageItems.length"
  .\indesign.ps1 crashes
#>
param(
  [Parameter(Position = 0, Mandatory = $true)]
  [ValidateSet('status', 'links', 'overset', 'dump', 'preview', 'export-pdf', 'run', 'crashes')]
  [string]$Command,
  [string]$Doc,                 # document name, e.g. "report.indd" (required when several are open)
  [string]$Page,                # page NAME as shown in the Pages panel
  [int]$Dpi = 90,               # preview resolution
  [string]$Out,                 # output file (preview, export-pdf)
  [string]$Preset = '[High Quality Print]',
  [string]$PageRange,           # export-pdf: e.g. "1-4,9"; default all pages
  [string]$File,                # run: script file
  [string]$Code,                # run: script text
  [string]$Undo,                # run: wrap in one undo step with this name
  [int]$MaxChars = 200,         # dump: text truncation
  [switch]$All,                 # links: include healthy links
  [switch]$Overwrite,           # export-pdf: allow replacing an existing file
  [int]$Minutes = 1440          # crashes: how far back to look
)
$ErrorActionPreference = 'Stop'

if ($Command -eq 'crashes') {
  $since = (Get-Date).AddMinutes(-$Minutes)
  $found = @(Get-WinEvent -FilterHashtable @{ LogName = 'Application'; Id = 1000; StartTime = $since } -ErrorAction SilentlyContinue |
    Where-Object { $_.Message -match 'InDesign' } |
    ForEach-Object { [pscustomobject]@{ time = $_.TimeCreated.ToString('s'); message = ($_.Message -split "`n" | Select-Object -First 5) -join ' ' } })
  ConvertTo-Json -InputObject $found -Compress
  return
}

# Attach to a RUNNING instance only; never start InDesign.
if (-not (Get-Process -Name InDesign -ErrorAction SilentlyContinue)) {
  '{"ok":false,"error":"InDesign is not running"}'; exit 1
}
$progId = if ($env:INDESIGN_PROGID) { $env:INDESIGN_PROGID } else { 'InDesign.Application' }
try   { $app = [Runtime.InteropServices.Marshal]::GetActiveObject($progId) }
catch { $app = New-Object -ComObject $progId }   # safe: process verified above

$a = @{}
foreach ($k in 'Doc', 'Page', 'Out', 'Preset', 'PageRange', 'File', 'Code', 'Undo') {
  $v = Get-Variable $k -ValueOnly
  if ($v) { $a[$k.Substring(0, 1).ToLower() + $k.Substring(1)] = $v }
}
$a['dpi'] = $Dpi; $a['maxChars'] = $MaxChars
if ($All) { $a['all'] = $true }
if ($Overwrite) { $a['overwrite'] = $true }
$args_json = $a | ConvertTo-Json -Compress

$dir = Join-Path $PSScriptRoot 'jsx'
$read = { param($n) [IO.File]::ReadAllText((Join-Path $dir $n), [Text.Encoding]::UTF8) }
$script = "var ARGS = $args_json;`n" + (& $read 'common.jsx') + "`n" + (& $read "$Command.jsx")

try {
  $app.DoScript($script, 1246973031)   # 1246973031 = ScriptLanguage.JAVASCRIPT
}
catch {
  $hr = '0x{0:X8}' -f $_.Exception.HResult
  $dead = -not (Get-Process -Name InDesign -ErrorAction SilentlyContinue)
  $msg = ($_.Exception.Message -replace '[\r\n]+', ' ') -replace '"', "'"
  "{`"ok`":false,`"error`":`"COM call failed ($hr): $msg`",`"indesignExited`":$($dead.ToString().ToLower())}"
  exit 2
}
