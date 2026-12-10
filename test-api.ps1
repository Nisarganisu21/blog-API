$global:UseBasicParsing = $true

Write-Host "=== Testing Blog API ===" -ForegroundColor Green

Write-Host "`n1. Health Check" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -Method GET -UseBasicParsing
    Write-Host $response.Content -ForegroundColor Cyan
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "Make sure the server is running on port 5000" -ForegroundColor Red
    exit 1
}

Write-Host "`n2. Register User" -ForegroundColor Yellow
try {
    $body = @{
        name = "John Doe"
        email = "john@example.com"
        password = "password123"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/register' -Method POST -ContentType 'application/json' -Body $body -UseBasicParsing
    Write-Host $response.Content -ForegroundColor Cyan
    $script:token = ($response.Content | ConvertFrom-Json).data.token
} catch {
    Write-Host "Register Error (may already exist): $_" -ForegroundColor Yellow
}

Write-Host "`n3. Login" -ForegroundColor Yellow
try {
    $body = @{
        email = "john@example.com"
        password = "password123"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/login' -Method POST -ContentType 'application/json' -Body $body -UseBasicParsing
    Write-Host $response.Content -ForegroundColor Cyan
    $script:token = ($response.Content | ConvertFrom-Json).data.token
    Write-Host "`nToken obtained successfully!" -ForegroundColor Green
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n4. Get Profile (Authenticated)" -ForegroundColor Yellow
try {
    $headers = @{ Authorization = "Bearer $script:token" }
    $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/me' -Method GET -Headers $headers -UseBasicParsing
    Write-Host $response.Content -ForegroundColor Cyan
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n5. Create a Post (Authenticated)" -ForegroundColor Yellow
try {
    $body = @{
        title = "My First Blog Post"
        content = "This is the content of my first blog post. It has enough characters to pass validation."
        tags = @("javascript", "nodejs", "blog")
    } | ConvertTo-Json
    
    $headers = @{ Authorization = "Bearer $script:token" }
    $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/posts' -Method POST -ContentType 'application/json' -Body $body -Headers $headers -UseBasicParsing
    Write-Host $response.Content -ForegroundColor Cyan
    $script:postId = ($response.Content | ConvertFrom-Json).data._id
    Write-Host "`nPost created with ID: $script:postId" -ForegroundColor Green
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n6. Get All Posts" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/posts' -Method GET -UseBasicParsing
    Write-Host $response.Content -ForegroundColor Cyan
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host "`n7. Get Single Post by ID" -ForegroundColor Yellow
if ($script:postId) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/api/posts/$script:postId" -Method GET -UseBasicParsing
        Write-Host $response.Content -ForegroundColor Cyan
    } catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}

Write-Host "`n8. Update Post (Authenticated)" -ForegroundColor Yellow
if ($script:postId) {
    try {
        $body = @{
            title = "My Updated First Blog Post"
            content = "This is the updated content of my first blog post. It has enough characters to pass validation."
        } | ConvertTo-Json
        
        $headers = @{ Authorization = "Bearer $script:token" }
        $response = Invoke-WebRequest -Uri "http://localhost:5000/api/posts/$script:postId" -Method PUT -ContentType 'application/json' -Body $body -Headers $headers -UseBasicParsing
        Write-Host $response.Content -ForegroundColor Cyan
    } catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}

Write-Host "`n9. Delete Post (Authenticated)" -ForegroundColor Yellow
if ($script:postId) {
    try {
        $headers = @{ Authorization = "Bearer $script:token" }
        $response = Invoke-WebRequest -Uri "http://localhost:5000/api/posts/$script:postId" -Method DELETE -Headers $headers -UseBasicParsing
        Write-Host $response.Content -ForegroundColor Cyan
    } catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}

Write-Host "`n=== All Tests Completed Successfully ===" -ForegroundColor Green

