# Milestone 1 Submission

## Project Group Number/Name
**Team 2 - Java OOD AI Assistant**

---

## Project Topic/Name
**Java OOD AI Assistant: AI-Powered Learning Assistant for Java Object-Oriented Design**

---

## Problem Statement

Students enrolled in Object-Oriented Design courses often face challenges in understanding complex OOD concepts, design patterns, and their practical implementations in Java. Traditional learning resources such as textbooks and static documentation lack the interactive and personalized guidance needed to address specific student queries in real-time. Many students struggle to connect theoretical concepts like SOLID principles, inheritance, and polymorphism with their practical applications in code. Java OOD AI Assistant addresses this gap by providing an intelligent, conversational AI assistant that helps students learn OOD concepts through interactive dialogue, code examples, and contextual explanations. The system will serve as a 24/7 learning companion that can answer questions, provide design pattern recommendations, explain Java implementations, and guide students through complex OOD scenarios tailored to the CSYE6200 curriculum.

---

## UML Diagram

### High-Level Class Diagram

```
┌─────────────────────────┐
│   ChatbotController     │
│   <<REST Controller>>   │
├─────────────────────────┤
│ - messageService        │
│ - sessionManager        │
├─────────────────────────┤
│ + sendMessage()         │
│ + getHistory()          │
│ + createSession()       │
└───────────┬─────────────┘
            │
            │ uses
            ▼
┌─────────────────────────┐         ┌──────────────────────┐
│    MessageService       │◄───────│  IResponseStrategy   │
│    <<Service>>          │         │  <<Interface>>       │
├─────────────────────────┤         ├──────────────────────┤
│ - conversationManager   │         │ + generateResponse() │
│ - responseStrategy      │         └──────────┬───────────┘
│ - messageRepository     │                    │
├─────────────────────────┤         ┌──────────┴───────────┐
│ + processMessage()      │         │                      │
│ + saveMessage()         │    ┌────┴─────────┐   ┌───────┴────────┐
│ + retrieveHistory()     │    │ AIResponse   │   │ RuleResponse   │
└───────────┬─────────────┘    │ Strategy     │   │ Strategy       │
            │                  └──────────────┘   └────────────────┘
            │ uses
            ▼
┌─────────────────────────┐
│  ConversationManager    │
│  <<Singleton>>          │
├─────────────────────────┤
│ - instance              │
│ - activeSessions        │
├─────────────────────────┤
│ + getInstance()         │
│ + createSession()       │
│ + getSession()          │
│ + endSession()          │
└───────────┬─────────────┘
            │
            │ manages
            ▼
┌─────────────────────────┐         ┌──────────────────────┐
│   Session               │         │    User              │
├─────────────────────────┤         ├──────────────────────┤
│ - sessionId             │         │ - userId             │
│ - user                  │◄────────│ - username           │
│ - messages              │         │ - email              │
│ - startTime             │         │ - createdAt          │
│ - context               │         └──────────────────────┘
├─────────────────────────┤
│ + addMessage()          │
│ + getContext()          │
└───────────┬─────────────┘
            │
            │ contains
            ▼
┌─────────────────────────┐
│    Message              │
│  <<Abstract>>           │
├─────────────────────────┤
│ - messageId             │
│ - content               │
│ - timestamp             │
│ - sender                │
├─────────────────────────┤
│ + getMessage()          │
└───────────┬─────────────┘
            │
      ┌─────┴─────┐
      │           │
┌─────┴──────┐ ┌──┴───────────┐
│ UserMessage│ │ BotMessage   │
└────────────┘ └──────────────┘


┌─────────────────────────┐
│  MessageRepository      │
│  <<Interface>>          │
├─────────────────────────┤
│ + save()                │
│ + findBySessionId()     │
│ + findByUserId()        │
└─────────────────────────┘
```

### ER Diagram

