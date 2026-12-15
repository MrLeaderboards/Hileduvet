# hileduvet - downloads every asset into the local assets/ folders (run once)
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$log  = Join-Path $root 'install-log.txt'
"hileduvet asset install $(Get-Date -Format s)" | Set-Content $log
$items = @(
  @('assets/js/vendor/gsap.min.js','https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js'),
  @('assets/js/vendor/scrolltrigger.min.js','https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js'),
  @('assets/js/vendor/scrollsmoother.min.js','https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollSmoother.min.js'),
  @('assets/fonts/urbanist/urbanist-latin-wght-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource-variable/urbanist@5/files/urbanist-latin-wght-normal.woff2'),
  @('assets/fonts/jost/jost-latin-wght-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource-variable/jost@5/files/jost-latin-wght-normal.woff2'),
  @('assets/fonts/dm-mono/dm-mono-latin-400-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource/dm-mono@5/files/dm-mono-latin-400-normal.woff2'),
  @('assets/fonts/dm-mono/dm-mono-latin-500-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource/dm-mono@5/files/dm-mono-latin-500-normal.woff2'),
  @('assets/fonts/urbanist/urbanist-latin-ext-wght-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource-variable/urbanist@5/files/urbanist-latin-ext-wght-normal.woff2'),
  @('assets/fonts/jost/jost-latin-ext-wght-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource-variable/jost@5/files/jost-latin-ext-wght-normal.woff2'),
  @('assets/fonts/dm-mono/dm-mono-latin-ext-400-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource/dm-mono@5/files/dm-mono-latin-ext-400-normal.woff2'),
  @('assets/fonts/dm-mono/dm-mono-latin-ext-500-normal.woff2','https://cdn.jsdelivr.net/npm/@fontsource/dm-mono@5/files/dm-mono-latin-ext-500-normal.woff2'),
  @('assets/images/hero-meadow.jpg','https://images.unsplash.com/photo-1692493338614-599c0b86bcac?auto=format&fit=crop&w=2400&q=80&fm=jpg'),
  @('assets/images/hero-interior.jpg','https://images.unsplash.com/photo-1770836037289-e00e5f351d11?auto=format&fit=crop&w=2400&q=80&fm=jpg'),
  @('assets/images/doctor.jpg','https://images.unsplash.com/photo-1700665537650-1bf37979aae0?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/about-owner-dog.jpg','https://images.unsplash.com/photo-1654895716780-b4664497420d?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/day-consult.jpg','https://images.unsplash.com/photo-1770836037793-95bdbf190f71?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/day-vaccine.jpg','https://images.unsplash.com/photo-1770836037275-38b44e4b101f?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/day-lab.jpg','https://images.unsplash.com/photo-1581091007718-0c50d599bfd0?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/day-ultrasound.jpg','https://images.unsplash.com/photo-1770836037183-e0b4471fe2c0?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/day-surgery.jpg','https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/day-evening-cat.jpg','https://images.unsplash.com/photo-1764708844823-00d2188dafd8?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/svc-consult.jpg','https://images.unsplash.com/photo-1770836037949-c5e8db65aa86?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/svc-surgery.jpg','https://images.unsplash.com/photo-1759164955427-14ca448a839d?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/svc-vaccine.jpg','https://images.unsplash.com/photo-1553688738-a278b9f063e0?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/svc-lab.jpg','https://images.unsplash.com/photo-1602052577122-f73b9710adba?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/svc-ultrasound.jpg','https://images.unsplash.com/photo-1770836037816-4445dbd449fd?auto=format&fit=crop&w=1400&q=80&fm=jpg'),
  @('assets/images/care-owners.jpg','https://images.unsplash.com/photo-1700665537604-412e89a285c3?auto=format&fit=crop&w=1100&q=80&fm=jpg'),
  @('assets/images/gal-dog.jpg','https://images.unsplash.com/photo-1604321477174-193020a2b8e5?auto=format&fit=crop&w=900&q=80&fm=jpg'),
  @('assets/images/gal-cat.jpg','https://images.unsplash.com/photo-1536589961747-e239b2abbec2?auto=format&fit=crop&w=900&q=80&fm=jpg'),
  @('assets/images/gal-puppy.jpg','https://images.unsplash.com/photo-1588626863948-1d7978596f17?auto=format&fit=crop&w=900&q=80&fm=jpg'),
  @('assets/images/gal-senior.jpg','https://images.unsplash.com/photo-1600606585245-3fc50d531765?auto=format&fit=crop&w=900&q=80&fm=jpg')
)
$ok = 0; $bad = 0
foreach ($it in $items) {
  $dest = Join-Path $root $it[0]
  New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
  try {
    Invoke-WebRequest -Uri $it[1] -OutFile $dest -UseBasicParsing -TimeoutSec 60
    $kb = [math]::Round((Get-Item $dest).Length / 1KB)
    "OK   {0,-58} {1,6} KB" -f $it[0], $kb | Tee-Object -FilePath $log -Append
    $ok++
  } catch {
    "FAIL {0}  ->  {1}" -f $it[0], $_.Exception.Message | Tee-Object -FilePath $log -Append
    $bad++
  }
}
# old flat files from the first version now live in assets/ - remove the duplicates
foreach ($f in 'styles.css','script.js','i18n.js') {
  $p = Join-Path $root $f
  if (Test-Path $p) { Remove-Item $p; "removed old $f" | Tee-Object -FilePath $log -Append }
}
"done: $ok ok, $bad failed" | Tee-Object -FilePath $log -Append
