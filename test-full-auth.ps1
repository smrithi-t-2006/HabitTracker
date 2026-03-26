$uri = "http://localhost:8080/api/auth/register"
$username = "testuser" + (Get-Random -Maximum 10000)
$body = @{
    username = $username
    email = "test$((Get-Random))@example.com"
    password = "testpass123"
    fullName = "Test User"
} | ConvertTo-Json

Write-Host "Registering user: $username"
Write-Host "Request body: $body"

try {
    $response = Invoke-RestMethod -Uri $uri -Method POST -ContentType "application/json" -Body $body -ErrorAction Stop
    Write-Host "SUCCESS - Response:"
    $response | ConvertTo-Json | Write-Host
    
    # Now try to login
    Write-Host "`nAttempting login..."
    $loginBody = @{
        username = $username
        password = "testpass123"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -ContentType "application/json" -Body $loginBody -ErrorAction Stop
    Write-Host "LOGIN SUCCESS - Response:"
    $loginResponse | ConvertTo-Json | Write-Host
    
} catch {
    Write-Host "ERROR - Status Code: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Message: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $body_response = $reader.ReadToEnd()
        Write-Host "Response Body: $body_response"
    }
}