```
┌──────────────────┐         ┌──────────────────┐
│      USER        │         │    SESSION       │
├──────────────────┤         ├──────────────────┤
│ PK user_id       │1      * │ PK session_id    │
│    username      │─────────│ FK user_id       │
│    email         │         │    start_time    │
│    password_hash │         │    end_time      │
│    created_at    │         │    context_data  │
└──────────────────┘         └────────┬─────────┘
                                      │
                                      │1
                                      │
                                      │*
                            ┌─────────┴─────────┐
                            │     MESSAGE       │
                            ├───────────────────┤
                            │ PK message_id     │
                            │ FK session_id     │
                            │    content        │
                            │    sender_type    │
                            │    timestamp      │
                            │    message_type   │
                            └───────────────────┘
```

---

## Object-Oriented Concepts to be Implemented

### Core OOP Principles:
1. **Encapsulation**: All entity classes will have private fields with public getter/setter methods. Business logic will be encapsulated within service classes.

2. **Inheritance**: Message class hierarchy (Abstract Message class → UserMessage, BotMessage, SystemMessage)

3. **Polymorphism**: 
   - Interface-based polymorphism with IResponseStrategy
   - Method overloading in service methods
   - Runtime polymorphism for message processing

4. **Abstraction**: 
   - Abstract Message class
   - Repository interfaces for data access layer
   - Service interfaces for business logic

### SOLID Principles:
1. **Single Responsibility Principle (SRP)**: Each class has one well-defined purpose
   - MessageService: handles message processing
   - ConversationManager: manages sessions
   - ResponseStrategy: generates responses

2. **Open/Closed Principle (OCP)**: System is open for extension through strategy pattern for response generation

3. **Liskov Substitution Principle (LSP)**: Message subtypes can be used interchangeably

4. **Interface Segregation Principle (ISP)**: Focused interfaces like IResponseStrategy, MessageRepository

5. **Dependency Inversion Principle (DIP)**: High-level modules depend on abstractions (interfaces), not concrete implementations

### Design Patterns:
1. **Strategy Pattern**: For different response generation strategies (AI-based, rule-based)

2. **Singleton Pattern**: ConversationManager to ensure single instance managing all sessions

3. **Factory Pattern**: MessageFactory for creating different types of messages

4. **Repository Pattern**: Data access abstraction layer

5. **Observer Pattern**: For real-time message notifications (future enhancement)

6. **Builder Pattern**: For complex object creation (Session, Message with multiple attributes)

---

## Tech Stack

### Backend:
- **Language**: Java 11+
- **Framework**: Spring Boot 2.7+
- **Build Tool**: Maven
- **ORM**: Hibernate/JPA
- **API**: RESTful APIs with Spring Web
- **Security**: Spring Security (JWT-based authentication)

### Database:
- **Primary**: PostgreSQL 14+
- **Cache**: Redis (for session management)

### Frontend:
- **Framework**: React 18+ with TypeScript
- **UI Library**: Material-UI / Ant Design
- **State Management**: Redux Toolkit
- **HTTP Client**: Axios

### AI Integration:
- **NLP Service**: OpenAI GPT-4 API / Azure OpenAI
- **Alternative**: Local model with Hugging Face Transformers

### DevOps & Tools:
- **Version Control**: Git/GitHub
- **Documentation**: Swagger/OpenAPI
- **Testing**: JUnit 5, Mockito, Spring Boot Test
- **CI/CD**: GitHub Actions

---

## Functionalities to be Implemented by End of Milestone 1

### Core Backend Features:

1. **Spring Boot Setup & Configuration**
   - Maven project configuration with all dependencies
   - Application properties and configuration files
   - Database connectivity setup (PostgreSQL/H2)
   - Basic security configuration

2. **Database Schema & Models**
   - User entity with JPA annotations
   - Session entity for conversation tracking
   - Message entity hierarchy (abstract base class)
   - UserMessage and BotMessage concrete implementations
   - Repository interfaces for data access

3. **Service Layer Implementation**
   - MessageService for message processing
   - ConversationManager for session management (Singleton pattern)
   - Strategy Pattern implementation for response generation
   - AIResponseStrategy for OOD questions
   - RuleBasedResponseStrategy for simple queries

