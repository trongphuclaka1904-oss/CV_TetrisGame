# Chạy web. Đổi cổng: .\scripts\run_web.ps1 -Port 8001
param([int]$Port = 8000)
Set-Location "$PSScriptRoot/.."
$python = ".venv/Scripts/python.exe"
if (-not (Test-Path $python)) {
    python -m venv .venv
    & $python -m pip install -r requirements.txt
}
& $python manage.py migrate
& $python manage.py runserver $Port
