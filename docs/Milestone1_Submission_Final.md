# Milestone 1

## Project Group Number/Name
**Team 2 - Java OOD AI Assistant**

## Project Topic/Name
**Java OOD AI Assistant: AI-Powered Learning Assistant for Java Object-Oriented Design**

---

## Problem Statement

Students enrolled in Object-Oriented Design courses often face challenges in understanding complex OOD concepts, design patterns, and their practical implementations in Java. Traditional learning resources such as textbooks and static documentation lack the interactive and personalized guidance needed to address specific student queries in real-time. Many students struggle to connect theoretical concepts like SOLID principles, inheritance, and polymorphism with their practical applications in code. Java OOD AI Assistant addresses this gap by providing an intelligent, conversational AI assistant that helps students learn OOD concepts through interactive dialogue, code examples, and contextual explanations. The system serves as a 24/7 learning companion that can answer questions, provide design pattern recommendations, explain Java implementations, and guide students through complex OOD scenarios tailored to the CSYE6200 curriculum.

---

## Object-Oriented Concepts

The following Object-Oriented Design (OOD) principles and patterns will be implemented:

• **Inheritance**: Message class hierarchy (Message → UserMessage, BotMessage, SystemMessage)

• **Polymorphism**: Strategy Pattern implementation with multiple response generation strategies; Method overriding in message subclasses

• **Encapsulation**: All entity classes with private fields and public getters/setters; Business logic encapsulated in service classes

• **Abstraction**: Abstract Message class; IResponseStrategy interface; Repository interfaces

• **File Readers**: Configuration file parsing for application properties

• **Java Streams**: Processing message lists, filtering sessions, and data transformation in services

• **Singleton Design Pattern**: ConversationManager for centralized session management

• **Builder Design Pattern**: User entity creation; Response DTO construction

• **SOLID Principles**:
  - Single Responsibility Principle: Each service/controller has one purpose
  - Open/Closed Principle: Strategy Pattern allows extension without modification
  - Liskov Substitution Principle: Message subtypes are substitutable
  - Interface Segregation Principle: Focused interfaces (IResponseStrategy, Repositories)
  - Dependency Inversion Principle: Services depend on abstractions, not implementations

• **Repository Pattern**: Data access abstraction layer

• **Factory Pattern**: Message creation with different types

• **DTO Pattern**: Separation of API contracts from domain models

---

## Tech Stack

• **Backend**: Java 11, Spring Boot 2.7, Maven

• **Frontend**: React 18, TypeScript, Material-UI

• **Database**: PostgreSQL 14 (Production), H2 (Development/Testing)

• **Security**: Spring Security, JWT Authentication

• **ORM**: Hibernate/JPA

• **API Documentation**: Swagger/OpenAPI 3.0

• **Testing**: JUnit 5, Mockito

• **Version Control**: Git, GitHub

---

## UML/ER Diagram

**See attached files:**
- `docs/ER_DIAGRAM_COMPLETE.mmd` - Complete ER Diagram (Mermaid format)
- `docs/DATABASE_SCHEMA_DOCUMENTATION.md` - Full database documentation
- `docs/ER_DIAGRAM_VISUAL_SUMMARY.md` - Visual summary with 25 tables

**To generate image**: Visit https://mermaid.live and paste the code from ER_DIAGRAM_COMPLETE.mmd

**Key Entities:**
- USER (with One-to-Many relationship to SESSION)
- SESSION (with One-to-Many relationship to MESSAGE)
- MESSAGE (abstract, with inheritance to USER_MESSAGE, BOT_MESSAGE, SYSTEM_MESSAGE)

**Relationships:**
- USER → SESSIONS (1:M)
- SESSION → MESSAGES (1:M)
- MESSAGE inheritance hierarchy (Single Table Inheritance)

---

## Functionalities for Milestone 2

• **User Authentication & Authorization**: Implement JWT-based authentication system with user registration, login, and role-based access control

• **Enhanced AI Integration**: Integrate actual OpenAI API for advanced response generation with context-aware conversation handling and OOD-specific knowledge base

• **Complete Frontend Development**: Build full React UI with Material-UI components, including chat interface, login/register pages, and user dashboard

• **Real-time Chat Features**: Implement WebSocket support for real-time messaging with typing indicators and instant message delivery