4. **REST API Development**
   - ChatbotController with RESTful endpoints
   - POST /api/chat/message - Send message and get response
   - POST /api/chat/session - Create new session
   - GET /api/chat/history/{sessionId} - Get conversation history
   - GET /api/chat/session/{sessionId} - Get session details
   - PUT /api/chat/session/{sessionId}/end - End session
   - GET /api/chat/health - Health check

5. **Data Transfer Objects (DTOs)**
   - MessageRequest and MessageResponse
   - SessionRequest and SessionResponse
   - ConversationHistoryResponse
   - Input validation with annotations

6. **Basic Frontend Structure** (Milestone 1 Foundation)
   - React project setup
   - Basic chat UI components
   - Login/Register page mockups
   - API integration setup

### Documentation:
- API Documentation with example requests/responses
- Backend Developer Guide
- Setup instructions
- Design pattern documentation

---

## Functionalities Planned for Milestone 2

### Advanced Features:

1. **Authentication & Authorization**
   - JWT token implementation
   - User registration and login API
   - Password encryption
   - Session-based authentication
   - Role-based access control

2. **AI Integration**
   - Actual OpenAI API integration
   - Context-aware conversation handling
   - Advanced OOD knowledge base
   - Code example generation

3. **Enhanced Frontend**
   - Complete React UI with Material-UI
   - Real-time chat interface with WebSockets
   - Typing indicators
   - Message formatting and code highlighting
   - Responsive design

4. **Testing & Quality Assurance**
   - Comprehensive unit tests (JUnit, Mockito)
   - Integration tests for API endpoints
   - Frontend tests (Jest, React Testing Library)
   - CI/CD pipeline with GitHub Actions

5. **Advanced Features**
   - Export conversation history to PDF
   - Search within conversations
   - Favorite/bookmark responses
   - User profile management
   - Analytics dashboard

### Milestone 3 (Future Enhancements):
- WebSocket for real-time messaging
- Multi-language support
- Voice input/output
- Code execution sandbox
- Collaborative learning features

---

## Contributions

### Milestone 1 Contributions:

| Team Member | Contribution |
|------------|--------------|
| **Team Member** | **Issue #1**: Backend architecture setup and Spring Boot configuration (pom.xml, application properties, security config)<br>**Issue #2**: Strategy Pattern implementation (IResponseStrategy, AIResponseStrategy, RuleBasedResponseStrategy)<br>**Issue #3**: Service layer development (MessageService, ConversationManager with Singleton pattern)<br>**Issue #4**: REST API controller development (ChatbotController with 6 endpoints)<br>**Issue #5**: DTO creation (Request/Response objects with validation)<br>• Backend architecture documentation |
| **Team Member** | • Database schema design and ER diagram creation<br>• JPA entity class development (User, Session, Message, UserMessage, BotMessage)<br>• Repository layer implementation with Spring Data JPA (UserRepository, SessionRepository, MessageRepository)<br>• Database configuration and connection setup<br>• Data validation and constraints implementation<br>• Entity relationship mapping (One-to-Many, inheritance) |
| **Team Member** | • Frontend application setup with React and TypeScript<br>• Basic chat UI component structure<br>• Login/Register page mockups<br>• Component architecture planning<br>• Initial API integration setup with Axios<br>• Project structure and routing setup |
| **Team Member** | • Response generation strategy implementation support<br>• AI service configuration (OpenAI API setup)<br>• Simulated AI responses for testing<br>• Test data creation for development<br>• API testing with Postman/cURL<br>• Documentation review and technical writing |

---

## Project Timeline (Milestone 1)

**Week 1:**
- Project planning and requirement analysis
- Technology stack finalization
- Initial repository setup and branching strategy
- UML and ER diagram creation
- Milestone 1 submission document preparation

**Week 2:**
- **Issue #1**: Spring Boot backend architecture setup
- Database schema design and entity creation
- Frontend project initialization

**Week 3:**
- **Issue #2**: Strategy Pattern implementation
- **Issue #3**: Service layer development
- Repository layer implementation
- Basic frontend components

