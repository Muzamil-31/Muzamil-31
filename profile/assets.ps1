# Use the Windows imaging and font libraries without installing fonts or packages.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing,PresentationCore
$config = Get-Content (Join-Path $PSScriptRoot "config.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$font = [Windows.Media.GlyphTypeface]::new([uri](Join-Path $PSScriptRoot "JetBrainsMono-Regular.ttf"))
$requests = Get-Content (Join-Path $PSScriptRoot "data/letters.json") -Raw | ConvertFrom-Json
$fonts = @{}
foreach ($item in $requests.PSObject.Properties) {
  $glyphs = [Collections.Generic.HashSet[uint16]]::new()
  [void]$glyphs.Add(0)
  foreach ($code in $item.Value) {
    if ($font.CharacterToGlyphMap.ContainsKey([int]$code)) {
      [void]$glyphs.Add($font.CharacterToGlyphMap[[int]$code])
    }
  }
  $fonts[$item.Name] = [Convert]::ToBase64String($font.ComputeSubset($glyphs))
}
@{fonts=$fonts} | ConvertTo-Json -Depth 4 -Compress | Set-Content (Join-Path $PSScriptRoot "data/assets.json") -Encoding ascii
