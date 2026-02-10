# Calendar Booking System - API Tests

$BASE_URL = "http://localhost:3000"

Write-Host "=== Calendar Booking System - API Tests ===" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "`nTest 1: Health Check" -ForegroundColor Blue
$response = Invoke-RestMethod -Uri "$BASE_URL/health" -Method Get
$response | ConvertTo-Json | Write-Host

# Test 2: Create User 1
Write-Host "`nTest 2: Create User 1" -ForegroundColor Blue
$user1Response = Invoke-RestMethod -Uri "$BASE_URL/users" -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body @{
    name = "John Doe"
    email = "john@example.com"
    phone = "1234567890"
  } | ConvertTo-Json -AsArray | ConvertFrom-Json

$user1Response | ConvertTo-Json | Write-Host
$USER1_ID = $user1Response.data.id
Write-Host "User 1 ID: $USER1_ID" -ForegroundColor Cyan

# Test 3: Create User 2
Write-Host "`nTest 3: Create User 2" -ForegroundColor Blue
$user2Response = Invoke-RestMethod -Uri "$BASE_URL/users" -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body @{
    name = "Jane Smith"
    email = "jane@example.com"
    phone = "0987654321"
  } | ConvertTo-Json -AsArray | ConvertFrom-Json

$user2Response | ConvertTo-Json | Write-Host
$USER2_ID = $user2Response.data.id
Write-Host "User 2 ID: $USER2_ID" -ForegroundColor Cyan

# Test 4: Get User by ID
Write-Host "`nTest 4: Get User by ID" -ForegroundColor Blue
$response = Invoke-RestMethod -Uri "$BASE_URL/users/$USER1_ID" -Method Get
$response | ConvertTo-Json | Write-Host

# Test 5: Create Meeting 1
Write-Host "`nTest 5: Create Meeting 1 (10:00-11:00)" -ForegroundColor Blue
$meeting1Response = Invoke-RestMethod -Uri "$BASE_URL/meetings" -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body @{
    userId = $USER1_ID
    title = "Team Standup"
    description = "Daily standup meeting"
    startTime = "2026-02-15T10:00:00Z"
    endTime = "2026-02-15T11:00:00Z"
  } | ConvertTo-Json -AsArray | ConvertFrom-Json

$meeting1Response | ConvertTo-Json | Write-Host
$MEETING1_ID = $meeting1Response.data.id
Write-Host "Meeting 1 ID: $MEETING1_ID" -ForegroundColor Cyan

# Test 6: Create Meeting 2 (Different time - should succeed)
Write-Host "`nTest 6: Create Meeting 2 (12:00-13:00 - No Conflict)" -ForegroundColor Blue
$meeting2Response = Invoke-RestMethod -Uri "$BASE_URL/meetings" -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body @{
    userId = $USER1_ID
    title = "Project Discussion"
    description = "Discuss Q1 goals"
    startTime = "2026-02-15T12:00:00Z"
    endTime = "2026-02-15T13:00:00Z"
  } | ConvertTo-Json -AsArray | ConvertFrom-Json

$meeting2Response | ConvertTo-Json | Write-Host
$MEETING2_ID = $meeting2Response.data.id

# Test 7: Try to Create Overlapping Meeting (should fail)
Write-Host "`nTest 7: Create Overlapping Meeting (10:30-11:30 - CONFLICT)" -ForegroundColor Blue
try {
  $response = Invoke-RestMethod -Uri "$BASE_URL/meetings" -Method Post `
    -Headers @{"Content-Type"="application/json"} `
    -Body @{
      userId = $USER1_ID
      title = "Conflicting Meeting"
      startTime = "2026-02-15T10:30:00Z"
      endTime = "2026-02-15T11:30:00Z"
    }
  $response | ConvertTo-Json | Write-Host
} catch {
  Write-Host $_.Exception.Response.Content -ForegroundColor Yellow
}

# Test 8: Get All Meetings
Write-Host "`nTest 8: Get All Meetings" -ForegroundColor Blue
$response = Invoke-RestMethod -Uri "$BASE_URL/meetings" -Method Get
$response | ConvertTo-Json | Write-Host

# Test 9: Get Meetings by User
Write-Host "`nTest 9: Get Meetings by User (User 1)" -ForegroundColor Blue
$response = Invoke-RestMethod -Uri "$BASE_URL/meetings?userId=$USER1_ID" -Method Get
$response | ConvertTo-Json | Write-Host

# Test 10: Update Meeting
Write-Host "`nTest 10: Update Meeting (change title)" -ForegroundColor Blue
$response = Invoke-RestMethod -Uri "$BASE_URL/meetings/$MEETING1_ID" -Method Put `
  -Headers @{"Content-Type"="application/json"} `
  -Body @{
    title = "Updated Team Standup"
  }
$response | ConvertTo-Json | Write-Host

# Test 11: Delete Meeting
Write-Host "`nTest 11: Delete Meeting" -ForegroundColor Blue
$response = Invoke-RestMethod -Uri "$BASE_URL/meetings/$MEETING2_ID" -Method Delete
$response | ConvertTo-Json | Write-Host

# Test 12: Get Meeting by ID (verify it's gone)
Write-Host "`nTest 12: Get Deleted Meeting (should not exist)" -ForegroundColor Blue
try {
  $response = Invoke-RestMethod -Uri "$BASE_URL/meetings/$MEETING2_ID" -Method Get
  $response | ConvertTo-Json | Write-Host
} catch {
  Write-Host $_.Exception.Response.Content -ForegroundColor Yellow
}

Write-Host "`n=== All Tests Completed ===" -ForegroundColor Green
