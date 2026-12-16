# Run from your bigbanonos-hugo folder:  powershell -ExecutionPolicy Bypass -File .\add-posts-redirects.ps1
# Adds  aliases: ["/posts/<slug>/"]  to every post so old /posts/... links redirect to the real page.
$utf8 = New-Object System.Text.UTF8Encoding($false)
$count = 0
Get-ChildItem -Path "content\posts" -Filter *.md | ForEach-Object {
  $path = $_.FullName
  $text = [System.IO.File]::ReadAllText($path, $utf8)
  if (-not $text.StartsWith("---")) { return }
  $end = $text.IndexOf("`n---", 3)
  if ($end -lt 0) { return }
  $head = $text.Substring(3, $end - 3)
  if ($head -match "(?m)^aliases:") { return }
  if ($head -match '(?m)^slug:\s*"?([^"\r\n]+)"?') { $slug = $Matches[1].Trim() } else { $slug = $_.BaseName }
  $newHead = $head.TrimEnd("`r","`n") + "`naliases: [""/posts/$slug/""]`n"
  $newText = "---" + $newHead + $text.Substring($end + 1)
  [System.IO.File]::WriteAllText($path, $newText, $utf8)
  $count++
}
Write-Host "Added redirects to $count posts."
