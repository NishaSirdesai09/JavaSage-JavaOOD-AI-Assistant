# API Testing Guide - Java OOD AI Assistant

**Author**: Team Member  
**Purpose**: Guide for testing all REST API endpoints

---

## Prerequisites

1. Backend running on `http://localhost:8080`
2. Postman or cURL installed
3. Test user created in database (or use test data)

---

## Test Data Setup

Run the test data SQL script:
```bash
# For H2 (dev profile)
# Access H2 console: http://localhost:8080/h2-console
# Run: src/test/resources/test-data.sql
```

---

## API Endpoints Testing

### 1. Health Check

**Request:**
```bash
curl http://localhost:8080/api/chat/health
```

**Expected Response:**
```
200 OK
"Java OOD AI Assistant Chatbot API is running!"
```

---

### 2. Create Session

**Request:**
```bash
curl -X POST http://localhost:8080/api/chat/session \
  -H "Content-Type: application/json" \
  -d '{"userId": 1}'
```

**Expected Response:**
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

**Test Cases:**
- ✅ Valid userId
- ❌ Invalid userId (should return 500)
- ❌ Missing userId (should return 400)

---

### 3. Send Message

**Request:**
```bash
curl -X POST http://localhost:8080/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": 1,
    "content": "What is Singleton pattern?"
  }'
```

**Expected Response:**
```json
{
  "messageId": 2,
  "content": "The Singleton pattern ensures...",
  "senderType": "BOT",
  "timestamp": "2025-11-18T10:31:00",
  "responseSource": "AI_STRATEGY",
  "confidenceScore": 0.95
}
```

**Test Cases:**
- ✅ Valid message with sessionId
- ✅ Rule-based response (hello, hi, help)
- ✅ AI-based response (OOD questions)
- ❌ Invalid sessionId
- ❌ Empty content
- ❌ Missing fields

---

### 4. Get Conversation History

**Request:**
```bash
curl http://localhost:8080/api/chat/history/1
```

**Expected Response:**
```json
{
  "sessionId": 1,
  "totalMessages": 4,
  "messages": [
    {
      "messageId": 1,
      "content": "What is Singleton?",
      "senderType": "USER",
      "timestamp": "2025-11-18T10:30:00"
    },
    {
      "messageId": 2,
      "content": "The Singleton pattern...",
      "senderType": "BOT",
      "timestamp": "2025-11-18T10:30:05"
    }
  ]
}
```

**Test Cases:**
- ✅ Valid sessionId with messages
- ✅ Empty session (no messages)
- ❌ Invalid sessionId (should return 404)

---

### 5. Get Session Details

**Request:**
```bash
curl http://localhost:8080/api/chat/session/1
```

**Expected Response:**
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

---

### 6. End Session

**Request:**
```bash
curl -X PUT http://localhost:8080/api/chat/session/1/end
```

**Expected Response:**
```
200 OK
```

**Verify:**
- Session isActive should be false
- endTime should be set

---

## Postman Collection

### Import Collection

Create a new Postman collection with these requests:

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
   - Body: `{"sessionId": 1, "content": "hello"}`

4. **Get History**
   - Method: GET
   - URL: `{{baseUrl}}/chat/history/{{sessionId}}`

5. **Get Session**
   - Method: GET
   - URL: `{{baseUrl}}/chat/session/{{sessionId}}`

6. **End Session**
   - Method: PUT
   - URL: `{{baseUrl}}/chat/session/{{sessionId}}/end`

### Environment Variables

```
baseUrl: http://localhost:8080/api
sessionId: 1
userId: 1
```

---

## Test Scenarios

### Scenario 1: Complete Conversation Flow

1. Create session → Get sessionId
2. Send message "hello" → Should get rule-based response
3. Send message "What is Factory pattern?" → Should get AI response
4. Get history → Should see all messages
5. End session → Session should be inactive

### Scenario 2: Error Handling

1. Send message with invalid sessionId → Should return 500
2. Create session with invalid userId → Should return 500
3. Get history for non-existent session → Should return 404

### Scenario 3: Strategy Selection

1. Send "hello" → RuleBasedResponseStrategy
2. Send "hi" → RuleBasedResponseStrategy
3. Send "What is inheritance?" → AIResponseStrategy
4. Send "Explain SOLID" → AIResponseStrategy

---

## Performance Testing

### Load Test (Optional)

```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:8080/api/chat/health
```

### Response Time Targets

- Health check: < 50ms
- Create session: < 200ms
- Send message: < 500ms
- Get history: < 300ms

---

## Test Results Template

| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| GET /health | ✅ | 45ms | Working |
| POST /session | ✅ | 180ms | Working |
| POST /message | ✅ | 420ms | Working |
| GET /history | ✅ | 250ms | Working |
| GET /session | ✅ | 150ms | Working |
| PUT /session/end | ✅ | 120ms | Working |

---

## Troubleshooting

### CORS Errors
- Check WebConfig.java CORS settings
- Verify frontend URL is allowed

### 500 Internal Server Error
- Check application logs
- Verify database connection
- Check if entities are properly configured

### 404 Not Found
- Verify endpoint URL
- Check if session/user exists

---

**Last Updated**: November 18, 2025  
**Status**: Ready for Testing ✅

