# hileduvet - downloads every library, font and photo the site uses into local folders.
# run from anywhere:  powershell -ExecutionPolicy Bypass -File ".\tools\download-assets.ps1"
$ErrorActionPreference = 'Continue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$dirs = 'js\vendor','fonts','img'
foreach ($d in $dirs) { New-Item -ItemType Directory -Force -Path (Join-Path $root $d) | Out-Null }

$gs = 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist'
$fs = 'https://cdn.jsdelivr.net/npm/@fontsource'
$us = 'https://images.unsplash.com/photo-'
$dv = 'https://www.doctor-veterinar.com/images'

$files = [ordered]@{
  'js\vendor\gsap.min.js'           = "$gs/gsap.min.js"
  'js\vendor\scrolltrigger.min.js'  = "$gs/ScrollTrigger.min.js"
  'js\vendor\scrollsmoother.min.js' = "$gs/ScrollSmoother.min.js"

  'fonts\urbanist-latin-200.woff2'     = "$fs/urbanist@5/files/urbanist-latin-200-normal.woff2"
  'fonts\urbanist-latin-ext-200.woff2' = "$fs/urbanist@5/files/urbanist-latin-ext-200-normal.woff2"
  'fonts\urbanist-latin-300.woff2'     = "$fs/urbanist@5/files/urbanist-latin-300-normal.woff2"
  'fonts\urbanist-latin-ext-300.woff2' = "$fs/urbanist@5/files/urbanist-latin-ext-300-normal.woff2"
  'fonts\jost-latin-300.woff2'         = "$fs/jost@5/files/jost-latin-300-normal.woff2"
  'fonts\jost-latin-ext-300.woff2'     = "$fs/jost@5/files/jost-latin-ext-300-normal.woff2"
  'fonts\jost-latin-400.woff2'         = "$fs/jost@5/files/jost-latin-400-normal.woff2"
  'fonts\jost-latin-ext-400.woff2'     = "$fs/jost@5/files/jost-latin-ext-400-normal.woff2"
  'fonts\jost-latin-500.woff2'         = "$fs/jost@5/files/jost-latin-500-normal.woff2"
  'fonts\jost-latin-ext-500.woff2'     = "$fs/jost@5/files/jost-latin-ext-500-normal.woff2"
  'fonts\dm-mono-latin-400.woff2'      = "$fs/dm-mono@5/files/dm-mono-latin-400-normal.woff2"
  'fonts\dm-mono-latin-ext-400.woff2'  = "$fs/dm-mono@5/files/dm-mono-latin-ext-400-normal.woff2"
  'fonts\dm-mono-latin-500.woff2'      = "$fs/dm-mono@5/files/dm-mono-latin-500-normal.woff2"
  'fonts\dm-mono-latin-ext-500.woff2'  = "$fs/dm-mono@5/files/dm-mono-latin-ext-500-normal.woff2"

  'img\hero-interior.jpg'   = "${us}1770836037289-e00e5f351d11?auto=format&fit=crop&w=2200&q=80&fm=jpg"
  'img\hero-meadow.jpg'     = "${us}1692493338614-599c0b86bcac?auto=format&fit=crop&w=2200&q=80&fm=jpg"
  'img\about.jpg'           = "${us}1654895716780-b4664497420d?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\doctor.jpg'          = "${us}1700665537650-1bf37979aae0?auto=format&fit=crop&w=1200&q=80&fm=jpg"
  'img\day-consult.jpg'     = "${us}1770836037793-95bdbf190f71?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\day-vaccine.jpg'     = "${us}1770836037275-38b44e4b101f?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\day-lab.jpg'         = "${us}1581091007718-0c50d599bfd0?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\day-ultrasound.jpg'  = "${us}1770836037183-e0b4471fe2c0?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\day-surgery.jpg'     = "${us}1551076805-e1869033e561?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\day-evening.jpg'     = "${us}1764708844823-00d2188dafd8?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\svc-consult.jpg'     = "${us}1770836037949-c5e8db65aa86?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\svc-surgery.jpg'     = "${us}1759164955427-14ca448a839d?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\svc-vaccine.jpg'     = "${us}1553688738-a278b9f063e0?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\svc-lab.jpg'         = "${us}1602052577122-f73b9710adba?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\svc-ultrasound.jpg'  = "${us}1770836037816-4445dbd449fd?auto=format&fit=crop&w=1400&q=80&fm=jpg"
  'img\care.jpg'            = "${us}1700665537604-412e89a285c3?auto=format&fit=crop&w=1100&q=80&fm=jpg"
  'img\gal-dog.jpg'         = "${us}1604321477174-193020a2b8e5?auto=format&fit=crop&w=900&q=80&fm=jpg"
  'img\gal-cat.jpg'         = "${us}1536589961747-e239b2abbec2?auto=format&fit=crop&w=900&q=80&fm=jpg"
  'img\gal-puppy.jpg'       = "${us}1588626863948-1d7978596f17?auto=format&fit=crop&w=900&q=80&fm=jpg"
  'img\gal-senior.jpg'      = "${us}1600606585245-3fc50d531765?auto=format&fit=crop&w=900&q=80&fm=jpg"

  'img\clinic-main.jpg' = "$dv/item/big/Cabinet-Veterinar-Hileduvet-Allatorvosi-Rendelo-Reghin-2413.jpg"
  'img\clinic-1.jpg'    = "$dv/itemp/big/20240904-38-41-65-20230906-114-97-100-hileduvet1.jpg"
  'img\clinic-2.jpg'    = "$dv/itemp/big/20240904-38-41-65-20230906-101-38-58-hileduvet2.jpg"
  'img\clinic-3.jpg'    = "$dv/itemp/big/20240904-48-7-29-20230906-10-56-33-hileduvet4.jpg"
  'img\clinic-4.jpg'    = "$dv/itemp/big/20240904-48-7-29-20230906-28-56-72-hileduvet5.jpg"
  'img\clinic-5.jpg'    = "$dv/itemp/big/20240904-38-41-65-20230906-54-6-69-hileduve6t.jpg"
  'img\clinic-6.jpg'    = "$dv/itemp/big/20240904-65-60-78-20230906-10-56-33-hileduvet7.jpg"
}

$ok = 0; $bad = @()
foreach ($k in $files.Keys) {
  $out = Join-Path $root $k
  try {
    Invoke-WebRequest -Uri $files[$k] -OutFile $out -UseBasicParsing -TimeoutSec 60
    $ok++; Write-Host ("ok   " + $k)
  } catch {
    $bad += $k; Write-Host ("FAIL " + $k + "  " + $_.Exception.Message) -ForegroundColor Red
  }
}
"$ok downloaded, $($bad.Count) failed: $($bad -join ', ')" | Tee-Object -FilePath (Join-Path $root 'tools\download-log.txt')
