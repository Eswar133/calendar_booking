#!/usr/bin/env bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

echo -e "${BLUE}=== Calendar Booking System - API Tests ===${NC}\n"

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
curl -s -X GET "$BASE_URL/health" | jq . || echo "Failed"
echo -e "\n"

# Test 2: Create User 1
echo -e "${BLUE}Test 2: Create User 1${NC}"
USER1=$(curl -s -X POST "$BASE_URL/users" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  }')
echo "$USER1" | jq .
USER1_ID=$(echo "$USER1" | jq -r '.data.id')
echo -e "User 1 ID: $USER1_ID\n"

# Test 3: Create User 2
echo -e "${BLUE}Test 3: Create User 2${NC}"
USER2=$(curl -s -X POST "$BASE_URL/users" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "0987654321"
  }')
echo "$USER2" | jq .
USER2_ID=$(echo "$USER2" | jq -r '.data.id')
echo -e "User 2 ID: $USER2_ID\n"

# Test 4: Get User by ID
echo -e "${BLUE}Test 4: Get User by ID${NC}"
curl -s -X GET "$BASE_URL/users/$USER1_ID" | jq .
echo -e "\n"

# Test 5: Create Meeting 1
echo -e "${BLUE}Test 5: Create Meeting 1 (10:00-11:00)${NC}"
MEETING1=$(curl -s -X POST "$BASE_URL/meetings" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": $USER1_ID,
    \"title\": \"Team Standup\",
    \"description\": \"Daily standup meeting\",
    \"startTime\": \"2026-02-15T10:00:00Z\",
    \"endTime\": \"2026-02-15T11:00:00Z\"
  }")
echo "$MEETING1" | jq .
MEETING1_ID=$(echo "$MEETING1" | jq -r '.data.id')
echo -e "Meeting 1 ID: $MEETING1_ID\n"

# Test 6: Create Meeting 2 (Different time - should succeed)
echo -e "${BLUE}Test 6: Create Meeting 2 (12:00-13:00 - No Conflict)${NC}"
MEETING2=$(curl -s -X POST "$BASE_URL/meetings" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": $USER1_ID,
    \"title\": \"Project Discussion\",
    \"description\": \"Discuss Q1 goals\",
    \"startTime\": \"2026-02-15T12:00:00Z\",
    \"endTime\": \"2026-02-15T13:00:00Z\"
  }")
echo "$MEETING2" | jq .
MEETING2_ID=$(echo "$MEETING2" | jq -r '.data.id')
echo -e "\n"

# Test 7: Try to Create Overlapping Meeting (should fail)
echo -e "${BLUE}Test 7: Create Overlapping Meeting (10:30-11:30 - CONFLICT)${NC}"
curl -s -X POST "$BASE_URL/meetings" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": $USER1_ID,
    \"title\": \"Conflicting Meeting\",
    \"startTime\": \"2026-02-15T10:30:00Z\",
    \"endTime\": \"2026-02-15T11:30:00Z\"
  }" | jq .
echo -e "\n"

# Test 8: Get All Meetings
echo -e "${BLUE}Test 8: Get All Meetings${NC}"
curl -s -X GET "$BASE_URL/meetings" | jq .
echo -e "\n"

# Test 9: Get Meetings by User
echo -e "${BLUE}Test 9: Get Meetings by User (User 1)${NC}"
curl -s -X GET "$BASE_URL/meetings?userId=$USER1_ID" | jq .
echo -e "\n"

# Test 10: Update Meeting
echo -e "${BLUE}Test 10: Update Meeting (change title)${NC}"
curl -s -X PUT "$BASE_URL/meetings/$MEETING1_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Team Standup"
  }' | jq .
echo -e "\n"

# Test 11: Delete Meeting
echo -e "${BLUE}Test 11: Delete Meeting${NC}"
curl -s -X DELETE "$BASE_URL/meetings/$MEETING2_ID" | jq .
echo -e "\n"

# Test 12: Get Meeting by ID (verify it's gone)
echo -e "${BLUE}Test 12: Get Deleted Meeting (should not exist)${NC}"
curl -s -X GET "$BASE_URL/meetings/$MEETING2_ID" | jq .
echo -e "\n"

echo -e "${GREEN}=== All Tests Completed ===${NC}"
