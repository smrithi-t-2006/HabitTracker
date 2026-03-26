$uri = "http://localhost:8080/api/auth/register"
$body = @{
    username = "testuser123"
    email = "test@example.com"
    password = "testpass123"
    fullName = "Test User"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri $uri -Method POST -ContentType "application/json" -Body $body -ErrorAction Stop
    Write-Host "SUCCESS - Response:"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "ERROR - Status Code: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Message: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $body = $reader.ReadToEnd()
        Write-Host "Response Body: $body"
    }
}