• **Message Rating System**: Allow users to rate bot responses for accuracy and helpfulness to improve AI quality through feedback

• **Favorite/Bookmark Messages**: Enable users to bookmark important messages and responses for future reference with custom folders and tags

• **Search Functionality**: Implement full-text search within conversations and knowledge base with filters and advanced search options

• **Session Analytics Dashboard**: Display user learning progress, topics covered, and pattern mastery with visual charts and metrics

• **Code Syntax Highlighting**: Integrate syntax highlighting for code examples in bot responses with support for multiple languages

• **Export Conversation History**: Allow users to export chat sessions as PDF or text files for offline reference

• **Comprehensive Testing Suite**: Develop unit tests, integration tests, and end-to-end tests with CI/CD pipeline using GitHub Actions

• **Advanced Session Management**: Implement session archiving, session tagging by topics, and session sharing functionality

• **Notification System**: Send notifications for achievements, updates, and important system messages

• **User Profile Management**: Allow users to customize preferences, update profile information, and track learning achievements

• **Enhanced Error Handling**: Implement comprehensive error logging, user-friendly error messages, and automatic error recovery

---

## Contributions

### Person 1 - Team Member

**Issue #1: Backend Architecture Setup**
- Configured pom.xml with all required Spring Boot dependencies (Web, JPA, Security, PostgreSQL, JWT, Swagger)
- Created Java OOD AI AssistantApplication.java as the main Spring Boot application entry point
- Setup application.properties for PostgreSQL configuration and application-dev.properties for H2 development environment
- Configured WebConfig.java for CORS settings to enable frontend-backend integration
- Implemented SecurityConfig.java with basic security configuration and password encryption

**Issue #2: Strategy Pattern Implementation**
- Designed and created IResponseStrategy interface for flexible response generation
- Implemented AIResponseStrategy for handling complex OOD questions (design patterns, SOLID principles)
- Implemented RuleBasedResponseStrategy for simple queries (greetings, help commands, basic interactions)
- Developed strategy selection logic based on message content and keywords
- Demonstrated Strategy Pattern, Polymorphism, and Open/Closed Principle

**Issue #3: Service Layer Development**
- Created MessageService for message processing with strategy selection logic
- Implemented ConversationManager using Singleton Pattern for centralized session management
- Developed processMessage() method integrating strategy selection and database persistence
- Implemented session creation, retrieval, and context management methods
- Added in-memory caching for active sessions using ConcurrentHashMap for performance optimization

**Issue #4: REST API Development**
- Built ChatbotController with 6 RESTful endpoints following REST best practices
- Implemented POST /api/chat/message for sending messages and receiving bot responses
- Implemented POST /api/chat/session for creating new conversation sessions
- Implemented GET /api/chat/history/{sessionId} for retrieving conversation history
- Implemented GET /api/chat/session/{sessionId} for fetching session details
- Implemented PUT /api/chat/session/{sessionId}/end for ending sessions
- Implemented GET /api/chat/health for API health check
- Added comprehensive error handling and input validation

**Issue #5: Data Transfer Objects**
- Created MessageRequest and MessageResponse DTOs with validation annotations
- Created SessionRequest and SessionResponse DTOs with Builder pattern
- Created ConversationHistoryResponse DTO for structured API responses
- Implemented input validation using @Valid, @NotNull, @NotBlank annotations
- Demonstrated DTO Pattern, Builder Pattern, and proper encapsulation

**Documentation:**
- Created comprehensive API documentation with example requests and responses
- Wrote backend developer guide with architecture overview and setup instructions
- Documented all design patterns and OOD principles implemented

---

### Person 2 - Team Member

**Issue #6: Core Entity Classes**
- Designed User entity with JPA annotations, Builder Pattern, and validation constraints
- Created Session entity with One-to-Many relationship to User and proper cascade operations
- Implemented timestamp tracking (created_at, updated_at) using @PrePersist and @PreUpdate
- Added business logic methods in Session class (addMessage, endSession, getContext)
- Demonstrated Encapsulation, Builder Pattern, and Entity Relationship mapping

**Issue #7: Message Hierarchy with Inheritance**
- Created abstract Message base class with common fields and abstract methods
- Implemented Single Table Inheritance using @Inheritance and @DiscriminatorColumn annotations
- Developed UserMessage entity extending Message for user inputs
- Developed BotMessage entity extending Message with additional fields (confidence_score, response_source)
- Implemented getMessageDetails() abstract method in all subclasses demonstrating Polymorphism

