# Calendar Booking System

A backend service that allows users to schedule meetings while preventing overlapping time slots.

## Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Sequelize ORM** - Object-Relational Mapping for database
- **SQLite** - Lightweight SQL database
- **Dotenv** - Environment variable management

## Project Structure

```
src/
├── config/              # Configuration files
│   ├── database.js      # Database configuration
│   └── db.js            # Sequelize instance
├── middlewares/         # Express middlewares
│   └── errorHandler.js  # Global error handling
├── modules/
│   ├── user/
│   │   ├── model/
│   │   │   └── User.js          # User Sequelize model
│   │   ├── service/
│   │   │   └── UserService.js   # Business logic for users
│   │   ├── controller/
│   │   │   └── UserController.js # HTTP request handlers
│   │   └── routes/
│   │       └── userRoutes.js     # Express routes
│   └── meeting/
│       ├── model/
│       │   └── Meeting.js        # Meeting Sequelize model
│       ├── service/
│       │   └── MeetingService.js # Business logic & conflict detection
│       ├── controller/
│       │   └── MeetingController.js # HTTP request handlers
│       └── routes/
│           └── meetingRoutes.js  # Express routes
├── utils/               # Utility functions
└── app.js               # Main Express application
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd calendar_booking
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```
   NODE_ENV=development
   PORT=3000
   DB_PATH=./database.sqlite
   ```

4. **Start the server**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## API Documentation

### User APIs

#### 1. Create User
- **Endpoint:** `POST /users`
- **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  }
  ```
- **Response (201):**
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "createdAt": "2026-02-10T12:00:00.000Z",
      "updatedAt": "2026-02-10T12:00:00.000Z"
    },
    "message": "User created successfully"
  }
  ```

#### 2. Get User by ID
- **Endpoint:** `GET /users/:id`
- **Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "Meetings": [...]
    },
    "message": "User retrieved successfully"
  }
  ```

#### 3. Get All Users
- **Endpoint:** `GET /users`
- **Response (200):**
  ```json
  {
    "success": true,
    "data": [...],
    "message": "Users retrieved successfully"
  }
  ```

### Meeting APIs

#### 1. Create Meeting
- **Endpoint:** `POST /meetings`
- **Request Body:**
  ```json
  {
    "userId": 1,
    "title": "Team Meeting",
    "description": "Quarterly planning",
    "startTime": "2026-02-15T10:00:00Z",
    "endTime": "2026-02-15T11:00:00Z"
  }
  ```
- **Response (201):**
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "userId": 1,
      "title": "Team Meeting",
      "description": "Quarterly planning",
      "startTime": "2026-02-15T10:00:00.000Z",
      "endTime": "2026-02-15T11:00:00.000Z",
      "createdAt": "2026-02-10T12:00:00.000Z",
      "updatedAt": "2026-02-10T12:00:00.000Z"
    },
    "message": "Meeting created successfully"
  }
  ```
- **Response (400) - Conflict:**
  ```json
  {
    "success": false,
    "statusCode": 400,
    "message": "Time slot already booked"
  }
  ```

#### 2. Get Meeting by ID
- **Endpoint:** `GET /meetings/:id`
- **Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "userId": 1,
      "title": "Team Meeting",
      "User": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
  }
  ```

#### 3. Get All Meetings
- **Endpoint:** `GET /meetings`
- **Query Parameters (Optional):**
  - `userId` - Filter by user ID
  - `startDate` - Filter from this date (ISO format)
  - `endDate` - Filter until this date (ISO format)
- **Example:** `GET /meetings?userId=1&startDate=2026-02-01&endDate=2026-02-28`

#### 4. Update Meeting
- **Endpoint:** `PUT /meetings/:id`
- **Request Body:** (provide only fields to update)
  ```json
  {
    "title": "Updated Team Meeting",
    "startTime": "2026-02-15T14:00:00Z",
    "endTime": "2026-02-15T15:00:00Z"
  }
  ```
- **Note:** If you update the time, conflict detection will run again

#### 5. Delete Meeting
- **Endpoint:** `DELETE /meetings/:id`
- **Response (200):**
  ```json
  {
    "success": true,
    "message": "Meeting deleted successfully"
  }
  ```

## Key Concepts

### Conflict Detection Algorithm

Two meetings conflict if:
```
existing.startTime < new.endTime
AND
existing.endTime > new.startTime
```

**Example:**
- User has meeting from 2:00 PM - 3:00 PM
- Trying to book 2:30 PM - 3:30 PM
- Result: **CONFLICT** ❌

This logic is implemented in `MeetingService.checkConflict()` method.

### Validation Rules

1. **startTime < endTime** - Start must be before end
2. **All required fields provided** - userId, title, startTime, endTime
3. **Valid date format** - ISO 8601 format accepted
4. **User must exist** - Before creating a meeting
5. **No time overlaps** - Critical business rule

### Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(15),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### Meetings Table
```sql
CREATE TABLE meetings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes for efficient conflict detection
  INDEX (user_id),
  INDEX (start_time, end_time)
);
```

## Error Handling

All endpoints return proper HTTP status codes:

- **200** - OK
- **201** - Created
- **400** - Bad Request (validation error, conflict)
- **404** - Not Found
- **500** - Internal Server Error

## Architecture Explanation

### Service Layer
- Contains all business logic
- Handles validation and conflict checking
- Returns consistent response structure
- Independent of HTTP layer

### Controller Layer
- Handles HTTP requests/responses
- Calls service methods
- Maps services responses to HTTP status codes
- Validates input parameters

### Database Layer (Sequelize Models)
- Defines table structure
- Enforces constraints
- Handles associations (User → Meetings)
- Provides query interface

### Routes
- Maps HTTP methods to controllers
- Defines API endpoints
- Simple and clean routing

## Testing the API

### Using cURL

**Create a User:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  }'
```

**Create a Meeting:**
```bash
curl -X POST http://localhost:3000/meetings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "title": "Team Meeting",
    "startTime": "2026-02-15T10:00:00Z",
    "endTime": "2026-02-15T11:00:00Z"
  }'
```

**Try to Create Overlapping Meeting:**
```bash
curl -X POST http://localhost:3000/meetings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "title": "Another Meeting",
    "startTime": "2026-02-15T10:30:00Z",
    "endTime": "2026-02-15T11:30:00Z"
  }'
```

Response: `400 Bad Request - "Time slot already booked"`

### Using Postman
Import the requests above into Postman for easier testing.

## Notes

- Sequelize automatically creates the SQLite database file
- Timestamps are automatically added (createdAt, updatedAt)
- Relationships are defined: User.hasMany(Meeting)
- Indexes are created for efficient querying
- All dates should be in ISO 8601 format

## Future Enhancements (Bonus Features)

- [ ] JWT Authentication
- [ ] Pagination for meetings list
- [ ] Unit tests with Jest
- [ ] Soft delete for meetings
- [ ] Logging system (Winston)
- [ ] Rate limiting
- [ ] Caching with Redis

## License

ISC
