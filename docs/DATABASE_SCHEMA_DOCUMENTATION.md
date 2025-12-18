# Java OOD AI Assistant - Complete Database Schema Documentation

## Overview
This document describes the complete database schema for the Java OOD AI Assistant AI Chatbot project, including all entities for Milestones 1, 2, and 3.

---

## Database Statistics

- **Total Tables**: 25
- **Core Tables**: 5
- **Support Tables**: 20
- **Relationships**: 30+
- **Design Patterns**: Repository, DTO, Inheritance

---

## Table Categories

### 📘 1. User Management (5 Tables)
Core user and authentication functionality.

#### USER
Primary user account table.
- **Primary Key**: `user_id`
- **Unique Keys**: `username`, `email`
- **Key Fields**: password_hash, role_id, is_active, email_verified
- **Relationships**: 
  - Has one USER_PROFILE
  - Has many SESSIONS
  - Has many FAVORITE_MESSAGES
  - Has many NOTIFICATIONS

#### USER_PROFILE
Extended user information and preferences.
- **Primary Key**: `profile_id`
- **Foreign Key**: `user_id` (1:1 with USER)
- **Key Fields**: first_name, last_name, institution, course, avatar_url, preferences
- **Purpose**: Separate frequently-changing data from core user data

#### ROLE
User role definitions (STUDENT, INSTRUCTOR, ADMIN).
- **Primary Key**: `role_id`
- **Key Fields**: role_name, description
- **Relationships**: Has many PERMISSIONS

#### PERMISSION
Role-based access control.
- **Primary Key**: `permission_id`
- **Foreign Key**: `role_id`
- **Key Fields**: permission_name, resource, action
- **Purpose**: Granular access control for features

#### USER_ACHIEVEMENT
Gamification - tracks user achievements.
- **Primary Key**: `user_achievement_id`
- **Foreign Keys**: `user_id`, `achievement_id`
- **Purpose**: Motivate learning through badges and milestones

---

### 💬 2. Conversation Management (6 Tables)
Session and message handling.

#### SESSION
Conversation session container.
- **Primary Key**: `session_id`
- **Foreign Key**: `user_id`
- **Key Fields**: session_title, context_data, is_active, start_time, end_time, session_mode
- **Relationships**: 
  - Contains many MESSAGES
  - Has many SESSION_TAGS
  - Has one SESSION_ANALYTICS
- **Modes**: LEARNING, EXAM_PREP, PROJECT_HELP

#### MESSAGE (Abstract)
Base message entity using Single Table Inheritance.
- **Primary Key**: `message_id`
- **Foreign Key**: `session_id`
- **Key Fields**: content, sender_type, message_type (discriminator), timestamp
- **Inheritance**: USER_MESSAGE, BOT_MESSAGE, SYSTEM_MESSAGE
- **Features**: Soft delete, edit tracking, language support

#### USER_MESSAGE
User's questions and inputs.
- **Inherits**: MESSAGE
- **Additional Fields**: input_type (TEXT, VOICE, CODE), intent
- **Purpose**: Track user queries and patterns

#### BOT_MESSAGE
AI-generated responses.
- **Inherits**: MESSAGE
- **Additional Fields**: confidence_score, response_source, model_used, tokens_used, response_time_ms
- **Purpose**: Track AI performance and costs

#### SYSTEM_MESSAGE
System notifications and events.
- **Inherits**: MESSAGE
- **Additional Fields**: system_event_type, severity, event_data
- **Purpose**: Audit trail and user notifications

#### MESSAGE_ATTACHMENT
File attachments to messages.
- **Primary Key**: `attachment_id`
- **Foreign Key**: `message_id`
- **Key Fields**: file_name, file_type, file_url, file_size
- **Purpose**: Support code files, images, documents

---

### 📊 3. Analytics & Tracking (3 Tables)

#### SESSION_ANALYTICS
Session-level metrics and insights.
- **Primary Key**: `analytics_id`
- **Foreign Key**: `session_id` (1:1)
- **Key Fields**: total_messages, avg_response_time_ms, avg_confidence_score, most_discussed_topic
- **Purpose**: Track learning patterns and system performance

#### API_USAGE_LOG
API call logging for monitoring and debugging.
- **Primary Key**: `log_id`
- **Foreign Key**: `user_id` (nullable)
- **Key Fields**: endpoint, http_method, status_code, response_time_ms, ip_address
- **Purpose**: Security, performance monitoring, usage analytics

#### ERROR_LOG
System error tracking.
- **Primary Key**: `error_id`
- **Foreign Keys**: `user_id`, `session_id` (both nullable)
- **Key Fields**: error_type, error_code, error_message, stack_trace, severity
- **Purpose**: Debugging and system health monitoring

---

### 🏷️ 4. Organization & Discovery (3 Tables)

