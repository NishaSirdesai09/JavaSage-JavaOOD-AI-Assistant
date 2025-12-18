# Milestone 3 Deliverable – Team 2 (Java OOD AI Assistant)

## Project Group / Name
**Team 2 – Java OOD AI Assistant**

## Project Topic / Name
**Java OOD AI Assistant – AI-Powered Java OOD Tutor**

## Final Tech Stack

### Backend:
• Spring Boot 3 (Java 17)  
• Spring Security + JWT  
• Spring Data MongoDB  
• MongoDB Atlas  
• vLLM / Blackwell Server Integration  
• Strategy Pattern for AI Response Engines

### Frontend:
• React + TypeScript + Vite  
• Redux Toolkit  
• Material UI (MUI)  
• Axios  
• React Router DOM

### DevOps:
• Docker, GitHub CI/CD

## Functionalities Implemented (Milestone 3 Enhancements)

### Core Features:
• **JWT Authentication** – Secure register/login with role-based access (FACULTY/STUDENT)  
• **Protected Routes** – Frontend and backend route protection  
• **Chat Interface** – Real-time AI-powered Java OOD tutoring  
• **Session Management** – Persistent chat history and session tracking  
• **Message Rating & Bookmarks** – User feedback and favorite message saving

### Role-Based Access Control (RBAC):
• **Faculty Portal** – Comprehensive dashboard for course management  
• **Course Management** – Create, edit, delete, and manage courses  
• **Student Enrollment** – Enroll and remove students from courses  
• **Student Management** – View and search all available students  
• **Dashboard Analytics** – Course statistics, enrollment counts, and student overview

### AI Integration:
• **Strategy Pattern Implementation** – Modular AI response engines  
• **vLLM Integration** – High-performance local LLM inference via Blackwell server  
• **Claude API Support** – Alternative AI model integration  
• **Rule-Based Fallback** – Intelligent fallback mechanisms  
• **Prompt Engineering** – Advanced prompt templates with context summarization

### UI/UX Enhancements:
• **Harvey AI-Inspired Design** – Modern black and white glossy aesthetic  
• **Color Accents** – Subtle gradient overlays (indigo, purple, blue)  
• **Glassmorphism** – Translucent panels with backdrop blur effects  
• **Responsive Layout** – Mobile-friendly design with adaptive components  
• **Role-Based Navigation** – Dynamic routing based on user roles

## Object-Oriented Concepts

Java OOD AI Assistant applies all major OOP principles with clean abstraction and modularity.

### 1. Encapsulation 🔒
**Used in:** User, Session, Message, Course, CourseEnrollment models.

Fields are private; exposed via getters/setters and Lombok annotations.  
Sensitive fields like passwords remain hidden and properly hashed.

**Example:**
```java
@Document(collection = "users")
public class User {
    @Id
    private String userId;
    private String email;
    private String hashedPassword; // Encapsulated
    private String role; // FACULTY or STUDENT
}
```

### 2. Inheritance 👨‍👦
**Message → UserMessage, BotMessage hierarchy.**

Abstract Message class provides shared attributes (messageId, sessionId, content, timestamp).  
Subclasses extend with role-specific behavior.

### 3. Polymorphism 🎭
**IResponseStrategy → AIResponseStrategy, ClaudeResponseStrategy, RuleBasedResponseStrategy.**

Each strategy implements `generateResponse()` differently, allowing runtime selection of AI models.  
Service layer uses interface types, enabling seamless strategy swapping.

### 4. Abstraction 🎨
**Used in interfaces:** IResponseStrategy, Repository interfaces (MongoRepository), Service interfaces.

Defines 'what' without exposing 'how'.  
Controllers depend on service abstractions, not concrete implementations.

### 5. SOLID Principles ⭐
• **Single Responsibility** – Each service has one job (AuthService, CourseService, MessageService)  
• **Open/Closed** – Easily add new AI models without modifying core logic  
• **Liskov Substitution** – Strategy implementations are interchangeable  
• **Interface Segregation** – Focused interfaces (Repository, Service)  
• **Dependency Inversion** – Services depend on interfaces, not implementations

## Design Patterns Used

🎯 **Strategy Pattern** – For AI response engines (AIResponseStrategy, ClaudeResponseStrategy, RuleBasedResponseStrategy)  
🏭 **Builder Pattern** – DTO construction (UserBuilder, CourseRequest)  
📦 **Repository Pattern** – Data access abstraction (MongoRepository)  
🔗 **Dependency Injection** – Spring Boot autowiring  
🎨 **Factory Pattern** – Strategy selection and instantiation  
📋 **DTO Pattern** – Data Transfer Objects for API communication

## Team Contributions

### Team Member – Backend Architecture, Security, AI Strategy Logic & MongoDB Integration

