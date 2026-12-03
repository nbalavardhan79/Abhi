$connection = Get-NetTCPConnection -LocalPort 64809 -State Listen -ErrorAction SilentlyContinue
if ($connection) {
    Stop-Process -Id $connection.OwningProcess -Force
}

$env:BROWSER = 'none'
$env:PORT = '64809'
$env:WDS_SOCKET_HOST = 'localhost'
$env:WDS_SOCKET_PORT = '64809'
$env:WDS_SOCKET_PATH = '/ws'
react-scripts start
