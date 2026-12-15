# downloads two kitten photo options into img/ (run via get-kitten-photo.cmd)
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$log = Join-Path $root 'tools\kitten-log.txt'
$items = @(
  @('img\gal-kitten.jpg', '1560114928-40f1f1eb26a0'),
  @('img\gal-kitten-alt.jpg', '1574144611937-0df059b5ef3e')
)
$out = foreach ($it in $items) {
  $dest = Join-Path $root $it[0]
  $url = 'https://images.unsplash.com/photo-' + $it[1] + '?auto=format&fit=crop&w=900&q=80&fm=jpg'
  try { Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing -TimeoutSec 60; "OK   $($it[0]) $((Get-Item $dest).Length) bytes" }
  catch { "FAIL $($it[0]) $($_.Exception.Message)" }
}
$out | Set-Content $log
$out