#### TAG
Categorical tags for sessions and content.
- **Primary Key**: `tag_id`
- **Key Fields**: tag_name, tag_category, color, usage_count
- **Categories**: PATTERN, PRINCIPLE, CONCEPT, LANGUAGE
- **Purpose**: Content organization and filtering

#### SESSION_TAG
Many-to-many relationship between sessions and tags.
- **Primary Key**: `session_tag_id`
- **Foreign Keys**: `session_id`, `tag_id`
- **Purpose**: Enable multi-tag classification

#### SEARCH_HISTORY
User search tracking.
- **Primary Key**: `search_id`
- **Foreign Key**: `user_id`
- **Key Fields**: search_query, search_type, results_count, search_filters
- **Purpose**: Improve search and understand user needs

---

### 📚 5. Knowledge Base (3 Tables)

#### OOD_CONCEPT
Object-Oriented Design concepts reference.
- **Primary Key**: `concept_id`
- **Key Fields**: concept_name, concept_category, description, difficulty_level
- **Categories**: CORE_OOP (Inheritance, Polymorphism, Encapsulation, Abstraction), SOLID, GRASP
- **Purpose**: Structured knowledge base for AI responses

#### DESIGN_PATTERN
Design pattern catalog.
- **Primary Key**: `pattern_id`
- **Key Fields**: pattern_name, pattern_type, description, intent, structure, consequences
- **Types**: CREATIONAL (Singleton, Factory, Builder), STRUCTURAL (Adapter, Decorator), BEHAVIORAL (Strategy, Observer)
- **Purpose**: Comprehensive pattern reference

#### CODE_EXAMPLE
Code implementations for patterns.
- **Primary Key**: `example_id`
- **Foreign Key**: `pattern_id`
- **Key Fields**: language, code_snippet, explanation, complexity
- **Languages**: JAVA, PYTHON, CPP, JAVASCRIPT
- **Purpose**: Practical learning with real code

---

### ⭐ 6. User Engagement (4 Tables)

#### FAVORITE_MESSAGE
Bookmarked messages for later reference.
- **Primary Key**: `favorite_id`
- **Foreign Keys**: `user_id`, `message_id`
- **Key Fields**: folder_name, notes, tags
- **Purpose**: Personal knowledge management

#### MESSAGE_RATING
User feedback on bot responses.
- **Primary Key**: `rating_id`
- **Foreign Keys**: `message_id`, `user_id`
- **Key Fields**: rating (1-5), feedback, is_helpful, rating_type
- **Purpose**: Improve AI quality through feedback

#### USER_FEEDBACK
General feedback and feature requests.
- **Primary Key**: `feedback_id`
- **Foreign Keys**: `user_id`, `session_id`
- **Key Fields**: feedback_type, subject, feedback_text, satisfaction_score, status
- **Types**: BUG, FEATURE_REQUEST, GENERAL
- **Purpose**: Product improvement and user satisfaction

#### NOTIFICATION
User notification system.
- **Primary Key**: `notification_id`
- **Foreign Key**: `user_id`
- **Key Fields**: notification_type, title, content, priority, is_read
- **Purpose**: User engagement and system alerts

---

### 🎮 7. Gamification (1 Table)

#### ACHIEVEMENT
Achievement definitions.
- **Primary Key**: `achievement_id`
- **Key Fields**: achievement_name, achievement_type, description, icon_url, points
- **Types**: MILESTONE, STREAK, LEARNING
- **Examples**: "First Question", "Pattern Master", "Week Streak"
- **Purpose**: Motivate continued learning

---

### ⚙️ 8. System Configuration (1 Table)

#### SYSTEM_CONFIG
Application configuration key-value store.
- **Primary Key**: `config_id`
- **Key Fields**: config_key, config_value, data_type, category
- **Categories**: AI, SECURITY, FEATURE_FLAG, RATE_LIMIT
- **Purpose**: Runtime configuration without code changes

---

## Relationships Summary

### One-to-One (1:1)
- USER ↔ USER_PROFILE
- SESSION ↔ SESSION_ANALYTICS

### One-to-Many (1:M)
- USER → SESSIONS
- USER → FAVORITE_MESSAGES
- USER → SEARCH_HISTORY
- USER → NOTIFICATIONS
- USER → API_USAGE_LOGS
- USER → USER_FEEDBACK
- SESSION → MESSAGES
- MESSAGE → MESSAGE_ATTACHMENTS
- MESSAGE → MESSAGE_RATINGS
- ROLE → PERMISSIONS
- DESIGN_PATTERN → CODE_EXAMPLES

### Many-to-Many (M:M)
- SESSIONS ↔ TAGS (through SESSION_TAG)
- USERS ↔ ACHIEVEMENTS (through USER_ACHIEVEMENT)

### Inheritance (IS-A)
- MESSAGE → USER_MESSAGE
- MESSAGE → BOT_MESSAGE
- MESSAGE → SYSTEM_MESSAGE

---

