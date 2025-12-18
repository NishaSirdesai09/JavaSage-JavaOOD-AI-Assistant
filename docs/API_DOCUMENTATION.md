# Java OOD AI Assistant API Documentation

## Base URL
```
http://localhost:8080/api
```

---

## Authentication
Currently using basic security for Milestone 1. JWT authentication will be implemented in Milestone 2.

---

## Endpoints

### 1. Health Check

**Endpoint**: `GET /chat/health`

**Description**: Check if the API is running

**Response**:
```
200 OK
"Java OOD AI Assistant Chatbot API is running!"
```

**Example**:
```bash
curl http://localhost:8080/api/chat/health
```

---

### 2. Create Chat Session

**Endpoint**: `POST /chat/session`

**Description**: Create a new chat session for a user

**Request Body**:
```json
{
  "userId": 1
}
```

**Response**: `201 Created`
```json
{
  "sessionId": 1,
  "userId": 1,
  "startTime": "2025-11-18T10:30:00",
  "endTime": null,
  "isActive": true,
  "messageCount": 0
}
```

**Example**:
```bash
curl -X POST http://localhost:8080/api/chat/session \
  -H "Content-Type: application/json" \
  -d '{"userId": 1}'
```

---

### 3. Send Message

**Endpoint**: `POST /chat/message`

**Description**: Send a message and receive bot response

**Request Body**:
```json
{
  "sessionId": 1,
  "content": "What is the Singleton pattern?"
}
```

**Response**: `200 OK`
```json
{
  "messageId": 2,
  "content": "The Singleton pattern ensures a class has only one instance...",
  "senderType": "BOT",
  "timestamp": "2025-11-18T10:31:00",
  "responseSource": "AI_STRATEGY",
  "confidenceScore": 0.95
}
```

**Example**:
```bash
curl -X POST http://localhost:8080/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"sessionId": 1, "content": "Explain SOLID principles"}'
```

---

### 4. Get Conversation History

**Endpoint**: `GET /chat/history/{sessionId}`

**Description**: Retrieve all messages from a session

**Path Parameters**:
- `sessionId` (Long): ID of the session

**Response**: `200 OK`
```json
{
  "sessionId": 1,
  "totalMessages": 4,
  "messages": [
    {
      "messageId": 1,
      "content": "What is Singleton?",
      "senderType": "USER",
      "timestamp": "2025-11-18T10:30:00",
      "responseSource": null,
      "confidenceScore": null
    },
    {
      "messageId": 2,
      "content": "The Singleton pattern...",
      "senderType": "BOT",
      "timestamp": "2025-11-18T10:30:05",
      "responseSource": "AI_STRATEGY",
      "confidenceScore": 0.95
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:8080/api/chat/history/1
```

---

### 5. Get Session Details

**Endpoint**: `GET /chat/session/{sessionId}`

**Description**: Get details of a specific session

**Path Parameters**:
- `sessionId` (Long): ID of the session

**Response**: `200 OK`
```json
{
  "sessionId": 1,
  "userId": 1,
  "startTime": "2025-11-18T10:30:00",
  "endTime": null,
  "isActive": true,
  "messageCount": 4
}
```

**Example**:
```bash
curl http://localhost:8080/api/chat/session/1
```

---

### 6. End Session

**Endpoint**: `PUT /chat/session/{sessionId}/end`

**Description**: End an active chat session

**Path Parameters**:
- `sessionId` (Long): ID of the session

**Response**: `200 OK`

**Example**:
```bash
curl -X PUT http://localhost:8080/api/chat/session/1/end
```

---

## Error Responses

### 400 Bad Request
```json
{
  "timestamp": "2025-11-18T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed"
}
```

### 404 Not Found
```json
{
  "timestamp": "2025-11-18T10:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "Session not found"
}
```

### 500 Internal Server Error
```json
{
  "timestamp": "2025-11-18T10:30:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

---

## Response Strategies

### AI Strategy
- Triggered for: Complex OOD questions
- Source: `AI_STRATEGY`
- Keywords: design patterns, SOLID, inheritance, polymorphism

### Rule-Based Strategy
- Triggered for: Simple greetings and commands
- Source: `RULE_BASED_STRATEGY`
- Keywords: hello, hi, help, thanks, bye

---

## Sample Conversation Flow

```bash
# 1. Create session
curl -X POST http://localhost:8080/api/chat/session \
  -H "Content-Type: application/json" \
  -d '{"userId": 1}'
# Response: sessionId = 1

# 2. Send greeting
curl -X POST http://localhost:8080/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"sessionId": 1, "content": "hello"}'
# Response: "Hello! I'm Java OOD AI Assistant..."

# 3. Ask OOD question
curl -X POST http://localhost:8080/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"sessionId": 1, "content": "What is Factory pattern?"}'
# Response: Detailed explanation

# 4. Get history
curl http://localhost:8080/api/chat/history/1

# 5. End session
curl -X PUT http://localhost:8080/api/chat/session/1/end
```

---

## Testing with Postman

### Import Collection
Create a new Postman collection with the following requests:

1. **Health Check**
   - Method: GET
   - URL: `{{baseUrl}}/chat/health`

2. **Create Session**
   - Method: POST
   - URL: `{{baseUrl}}/chat/session`
   - Body: `{"userId": 1}`

3. **Send Message**
   - Method: POST
   - URL: `{{baseUrl}}/chat/message`
   - Body: `{"sessionId": 1, "content": "your question"}`

### Environment Variables
```
baseUrl: http://localhost:8080/api
```

---

## Rate Limiting
Not implemented in Milestone 1. Will be added in future milestones.

---

## Swagger/OpenAPI
Access interactive API documentation at:
```
http://localhost:8080/swagger-ui.html
```

---

**Last Updated**: November 18, 2025  
**Developer**: Team Member  
**Version**: 1.0 (Milestone 1)

