# Topic 8: tải dữ liệu, huấn luyện rồi đo trong các điều kiện khác nhau. Chạy lại lần sau sẽ không tải lại ảnh.
$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot/.."
$python = ".venv/Scripts/python.exe"
if (-not (Test-Path $python)) { throw "Chưa có .venv. Hãy chạy .\scripts\run_web.ps1 trước." }

function Invoke-Step([string[]]$Arguments) {
    & $python @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Lệnh python $Arguments bị lỗi." }
}

Invoke-Step "-m", "pip", "install", "--quiet", "-r", "ml/requirements.txt"
Invoke-Step "-m", "ml.download_data"
Invoke-Step "-m", "ml.train"
Invoke-Step "-m", "ml.evaluate_conditions"