## Indexes Strategy

### Primary Indexes (Automatic)
All primary keys are automatically indexed.

### Unique Indexes
- `user.username`
- `user.email`
- `tag.tag_name`
- `role.role_name`
- `ood_concept.concept_name`
- `design_pattern.pattern_name`
- `system_config.config_key`

### Foreign Key Indexes (Recommended)
- `session.user_id`
- `message.session_id`
- `user_profile.user_id`
- `session_tag.session_id, session_tag.tag_id`
- `favorite_message.user_id, favorite_message.message_id`

### Query Optimization Indexes
- `session(is_active, user_id)` - Active sessions lookup
- `message(timestamp)` - Chronological ordering
- `message(sender_type)` - Filter by sender
- `api_usage_log(created_at)` - Time-based analytics
- `notification(user_id, is_read)` - Unread notifications
- `search_history(user_id, created_at)` - Recent searches

---

## Constraints

### CASCADE DELETE
- `session.user_id` ON DELETE CASCADE
- `message.session_id` ON DELETE CASCADE
- `user_profile.user_id` ON DELETE CASCADE
- `session_tag.session_id` ON DELETE CASCADE
- `favorite_message.message_id` ON DELETE CASCADE

### CASCADE UPDATE
- All foreign keys should CASCADE UPDATE

### CHECK Constraints
- `message_rating.rating` BETWEEN 1 AND 5
- `user_feedback.satisfaction_score` BETWEEN 1 AND 10
- `bot_message.confidence_score` BETWEEN 0.0 AND 1.0
- `user.account_status` IN ('ACTIVE', 'SUSPENDED', 'DELETED')

---

## Data Types by Database

### PostgreSQL (Recommended)
- IDs: `BIGINT` or `SERIAL`
- Text: `VARCHAR(n)`, `TEXT`
- Timestamps: `TIMESTAMP WITH TIME ZONE`
- JSON: `JSONB` (better performance than JSON)
- Boolean: `BOOLEAN`

### MySQL
- IDs: `BIGINT` or `BIGINT AUTO_INCREMENT`
- Text: `VARCHAR(n)`, `TEXT`
- Timestamps: `DATETIME` or `TIMESTAMP`
- JSON: `JSON`
- Boolean: `TINYINT(1)`

### H2 (Development)
- Standard SQL types
- Compatible with PostgreSQL mode

---

## Storage Estimates

### Per User (Average)
- User + Profile: ~2 KB
- 10 Sessions: ~50 KB
- 100 Messages: ~500 KB
- **Total: ~552 KB per active user**

### For 10,000 Users
- Core Data: ~5.5 GB
- Indexes: ~1.5 GB
- Analytics: ~2 GB
- **Total: ~9 GB**

---

## Security Considerations

### Sensitive Data
- `user.password_hash` - BCrypt hashed, never plain text
- `user.email` - PII, requires encryption at rest
- `api_usage_log.ip_address` - PII, consider anonymization

### Soft Deletes
- `message.is_deleted` - Preserve for analytics
- `user.account_status` - DELETED instead of actual deletion

### Audit Trail
- All tables have `created_at`
- Critical tables have `updated_at`
- `error_log` for system issues
- `api_usage_log` for access patterns

---

## Migration Strategy

### Milestone 1
- USER, SESSION, MESSAGE (hierarchy)
- Basic repositories

### Milestone 2
- USER_PROFILE, ROLE, PERMISSION
- SESSION_ANALYTICS, MESSAGE_RATING
- FAVORITE_MESSAGE, NOTIFICATION

### Milestone 3
- Knowledge Base (OOD_CONCEPT, DESIGN_PATTERN, CODE_EXAMPLE)
- TAG, SEARCH_HISTORY
- ACHIEVEMENT, USER_ACHIEVEMENT
- API_USAGE_LOG, ERROR_LOG, SYSTEM_CONFIG

---

## Performance Optimization

### Caching Strategy
- User sessions in Redis
- Active conversations in memory
- Design patterns in application cache

### Partitioning
- `message` table by `timestamp` (monthly partitions)
- `api_usage_log` by `created_at` (weekly partitions)

### Archiving
- Archive old sessions after 1 year
- Archive API logs after 90 days
- Move deleted messages to archive table

---

## Backup Strategy

### Critical Tables (Daily Backup)
- USER, USER_PROFILE, ROLE, PERMISSION
- SESSION, MESSAGE
- DESIGN_PATTERN, CODE_EXAMPLE

### Analytics Tables (Weekly Backup)
- SESSION_ANALYTICS, API_USAGE_LOG
- SEARCH_HISTORY, MESSAGE_RATING

### Logs (No Backup Needed)
- ERROR_LOG (retained 30 days)

---

**Document Version**: 1.0  
**Last Updated**: November 18, 2025  
**Author**: Team 2 - Java OOD AI Assistant  
**Status**: Complete Schema Design

