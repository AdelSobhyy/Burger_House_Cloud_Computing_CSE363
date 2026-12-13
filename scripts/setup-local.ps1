param()
$ErrorActionPreference='Stop'
if(Test-Path .env){Write-Output 'Existing .env preserved. Add missing MONGO_APP_USER and MONGO_APP_PASSWORD manually if upgrading.';exit 0}
$template=Get-Content .env.example -Raw
$root=[guid]::NewGuid().ToString('N')
$app=[guid]::NewGuid().ToString('N')
$jwt=[guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')
$admin='Local9!'+[guid]::NewGuid().ToString('N')
$template=$template.Replace('REPLACE_WITH_DIFFERENT_RANDOM_ALPHANUMERIC',$app).Replace('REPLACE_WITH_RANDOM_ALPHANUMERIC',$root).Replace('REPLACE_WITH_RANDOM_SECRET',$jwt).Replace('REPLACE_WITH_RANDOM_PASSWORD',$admin)
[IO.File]::WriteAllText((Join-Path (Get-Location) '.env'),$template,(New-Object System.Text.UTF8Encoding($false)))
Write-Output 'Local .env created. Do not commit it. Admin credentials are stored locally in this file.'
