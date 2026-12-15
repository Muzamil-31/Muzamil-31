$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$cards = Join-Path $PSScriptRoot "cards"
$files = @(Get-ChildItem -Path $cards -Filter "*.svg" -File)
$readme = Get-Content (Join-Path $root "README.md") -Raw
$preview = Get-Content (Join-Path $root "preview.html") -Raw
$portrait = [IO.File]::ReadAllBytes((Join-Path $PSScriptRoot "portrait.png"))
if ([BitConverter]::ToString($portrait,16,8) -ne "00-00-00-28-00-00-00-28") { throw "Invalid portrait dimensions" }
$ids = "header","stats","shopnest","cinescope","foodieexpress","crud-api"
if ($files.Count -ne 2 * $ids.Count) { throw "Unexpected card count" }
foreach ($id in $ids) {
  foreach ($theme in "light","dark") {
    $name = "$id-$theme.svg"
    $raw = Get-Content (Join-Path $cards $name) -Raw
    $doc = [xml]$raw
    $svg = $doc.DocumentElement
    if ($svg.LocalName -ne "svg" -or $svg.NamespaceURI -ne "http://www.w3.org/2000/svg" -or
        $svg.viewBox -ne "0 0 $($svg.width) $($svg.height)" -or !$svg.title) { throw "Bad SVG root in $name" }
    if ($raw -match 'NaN|undefined|<script|href="https?:' -or $raw -notmatch 'class="(flow|lift)"' -or
        $raw -notmatch 'prefers-reduced-motion') { throw "Invalid content in $name" }
    if ($id -eq "header") {
      $img = $doc.GetElementsByTagName("image").Item(0)
      if ($img.width -ne "40" -or $img.height -ne "40" -or
          $img.href -cne ("data:image/png;base64," + [Convert]::ToBase64String($portrait))) { throw "Bad portrait in $name" }
    }
    foreach ($page in $readme,$preview) {
      if (!$page.Contains("profile/cards/$name")) { throw "Missing reference for $name" }
    }
    Write-Output "PASS $name"
  }
}
foreach ($page in $readme,$preview) {
  $expected = if ($page -eq $readme) { 1 } else { 2 }
  $links = [regex]::Matches($page,'<a href="https://github.com/Muzamil-31/([^"]+)">(.*?)</a>')
  if ($links.Count -ne 3 * $expected) { throw "Unexpected project link count" }
  $repos = @{"E-commerce-Website"="shopnest";"Cine-Scope"="cinescope";"Crud-API"="crud-api"}
  foreach ($link in $links) {
    $key = $link.Groups[1].Value
    if (!$repos.ContainsKey($key) -or !$link.Groups[2].Value.Contains("cards/$($repos[$key])-")) { throw "Wrong link for $key" }
  }
  if ($page -match '<a [^>]*>[^\n]*?foodieexpress-[^\n]*?</a>' -and
      $page -match '<a [^>]*>(?:(?!</a>).)*foodieexpress-') { throw "FoodieExpress must be unlinked" }
}
Write-Output "PASS README and preview references, project links and portrait"
