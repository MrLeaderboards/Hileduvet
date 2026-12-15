# downloads Manrope (200 / 300 / 500) into fonts/ for the privacy page (run via get-manrope.cmd)
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$log = Join-Path $root 'tools\manrope-log.txt'
$out = foreach ($s in 'latin','latin-ext') { foreach ($w in 200,300,500) {
  $name = "manrope-$s-$w.woff2"
  $dest = Join-Path $root ("fonts\" + $name)
  $url = "https://cdn.jsdelivr.net/npm/@fontsource/manrope@5/files/manrope-$s-$w-normal.woff2"
  try { Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing -TimeoutSec 60; "OK   $name $((Get-Item $dest).Length) bytes" }
  catch { "FAIL $name $($_.Exception.Message)" }
} }
$out | Set-Content $log
$out
