# Chạy web. Đổi cổng: .\scripts\run_web.ps1 -Port 8001
param([int]$Port = 8000)
Set-Location "$PSScriptRoot/.."
$python = ".venv/Scripts/python.exe"
if (-not (Test-Path $python)) {
    if (Get-Command py -ErrorAction SilentlyContinue) { py -3.12 -m venv .venv } else { python -m venv .venv }
    if (-not (Test-Path $python)) { throw "Chưa tạo được .venv. Hãy cài Python 3.12 từ python.org rồi chạy lại." }
    & $python -m pip install -r requirements.txt
}
& $python manage.py migrate
& $python manage.py runserver $Port