**Issue #8: Repository Layer**
- Created UserRepository interface extending JpaRepository with custom query methods (findByUsername, findByEmail, existsByUsername)
- Created SessionRepository interface with custom queries (findByUserAndIsActive, findFirstByUserAndIsActiveOrderByStartTimeDesc)
- Created MessageRepository interface for message operations (findBySessionOrderByTimestampAsc, countBySession)
- Tested all repositories with H2 database to verify CRUD operations
- Demonstrated Repository Pattern, Interface Segregation Principle, and Dependency Inversion

**Database Design:**
- Designed comprehensive ER diagram showing all entity relationships
- Configured database schema with proper foreign keys and cascade operations
- Implemented soft delete functionality for messages
- Added indexes on frequently queried fields for performance optimization

---

### Person 3 - Team Member

**Frontend Project Setup:**
- Initialized React project with TypeScript configuration for type safety
- Configured project structure following component-based architecture best practices
- Setup routing using React Router for navigation between pages
- Configured Axios for HTTP client to communicate with backend APIs
- Integrated Material-UI component library for consistent design system

**UI Component Development:**
- Designed and created Chat component structure for message display and input
- Developed Login page mockup with form validation and error handling
- Developed Register page mockup with user input fields and validation
- Created base layout components (Header, Sidebar, Footer) for consistent UI
- Implemented responsive design principles for mobile and desktop compatibility

**State Management:**
- Setup Redux Toolkit for application state management
- Created slices for user authentication state, chat session state, and message state
- Implemented actions and reducers for state updates
- Configured Redux store and connected it to React components

**API Integration:**
- Created API service layer for backend communication
- Implemented API calls for session creation, message sending, and history retrieval
- Added error handling and loading states for API requests
- Setup API base URL configuration for different environments

**UI/UX Design:**
- Designed color scheme and typography following Material Design guidelines
- Created wireframes for main application pages
- Implemented dark/light theme support
- Ensured accessibility standards (ARIA labels, keyboard navigation)

---

### Person 4 - Team Member

**AI Service Configuration:**
- Configured OpenAI API integration setup in AIResponseStrategy
- Created simulated AI responses for testing without API calls during development
- Implemented response formatting logic for code examples and explanations
- Designed context management for maintaining conversation continuity
- Added configuration for different AI models (GPT-4, GPT-3.5-turbo)

**Testing Framework Setup:**
- Created MessageServiceTest class with JUnit 5 and Mockito
- Implemented unit tests for message processing with different strategies
- Added test cases for strategy selection logic (RuleBased vs AI)
- Wrote tests for session management and error scenarios
- Achieved code coverage for service layer components

**API Testing:**
- Created Postman collection for all REST API endpoints
- Tested all 6 endpoints with various input scenarios
- Validated request/response formats and status codes
- Documented API testing results and edge cases
- Created test data sets for development and testing

**Technical Documentation:**
- Reviewed and improved API documentation for clarity
- Created setup guide for running the application locally
- Documented testing procedures and best practices
- Wrote troubleshooting guide for common issues
- Contributed to README with installation and usage instructions

**Quality Assurance:**
- Performed code review for backend components
- Tested application with H2 and PostgreSQL databases
- Verified design pattern implementations
- Validated OOD principles in codebase
- Identified and documented bugs for resolution

---

## Git Link

**Repository**: https://github.com/[your-organization]/final-project-final-project-team-2

**Branch**: main

**Commits**: All Milestone 1 work committed with proper messages referencing issues #1 through #8

---

## Additional Documentation

- **API Documentation**: `docs/API_DOCUMENTATION.md`
- **Backend Developer Guide**: `docs/BACKEND_README.md`
- **Complete ER Diagram**: `docs/ER_DIAGRAM_COMPLETE.mmd`
- **Database Schema**: `docs/DATABASE_SCHEMA_DOCUMENTATION.md`
- **Milestone Summary**: `docs/MILESTONE1_SUMMARY.md`

---

**Submission Date**: November 18, 2025  
**Team Members**: Team Member, Team Member, Team Member, Team Member  
**Course**: CSYE6200 - Concepts of Object-Oriented Design  
**Institution**: Northeastern University


