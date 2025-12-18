# Java OOD AI Assistant Backend - Developer Guide

## Overview
Backend module for Java OOD AI Assistant AI Chatbot developed using Spring Boot.

**Developer**: Team Member  
**Milestone**: 1

---

## Architecture Overview

### Layer Structure
```
Controller Layer (REST API)
    ↓
Service Layer (Business Logic)
    ↓
Repository Layer (Data Access)
    ↓
Model Layer (Entities)
```

---

## Key Components

### 1. **Controllers** (`controller/`)
- `ChatbotController.java` - Main REST API endpoints

#### API Endpoints:
- `POST /api/chat/message` - Send message and get response
- `POST /api/chat/session` - Create new chat session
- `GET /api/chat/history/{sessionId}` - Get conversation history
- `GET /api/chat/session/{sessionId}` - Get session details
- `PUT /api/chat/session/{sessionId}/end` - End a session
- `GET /api/chat/health` - Health check

### 2. **Services** (`service/`)
- `MessageService.java` - Message processing and response generation
- `ConversationManager.java` - Session management (Singleton pattern)

### 3. **Strategy Pattern** (`service/strategy/`)
- `IResponseStrategy.java` - Strategy interface
- `AIResponseStrategy.java` - AI-based responses
- `RuleBasedResponseStrategy.java` - Rule-based responses

### 4. **DTOs** (`dto/`)
- `MessageRequest.java`
- `MessageResponse.java`
- `SessionRequest.java`
- `SessionResponse.java`
- `ConversationHistoryResponse.java`

### 5. **Configuration** (`config/`)
- `WebConfig.java` - CORS and web configuration
- `SecurityConfig.java` - Security configuration

---

## Design Patterns Implemented

### 1. **Strategy Pattern**
- Location: `service/strategy/`
- Purpose: Different response generation strategies
- Implementation: `IResponseStrategy` interface with multiple implementations

### 2. **Singleton Pattern**
- Location: `ConversationManager.java`
- Purpose: Single instance for session management
- Implementation: Spring `@Service` provides singleton behavior

### 3. **Repository Pattern**
- Location: `repository/`
- Purpose: Abstract data access layer
- Implementation: Spring Data JPA repositories

### 4. **Builder Pattern**
- Location: DTOs and Model classes
- Purpose: Flexible object creation
- Implementation: Lombok `@Builder` annotation

### 5. **DTO Pattern**
- Location: `dto/`
- Purpose: Separate API contracts from domain models

---

## OOD Principles Demonstrated

### SOLID Principles:

1. **Single Responsibility Principle (SRP)**
   - Each service class has one responsibility
   - `MessageService` - handles messages only
   - `ConversationManager` - manages sessions only

2. **Open/Closed Principle (OCP)**
   - Strategy pattern allows adding new response strategies without modifying existing code

3. **Liskov Substitution Principle (LSP)**
   - All strategy implementations can substitute `IResponseStrategy`

4. **Interface Segregation Principle (ISP)**
   - Focused interfaces like `IResponseStrategy`

5. **Dependency Inversion Principle (DIP)**
   - Services depend on repository interfaces, not concrete implementations

### Other OOP Concepts:
- **Encapsulation**: Private fields with public methods
- **Abstraction**: Abstract Message class, Strategy interfaces
- **Polymorphism**: Strategy pattern, Message hierarchy
- **Inheritance**: UserMessage and BotMessage extend Message

---

## Setup Instructions

### Prerequisites
- Java 11+
- Maven 3.6+
- PostgreSQL 14+ (or use H2 for development)

### Running the Application

#### Option 1: Using Maven
```bash
mvn clean install
mvn spring-boot:run
```

#### Option 2: Using Dev Profile (H2 Database)
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

#### Option 3: Using IDE
Run `Java OOD AI AssistantApplication.java` as Java application

### Access Points
- API Base URL: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- H2 Console (dev): `http://localhost:8080/h2-console`

---

## Testing the API

### 1. Health Check
```bash
curl http://localhost:8080/api/chat/health
```

### 2. Create Session (requires user in database)
```bash
curl -X POST http://localhost:8080/api/chat/session \
  -H "Content-Type: application/json" \
  -d '{"userId": 1}'
```

### 3. Send Message
```bash
curl -X POST http://localhost:8080/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"sessionId": 1, "content": "What is Singleton pattern?"}'
```

### 4. Get History
```bash
curl http://localhost:8080/api/chat/history/1
```

---

## Database Schema

### Tables Created:
- `users` - User accounts
- `sessions` - Conversation sessions
- `messages` - All messages (user and bot)

### Relationships:
- User → Sessions (One-to-Many)
- Session → Messages (One-to-Many)

---

## Testing

### Running Tests
```bash
mvn test
```

### Test Coverage
- `MessageServiceTest.java` - Service layer unit tests
- Uses JUnit 5 and Mockito for mocking

---

## Future Enhancements (Milestone 2+)

1. **Authentication & Authorization**
   - JWT token implementation
   - User registration and login

2. **AI Integration**
   - Actual OpenAI API integration
   - Context management for conversations

3. **Advanced Features**
   - Code syntax highlighting in responses
   - Export conversation history
   - Search functionality

---

## Dependencies

Key dependencies in `pom.xml`:
- Spring Boot Web
- Spring Data JPA
- Spring Security
- PostgreSQL Driver
- H2 Database (testing)
- Lombok
- JWT (jjwt)
- Swagger/OpenAPI
- JUnit 5 & Mockito

---

## Code Quality

### Best Practices Followed:
- ✅ Meaningful variable and method names
- ✅ Comprehensive JavaDoc comments
- ✅ Proper exception handling
- ✅ Input validation with `@Valid`
- ✅ Separation of concerns
- ✅ RESTful API design

---

## Contact

**Developer**: Team Member  
**Team**: Team 2  
**Course**: CSYE6200 - Concepts of Object-Oriented Design  
**Institution**: Northeastern University

---

## Notes for Team Members

### For Team Member (Database):
- Model classes are in `model/`
- Repository interfaces are in `repository/`
- You can modify entities and add more fields as needed

### For Team Member (Frontend):
- API endpoints are documented above
- DTOs define the request/response format
- CORS is enabled for frontend integration

### For Team Member (Testing/AI):
- Test structure is in `src/test/java`
- AI strategy is in `service/strategy/AIResponseStrategy.java`
- Add OpenAI API key in `application.properties`