**Week 4:**
- **Issue #4**: REST API controller development
- **Issue #5**: DTO creation and validation
- Frontend-backend integration setup
- API testing and validation

**Week 5:**
- Documentation (API docs, setup guides)
- Code review and refactoring
- Milestone 1 final submission preparation
- Demo preparation

---

## GitHub Issues for Milestone 1

The following issues should be created and tagged to Milestone 1:

### Issue #1: Setup Spring Boot Backend Architecture
- **Assignee**: Team Member
- **Labels**: backend, setup, configuration
- **Tasks**: pom.xml setup, application properties, security config, CORS setup

### Issue #2: Implement Strategy Pattern for Response Generation
- **Assignee**: Team Member
- **Labels**: backend, design-pattern, strategy-pattern
- **Tasks**: IResponseStrategy interface, AIResponseStrategy, RuleBasedResponseStrategy

### Issue #3: Develop Service Layer Business Logic
- **Assignee**: Team Member
- **Labels**: backend, service-layer, business-logic
- **Tasks**: MessageService, ConversationManager (Singleton), session management

### Issue #4: Build REST API Controller
- **Assignee**: Team Member
- **Labels**: backend, api, controller
- **Tasks**: 6 REST endpoints in ChatbotController

### Issue #5: Create Data Transfer Objects (DTOs)
- **Assignee**: Team Member
- **Labels**: backend, dto, data-model
- **Tasks**: Request/Response DTOs with validation

### Additional Team Issues:
- **Database Schema & Repository Layer** (Assignee: Team Member)
- **Frontend React Setup** (Assignee: Team Member)
- **AI Configuration & Testing** (Assignee: Team Member)

---

## GitHub Repository Structure

```
final-project-team-2/
├── src/
│   ├── main/
│   │   ├── java/edu/neu/csye6200/
│   │   │   ├── controller/
│   │   │   │   └── ChatbotController.java
│   │   │   ├── service/
│   │   │   │   ├── MessageService.java
│   │   │   │   ├── ConversationManager.java
│   │   │   │   └── strategy/
│   │   │   ├── repository/
│   │   │   │   ├── UserRepository.java
│   │   │   │   ├── MessageRepository.java
│   │   │   │   └── SessionRepository.java
│   │   │   ├── model/
│   │   │   │   ├── User.java
│   │   │   │   ├── Session.java
│   │   │   │   └── Message.java
│   │   │   ├── dto/
│   │   │   ├── config/
│   │   │   └── Driver.java
│   │   └── resources/
│   │       ├── application.properties
│   │       └── schema.sql
│   └── test/
├── frontend/
├── docs/
│   └── Milestone1_Submission.md
├── pom.xml
└── README.md
```

---

## Conclusion

Java OOD AI Assistant aims to revolutionize how students learn Object-Oriented Design by providing an intelligent, interactive learning companion. 

### Milestone 1 Achievements:
In this milestone, we have successfully established the foundational architecture for Java OOD AI Assistant, demonstrating key OOD concepts:
- **Strategy Pattern** for flexible response generation
- **Singleton Pattern** for session management
- **Repository Pattern** for data abstraction
- **SOLID Principles** throughout the codebase
- **RESTful API design** for scalable backend

### Technical Implementation:
The backend is fully functional with Spring Boot, implementing 6 REST API endpoints, complete service layer, and data persistence. The project demonstrates practical applications of concepts taught in CSYE6200, including inheritance (Message hierarchy), polymorphism (strategy implementations), encapsulation (DTOs and entities), and abstraction (interfaces and abstract classes).

### Next Steps:
Milestone 2 will focus on advanced features including JWT authentication, actual AI integration with OpenAI, comprehensive testing suite, and a fully functional React frontend. The team is committed to delivering a robust, scalable, and educational tool that benefits both current and future OOD students.

---

**Document Prepared By**: Team 2  
**Date**: November 18, 2025  
**Course**: CSYE6200 - Concepts of Object-Oriented Design  
**Institution**: Northeastern University

