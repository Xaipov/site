$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$logs = Join-Path $root "logs"
New-Item -ItemType Directory -Force -Path $logs | Out-Null

$global:devProcess = $null
$global:devLog = $null
$logJobName = "dev-console-log"

function Start-Dev {
    if ($global:devProcess -and -not $global:devProcess.HasExited) {
        Write-Host "Dev already running (PID $($global:devProcess.Id))." -ForegroundColor Yellow
        return
    }
    $global:devLog = Join-Path $logs ("console-dev-{0:yyyy-MM-dd_HH-mm-ss}.log" -f (Get-Date))
    Write-Host "Starting run-dev.bat -> $($global:devLog)" -ForegroundColor Cyan

    $psi = [System.Diagnostics.ProcessStartInfo]::new()
    $psi.FileName = "cmd.exe"
    $psi.Arguments = "/c `"`"$root\run-dev.bat`"`""
    $psi.WorkingDirectory = $root
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true

    $proc = [System.Diagnostics.Process]::new()
    $proc.StartInfo = $psi
    $proc.Start() | Out-Null
    $global:devProcess = $proc

    if (Get-Job -Name $logJobName -ErrorAction SilentlyContinue) { Remove-Job -Name $logJobName -Force }
    Start-Job -Name $logJobName -ArgumentList $proc.Id, $global:devLog -ScriptBlock {
        param($pid, $logPath)
        $p = [System.Diagnostics.Process]::GetProcessById($pid)
        $out = $p.StandardOutput
        $err = $p.StandardError
        Add-Content -Path $logPath -Value ("=== started {0} ===" -f (Get-Date))
        while (-not $p.HasExited -or -not $out.EndOfStream -or -not $err.EndOfStream) {
            if (-not $out.EndOfStream) {
                $line = $out.ReadLine()
                if ($line -ne $null) { Add-Content -Path $logPath -Value $line }
            }
            if (-not $err.EndOfStream) {
                $line = $err.ReadLine()
                if ($line -ne $null) { Add-Content -Path $logPath -Value $line }
            }
            Start-Sleep -Milliseconds 150
        }
        Add-Content -Path $logPath -Value ("=== stopped {0} ===" -f (Get-Date))
    } | Out-Null
}

function Stop-Dev {
    if ($global:devProcess -and -not $global:devProcess.HasExited) {
        Write-Host "Stopping PID $($global:devProcess.Id)..." -ForegroundColor Yellow
        Stop-Process -Id $global:devProcess.Id -Force
        $global:devProcess = $null
    }
    else {
        Write-Host "Dev not running." -ForegroundColor Yellow
    }
}

function Show-LatestLog {
    $latest = Get-ChildItem -Path $logs -Filter "*.log" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $latest) {
        Write-Host "No logs found." -ForegroundColor Yellow
        return
    }
    Write-Host "=== $($latest.FullName) ===" -ForegroundColor Cyan
    Get-Content $latest.FullName -Tail 200
}

function Open-LogsFolder {
    Start-Process $logs
}

function Show-Status {
    if ($global:devProcess -and -not $global:devProcess.HasExited) {
        Write-Host "Dev running (PID $($global:devProcess.Id)), log: $global:devLog" -ForegroundColor Green
    }
    else {
        Write-Host "Dev not running." -ForegroundColor Red
    }
}

function Menu {
    while ($true) {
        Write-Host ""
        Show-Status
        Write-Host "1) Start dev"
        Write-Host "2) Stop dev"
        Write-Host "3) Tail latest log"
        Write-Host "4) Open logs folder"
        Write-Host "5) Open project folder"
        Write-Host "6) Exit"
        $choice = Read-Host "Select"
        switch ($choice) {
            "1" { Start-Dev }
            "2" { Stop-Dev }
            "3" { Show-LatestLog }
            "4" { Open-LogsFolder }
            "5" { Start-Process $root }
            "6" { break }
            default { Write-Host "Invalid option." -ForegroundColor Yellow }
        }
    }
    if (Get-Job -Name $logJobName -ErrorAction SilentlyContinue) { Remove-Job -Name $logJobName -Force }
}

Menu
