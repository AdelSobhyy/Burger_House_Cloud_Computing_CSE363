param([string]$Base='http://127.0.0.1:8080/api')
$ErrorActionPreference='Stop'
function Api($method,$path,$payload=$null,$token=$null) {
  $p=@{Method=$method; Uri="$Base$path"; ErrorAction='Stop'}
  if($null -ne $payload){$p.ContentType='application/json';$p.Body=($payload|ConvertTo-Json -Depth 8 -Compress)}
  if($token){$p.Headers=@{Authorization="Bearer $token"}}
  Invoke-RestMethod @p
}
function Assert($ok,$label){if(!$ok){throw "FAIL: $label"}; Write-Output "PASS: $label"}
$settings=@{}
Get-Content .env | ForEach-Object {if($_ -match '^([A-Z_]+)=(.*)$'){$settings[$matches[1]]=$matches[2]}}
Assert ((Api GET '/healthz').status -eq 'ok') 'API and MongoDB ready'
$customer="customer-$([guid]::NewGuid().ToString('N'))@example.invalid"
$password="Test9!$([guid]::NewGuid().ToString('N'))"
$null=Api POST '/auth/register' @{name='Demo Customer';email=$customer;password=$password}
$ct=(Api POST '/auth/login' @{email=$customer;password=$password}).token
$at=(Api POST '/auth/login' @{email=$settings.ADMIN_EMAIL;password=$settings.ADMIN_PASSWORD}).token
Assert ($ct -and $at) 'Customer and admin login'
$o=(Api POST '/order/new' @{items=@(@{name='Test Burger';quantity=2;price=25});total=50;notes='Synthetic CSE363 test'} $ct).order
$id=$o._id
Assert ($id -and $o.total -eq 50) 'Order created'
Assert (@((Api GET '/order/mine' $null $ct)|Where-Object {$_._id -eq $id}).Count -eq 1) 'Customer retrieves same order'
Assert (@((Api GET '/admin/dashboard' $null $at).orders|Where-Object {$_._id -eq $id}).Count -eq 1) 'Admin retrieves same order'
$updated=(Api PUT "/admin/orders/$id" @{status='completed'} $at).order
Assert ($updated.status -eq 'completed') 'Admin updates status'
Assert (@((Api GET '/order/mine' $null $ct)|Where-Object {$_._id -eq $id -and $_.status -eq 'completed'}).Count -eq 1) 'Customer sees updated status'
$denied=$false
try {$null=Api GET '/admin/dashboard' $null $ct}catch{$denied=([int]$_.Exception.Response.StatusCode -in @(401,403))}
Assert $denied 'Customer denied admin endpoint'
docker compose up -d --force-recreate --wait --wait-timeout 180
if($LASTEXITCODE -ne 0){throw 'Container recreation failed'}
Assert (@((Api GET '/order/mine' $null $ct)|Where-Object {$_._id -eq $id -and $_.status -eq 'completed'}).Count -eq 1) 'Same order persists after container recreation'
$ports=docker inspect --format '{{json .HostConfig.PortBindings}}' burger-house-cse363-mongodb-1
Assert ($ports -in @('{}','null')) 'MongoDB port not published'
Write-Output "Synthetic order ID: $id"