• Designed the full Spring Boot backend architecture, defining controllers, services, DTOs, and exception handling.  
• Implemented the complete JWT authentication system, including login, registration, filters, and token validation.  
• Developed intelligent AI routing using the Strategy Pattern, supporting OpenAI, vLLM, and rule-based strategies.  
• Enhanced backend logic for prompt construction, context handling, and message persistence.  
• Built validation, CORS configurations, and application-wide error handlers.  
• **Migrated database from PostgreSQL/H2 to MongoDB Atlas** – Updated all entities, repositories, and service layers.  
• **Implemented Course Management System** – Created Course and CourseEnrollment models, repositories, and service logic.  
• **Built CourseController** – RESTful API endpoints for course CRUD operations and student enrollment.  
• **Added Role-Based Access Control** – Extended authentication to support FACULTY and STUDENT roles.  
• Contributed to backend unit tests (MessageServiceTest, AuthServiceTest).

---

### Team Member – Domain Models, Database Layer, Redux & UI Architecture

• Built core OOP domain models such as User, Session, Course, CourseEnrollment, and the Message hierarchy with encapsulation + inheritance.  
• Designed MongoDB Repository interfaces, query structures, and document relationships using @Document and @DBRef annotations.  
• Implemented persistent chat history, message metadata, context storage, and session lifecycle logic.  
• Architected major Redux slices (auth, chat, session), centralizing global state flow with role management.  
• Connected React frontend to backend via structured Axios API services with JWT token handling.  
• Built UI components for history, chat display, session switching, and summarization.  
• **Created Faculty Portal Architecture** – Designed routing structure and component hierarchy for faculty features.  
• **Implemented Course Management Frontend** – Built CourseList, CourseDetails, CreateCourse, and StudentManagement components.  
• **Enhanced Redux State Management** – Added role-based state handling and course-related actions.  
• **Integrated Role-Based Navigation** – Implemented ProtectedRoute and RoleBasedRedirect components.

---

### Team Member – React Frontend Implementation, UI/UX Components & Design System

• Set up the full React + TypeScript + Vite project structure and environment configuration.  
• Implemented Material UI theming, layout responsiveness, spacing system, and dark mode theme.  
• Created UI components including ChatBubble, MessageInput, SessionList, Drawer Sidebar, and Toolbar.  
• Handled message rendering, auto-scroll behavior, API loading states, error banners, and transitions.  
• Built improved Milestone 3 UIs for Bookmarks, Chat History Dashboard, and Rating System.  
• Integrated Redux actions + Axios calls for message sending, history fetching, and user authentication.  
• **Designed Harvey AI-Inspired UI** – Created black and white glossy aesthetic with glassmorphism effects.  
• **Implemented Color Accent System** – Added subtle gradient overlays (indigo, purple, blue) to light elements.  
• **Built Faculty Dashboard** – Created comprehensive dashboard with statistics cards and navigation.  
• **Enhanced Header Component** – Added role-based navigation, faculty button, and improved styling.  
• **Improved Authentication UI** – Enhanced Login and Register components with role selection and better UX.  
• **Created Error Boundary** – Implemented error handling component for graceful error display.

---

### Team Member – Testing, vLLM Integration, Prompt Engineering, QA Documentation & Course Features

• Integrated open-source vLLM for high-performance local LLM inference and optimized model-serving latency.  
• Built fallback response logic across OpenAI → vLLM → RuleBased, improving fault-tolerance.  
• Developed advanced prompt engineering templates, including:
  - role-based system prompts
  - guided OOD explanation templates
  - structured debugging prompts
  - context summarization prompts
• Updated AI behavior to ensure accurate Java OOD tutoring aligned with class requirements.  
• Created full Postman automated testing suite with pre-scripts and validation tests.  
• Implemented backend test cases (ConversationManagerTest, ChatControllerTest).  
• Authored detailed technical API documentation, testing reports, bug logs, and integration notes.  
• Reviewed PRs and assisted in backend debugging and data consistency checks.  
• **Enhanced Course Service Testing** – Added test cases for course creation, enrollment, and student management.  
• **Documented Faculty Portal Features** – Created API documentation for course management endpoints.  
• **Tested Role-Based Access** – Verified faculty and student role permissions and access controls.  
• **Validated MongoDB Integration** – Tested document persistence, relationships, and query performance.

---

## GitHub Repository
**Link:** https://github.com/CSYE6200-OOD-Fall-2025-S3/final-project-final-project-team-2

---

## Screenshots
*(To be added by team)*

- Login/Register Pages
- Chat Interface
- Faculty Dashboard
- Course Management
- Student Enrollment
- Session History
- Message Rating & Bookmarks

---

## Key Milestone 3 Achievements

✅ **Complete Authentication System** – JWT-based secure authentication with role management  
✅ **MongoDB Integration** – Migrated from SQL to NoSQL for better scalability  
✅ **Faculty Portal** – Full-featured course and student management system  
✅ **Enhanced UI/UX** – Modern, professional design with Harvey AI inspiration  
✅ **AI Strategy Pattern** – Flexible, extensible AI model integration  
✅ **Role-Based Access Control** – Secure multi-role application architecture  
✅ **Comprehensive Testing** – Unit tests, integration tests, and API documentation

---

*Document prepared by Team 2 – Java OOD AI Assistant*  
*Last Updated: Milestone 3 Submission*





