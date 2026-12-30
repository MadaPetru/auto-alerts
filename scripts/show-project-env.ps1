$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$config = Get-Content -Raw (Join-Path $root 'project-env.json') | ConvertFrom-Json
$prefix = $config.prefix

Write-Host "Project prefix: $prefix"
Write-Host ''
Write-Host 'Windows User / Machine'
foreach ($suffix in @('SUPABASE_URL', 'SUPABASE_ANON_KEY', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'SMTP_USER', 'SMTP_PASS')) {
  $name = "${prefix}_$suffix"
  $user = [Environment]::GetEnvironmentVariable($name, 'User')
  $machine = [Environment]::GetEnvironmentVariable($name, 'Machine')
  $state = if ($user) { "User set ($($user.Length) chars)" } elseif ($machine) { "Machine set ($($machine.Length) chars)" } else { 'missing' }
  Write-Host ("  {0,-40} {1}" -f $name, $state)
}

Write-Host ''
Write-Host 'Current process (Vercel / CI uses these Expo names)'
foreach ($name in @('EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY')) {
  $value = [Environment]::GetEnvironmentVariable($name, 'Process')
  $state = if ($value) { "set ($($value.Length) chars)" } else { 'missing in this process' }
  Write-Host ("  {0,-40} {1}" -f $name, $state)
}
