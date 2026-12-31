# Read-only Windows process and GPU counters, scoped to Chrome PIDs
# from our own CDP session during tests/festivalcost30.cjs --memory.
param(
 [ValidatePattern('^[A-Za-z0-9_-]{1,36}$')][string]$Label='farH30',
 [ValidateRange(60,950)][int]$Seconds=590
)
$ErrorActionPreference='Stop'
$reportRoot=Join-Path $PSScriptRoot '../work/reports'
$active=Join-Path $reportRoot 'sweep-current.json'
$log=Join-Path $reportRoot ($Label+'-memory.jsonl')
$deadline=[DateTime]::UtcNow.AddSeconds($Seconds)
$count=0
while([DateTime]::UtcNow -lt $deadline){
  $entry=$null
  if(Test-Path -LiteralPath $active){
    try{$entry=Get-Content -LiteralPath $active -Raw -Encoding utf8 | ConvertFrom-Json}catch{}
  }
  if($entry -and ($entry.name -in @($Label,($Label+'-xr'),($Label+'-m')))){
    if($entry.name -eq ($Label+'-m') -and $entry.key -eq 'finished'){break}
    if($entry.key -ne 'finished' -and ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()-$entry.at -lt 60000)){
      $tasks=@(Get-Process -Id $entry.pids -ErrorAction SilentlyContinue | Where-Object ProcessName -In @('chrome','chrome-headless-shell','headless_shell','msedge'))
      if($tasks.Count -gt 0){
        $gpu=Get-CimInstance -ClassName Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory -Property Name,SharedUsage,DedicatedUsage
        $rows=@($gpu | Where-Object { $_.Name -match '^pid_(\d+)_' -and $tasks.Id -contains [int]$Matches[1] })
        $totals=[ordered]@{
          measured=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
          start=$entry.at
          name=$entry.name
          view=$entry.key
          processes=$tasks.Count
          gpuCounters=$rows.Count
          workingSet=($tasks | Measure-Object -Property WorkingSet64 -Sum).Sum
          privateBytes=($tasks | Measure-Object -Property PrivateMemorySize64 -Sum).Sum
          sharedGpu=($rows | Measure-Object -Property SharedUsage -Sum).Sum
          dedicatedGpu=($rows | Measure-Object -Property DedicatedUsage -Sum).Sum
          cards=@($rows | Group-Object { $_.Name -replace '^pid_\d+_(.+)$','$1' } | ForEach-Object {
             [ordered]@{device=$_.Name;shared=($_.Group | Measure-Object -Property SharedUsage -Sum).Sum;dedicated=($_.Group | Measure-Object -Property DedicatedUsage -Sum).Sum}
          })
        }
        $totals | ConvertTo-Json -Compress -Depth 5 | Add-Content -LiteralPath $log -Encoding utf8
        $count++
      }
    }
  }
  Start-Sleep -Milliseconds 2100
}
Write-Output "Collected $count browser samples."
if($count -eq 0){exit 1}
