$token = "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJ0ZXN0dXNlcjMxMzgiLCJpYXQiOjE3NzQ1MDA4NTUsImV4cCI6MTc3NDU4NzI1NX0.s63NiGRBrexcAqD8pQ9YzOlLVbZn9U3qL9FUdUTw1D2CDB50NI2Oumt5f0BxjKcQk5puDCJuNPBYjujzgf1dag"
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

Write-Host "Testing API endpoints with auth token..."
Write-Host "Token: $token`n"

# Test 1: Get Categories
Write-Host "1. GET /api/categories"
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/categories" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "   SUCCESS: $($response.Count) categories"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "   ERROR: $($_.Exception.Response.StatusCode) - $($_.Exception.Message)"
}

Write-Host "`n2. POST /api/categories (Create)"
$catBody = @{
    name = "Health"
    description = "Health & Fitness"
    icon = "heart"
    color = "#FF6B6B"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/categories" -Method POST -Headers $headers -Body $catBody -ErrorAction Stop
    Write-Host "   SUCCESS: Created category"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "   ERROR: $($_.Exception.Response.StatusCode) - $($_.Exception.Message)"
}

# Test 3: Get Habits
Write-Host "`n3. GET /api/habits"
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/habits" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "   SUCCESS: $($response.Count) habits"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "   ERROR: $($_.Exception.Response.StatusCode) - $($_.Exception.Message)"
}

# Test 4: Get Templates
Write-Host "`n4. GET /api/templates"
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/templates" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "   SUCCESS: $($response.Count) templates"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "   ERROR: $($_.Exception.Response.StatusCode) - $($_.Exception.Message)"
}

# Test 5: Get Goals
Write-Host "`n5. GET /api/goals/active/list"
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/goals/active/list" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "   SUCCESS: $($response.Count) goals"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "   ERROR: $($_.Exception.Response.StatusCode) - $($_.Exception.Message)"
}

# Test 6: Get Analytics Dashboard
Write-Host "`n6. GET /api/analytics/dashboard"
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/analytics/dashboard" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "   SUCCESS: Dashboard data received"
    $response | ConvertTo-Json | Write-Host
} catch {
    Write-Host "   ERROR: $($_.Exception.Response.StatusCode) - $($_.Exception.Message)"
}
