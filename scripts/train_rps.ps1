param([string]$Data = "data/rock_paper_scissors")
$python = Join-Path $PSScriptRoot "../backend/.venv/Scripts/python.exe"
& $python -m ml.train --data $Data --artifacts ml/artifacts/rps
