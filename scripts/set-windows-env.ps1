param(
  [Parameter(Mandatory = $true)][string]$Name,
  [Parameter(Mandatory = $true)][string]$Value,
  [string]$Prefix = '',
  [ValidateSet('User', 'Machine')][string]$Scope = 'User'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$configPath = Join-Path $root 'project-env.json'

if (-not $Prefix) {
  if (-not (Test-Path $configPath)) {
    throw 'project-env.json is missing and no -Prefix was given.'
  }
  $Prefix = (Get-Content -Raw $configPath | ConvertFrom-Json).prefix
}

if ($Prefix -notmatch '^[A-Z][A-Z0-9_]*$') {
  throw 'Prefix must look like AUTO_ALERTS.'
}

$fullName = if ($Name.StartsWith("${Prefix}_")) { $Name } else { "${Prefix}_$Name" }
[Environment]::SetEnvironmentVariable($fullName, $Value, $Scope)
Write-Host "Saved $fullName in Windows $Scope environment."
