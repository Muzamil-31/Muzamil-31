$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$config = Get-Content (Join-Path $PSScriptRoot "config.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$cards = Join-Path $PSScriptRoot "cards"
$readme = Get-Content (Join-Path $root "README.md") -Raw -Encoding UTF8
$preview = Get-Content (Join-Path $root "preview.html") -Raw -Encoding UTF8
$links = @{}
$ids = @("header","stack","stats","languages","streak","projects")
foreach ($project in $config.projects) {
  $ids += $project.id
  if ($project.url) { $links[$project.id] = $project.url }
}
foreach ($link in $config.links.PSObject.Properties) {
  if ($link.Value) {
    $id = "link-" + $link.Name.ToLowerInvariant()
    $ids += $id
    $links[$id] = $link.Value
  }
}
$files = @(Get-ChildItem $cards -Filter "*.svg" -File | Where-Object { $_.Name -notmatch "^(about|footer)-(light|dark).svg$" })
if ($files.Count -ne 2*$ids.Count) {throw "Unexpected card count"}
foreach ($id in $ids) {
  foreach ($theme in "light","dark") {
    $name = "$id-$theme.svg"
    $raw = Get-Content (Join-Path $cards $name) -Raw -Encoding UTF8
    $svg = ([xml]$raw).DocumentElement
    if ($svg.LocalName -ne "svg" -or $svg.NamespaceURI -ne "http://www.w3.org/2000/svg" -or
        $svg.viewBox -ne "0 0 $($svg.width) $($svg.height)" -or !$svg.title) { throw "Bad root in $name" }
    if (($raw -creplace 'base64,[A-Za-z0-9+/=]+','') -match 'NaN|undefined|<script|href=|url\(https?|PHOTO_' -or
        $raw -notmatch 'prefers-reduced-motion:no-preference' -or $raw -notmatch '12s ease-in-out' -or
        $raw -notmatch 'class="(tile|pixel|pop|flip|light|drop|done)"') { throw "Invalid content in $name" }
    $font = [Convert]::FromBase64String([regex]::Match($raw,'data:font/ttf;base64,([A-Za-z0-9+/=]+)').Groups[1].Value)
    if ($font.Length -lt 1024 -or [BitConverter]::ToString($font,0,4) -ne "00-01-00-00") {throw "Missing font in $name"}
    $expected = @{header=287;stack=$config.stack.Count;languages=100}
    $markers = @{header='class="pixel"';stack='class="tile"';languages='width="26" height="26"'}
    if ($markers.ContainsKey($id) -and [regex]::Matches($raw,$markers[$id]).Count -ne $expected[$id]) {throw "Grid count in $name"}
    if ($id -eq "header" -and ($svg.width -ne "710" -or $svg.height -ne "509" -or [regex]::Matches($raw,'width="15" height="9"').Count -ne 36)) { throw "Header size" }
    if ($id -eq "stack" -and ($svg.width -ne "717" -or $svg.height -ne "389" -or !$raw.Contains([string][char]0x25b2))) {throw "Stack layout"}
    foreach ($page in $readme,$preview) {
      if (!$page.Contains("profile/cards/$name")) { throw "Missing reference for $name" }
    }
  }
}
foreach ($page in $readme,$preview) {
  $times = if ($page -eq $readme) {1} else {2}
  $anchors = [regex]::Matches($page,'<a href="([^"]+)">(.+?)</a>')
  if ($anchors.Count -ne $links.Count*$times) {throw "Link count"}
  foreach ($id in $links.Keys) {
    $matchesForId = @($anchors | Where-Object { $_.Groups[1].Value -eq $links[$id] -and $_.Groups[2].Value.Contains("cards/$id-") })
    if ($matchesForId.Count -ne $times) {throw "Bad link for $id"}
  }
  if ([regex]::Matches($page,'<img width="(23|49|100)%" src="[^"]+" alt="[^"]+">').Count -ne $ids.Count*$times) {throw "Image markup"}
}
if ([regex]::Matches($readme,'prefers-color-scheme: dark').Count -ne $ids.Count) {throw "Missing theme switch"}
Write-Output "PASS $($files.Count) SVGs, dimensions, grids, embedded fonts, animation, themes, alt text and $($links.Count) links"
