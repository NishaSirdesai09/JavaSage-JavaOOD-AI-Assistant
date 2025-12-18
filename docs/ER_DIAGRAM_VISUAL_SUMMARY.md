# Java OOD AI Assistant - ER Diagram Visual Summary

## Complete Database Architecture - 25 Tables

```
┌────────────────────────────────────────────────────────────────────────────┐
│                        Java OOD AI Assistant DATABASE SCHEMA                            │
│                         25 Tables, 30+ Relationships                       │
└────────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════
                          1. USER MANAGEMENT LAYER
═══════════════════════════════════════════════════════════════════════════

┌─────────────────┐           ┌──────────────────┐
│      USER       │───1:1────│  USER_PROFILE    │
├─────────────────┤           ├──────────────────┤
│ PK user_id      │           │ PK profile_id    │
│ UK username     │           │ FK user_id       │
│ UK email        │           │    first_name    │
│    password_hash│           │    last_name     │
│ FK role_id      │           │    institution   │
│    is_active    │           │    course        │
│    created_at   │           │    avatar_url    │
└────────┬────────┘           │    preferences   │
         │                    └──────────────────┘
         │
         │ M:1
         ▼
┌─────────────────┐           ┌──────────────────┐
│      ROLE       │───1:M────│   PERMISSION     │
├─────────────────┤           ├──────────────────┤
│ PK role_id      │           │ PK permission_id │
│ UK role_name    │           │ FK role_id       │
│    description  │           │    permission_nm │
└─────────────────┘           │    resource      │
                              │    action        │
                              └──────────────────┘


═══════════════════════════════════════════════════════════════════════════
                        2. CONVERSATION LAYER
═══════════════════════════════════════════════════════════════════════════

┌─────────────────┐
│      USER       │
└────────┬────────┘
         │
         │ 1:M
         ▼
┌─────────────────┐           ┌──────────────────┐
│    SESSION      │───1:1────│ SESSION_ANALYTICS│
├─────────────────┤           ├──────────────────┤
│ PK session_id   │           │ PK analytics_id  │
│ FK user_id      │           │ FK session_id    │
│    title        │           │    total_msgs    │
│    context_data │           │    avg_response  │
│    is_active    │           │    confidence    │
│    start_time   │           │    top_topic     │
│    end_time     │           └──────────────────┘
│    session_mode │
└────────┬────────┘
         │
         │ 1:M                ┌──────────────────┐
         └───────────────────│   SESSION_TAG    │
                             ├──────────────────┤
         ┌──────────────────│ PK session_tag_id│
         │                   │ FK session_id    │
         │                   │ FK tag_id        │
         │                   └──────────────────┘
         │ 1:M                        │ M:1
         ▼                            ▼
┌─────────────────┐           ┌──────────────────┐
│    MESSAGE      │           │       TAG        │
├─────────────────┤           ├──────────────────┤
│ PK message_id   │           │ PK tag_id        │
│ FK session_id   │           │ UK tag_name      │
│    content      │           │    category      │
│    sender_type  │           │    color         │
│    timestamp    │           │    usage_count   │
│    message_type │           └──────────────────┘
│    is_edited    │
│    is_deleted   │
└────────┬────────┘
         │
         │ Inheritance (Single Table)
         │
    ┌────┼────┬─────────────┐
    │    │    │             │
    ▼    ▼    ▼             ▼
┌────┐┌────┐┌────┐    ┌──────────────────┐
│USER││BOT ││SYS │    │MESSAGE_ATTACHMENT│
│MSG ││MSG ││MSG │    ├──────────────────┤
└────┘└────┘└────┘    │ PK attachment_id │
   │                  │ FK message_id    │
   │                  │    file_name     │
   │                  │    file_url      │
   │ 1:M              │    file_size     │
   └─────────────────│    mime_type     │
                      └──────────────────┘
         │
         │ 1:M
         ▼
┌─────────────────┐
│ MESSAGE_RATING  │
├─────────────────┤
│ PK rating_id    │
│ FK message_id   │
│ FK user_id      │
│    rating       │
│    feedback     │
│    is_helpful   │
└─────────────────┘


═══════════════════════════════════════════════════════════════════════════
                        3. KNOWLEDGE BASE LAYER
═══════════════════════════════════════════════════════════════════════════

┌─────────────────┐
│   OOD_CONCEPT   │
├─────────────────┤
│ PK concept_id   │
│ UK concept_name │          ┌──────────────────┐
│    category     │──1:M────│ DESIGN_PATTERN   │
│    description  │          ├──────────────────┤
│    difficulty   │          │ PK pattern_id    │
│    view_count   │          │ UK pattern_name  │
└─────────────────┘          │    pattern_type  │
                              │    description   │
                              │    intent        │
                              │    structure     │
                              │    difficulty    │
                              │    usage_count   │
                              └────────┬─────────┘
                                       │
                                       │ 1:M
                                       ▼
                              ┌──────────────────┐
                              │  CODE_EXAMPLE    │
                              ├──────────────────┤
                              │ PK example_id    │
                              │ FK pattern_id    │
                              │    language      │
                              │    code_snippet  │
                              │    explanation   │
                              │    complexity    │
                              │    upvotes       │
                              └──────────────────┘


═══════════════════════════════════════════════════════════════════════════
                        4. USER ENGAGEMENT LAYER
═══════════════════════════════════════════════════════════════════════════

┌─────────────────┐
│      USER       │
└────────┬────────┘
         │
    ┌────┼────┬────────────┬──────────────┐
    │    │    │            │              │
    │1:M │1:M │1:M         │1:M           │1:M
    ▼    ▼    ▼            ▼              ▼
┌────┐┌────┐┌────────┐┌─────────┐┌──────────────┐
│FAV ││SRCH││  NOTIF ││FEEDBACK ││USER_ACHIEVMNT│
│MSG ││HIST││        ││         ││              │
└────┘└────┘└────────┘└─────────┘└──────┬───────┘
   │                                     │ M:1
   │ M:1                                 ▼
   │                              ┌──────────────┐
   └─────────────────────────────│ ACHIEVEMENT  │
            MESSAGE              ├──────────────┤
                                 │ PK achieve_id│
                                 │    name      │
                                 │    type      │
                                 │    points    │
                                 └──────────────┘

┌──────────────────┐
│ FAVORITE_MESSAGE │
├──────────────────┤
│ PK favorite_id   │
│ FK user_id       │
│ FK message_id    │
│    folder_name   │
│    notes         │
│    tags          │
└──────────────────┘

┌──────────────────┐
│ SEARCH_HISTORY   │
├──────────────────┤
│ PK search_id     │
│ FK user_id       │
│    search_query  │
│    search_type   │
│    results_count │
└──────────────────┘

┌──────────────────┐
│  NOTIFICATION    │
├──────────────────┤
│ PK notif_id      │
│ FK user_id       │
│    type          │
│    title         │
│    content       │
│    priority      │
│    is_read       │
└──────────────────┘

┌──────────────────┐
│  USER_FEEDBACK   │
├──────────────────┤
│ PK feedback_id   │
│ FK user_id       │
│ FK session_id    │
│    type          │
│    subject       │
│    feedback_text │
│    satisfaction  │
│    status        │
└──────────────────┘


═══════════════════════════════════════════════════════════════════════════
                        5. SYSTEM & ANALYTICS LAYER
═══════════════════════════════════════════════════════════════════════════

┌──────────────────┐
│  API_USAGE_LOG   │
├──────────────────┤
│ PK log_id        │
│ FK user_id       │
│    endpoint      │
│    http_method   │
│    status_code   │
│    response_time │
│    ip_address    │
│    created_at    │
└──────────────────┘

┌──────────────────┐
│   ERROR_LOG      │
├──────────────────┤
│ PK error_id      │
│ FK user_id       │
│ FK session_id    │
│    error_type    │
│    error_message │
│    stack_trace   │
│    severity      │
│    is_resolved   │
└──────────────────┘

┌──────────────────┐
│  SYSTEM_CONFIG   │
├──────────────────┤
│ PK config_id     │
│ UK config_key    │
│    config_value  │
│    data_type     │
│    category      │
└──────────────────┘


═══════════════════════════════════════════════════════════════════════════
                            RELATIONSHIP SUMMARY
═══════════════════════════════════════════════════════════════════════════

ONE-TO-ONE (1:1):
  • USER ↔ USER_PROFILE
  • SESSION ↔ SESSION_ANALYTICS

ONE-TO-MANY (1:M):
  • USER → SESSIONS
  • USER → FAVORITE_MESSAGES
  • USER → SEARCH_HISTORY
  • USER → NOTIFICATIONS
  • USER → USER_FEEDBACK
  • USER → API_USAGE_LOGS
  • SESSION → MESSAGES
  • SESSION → SESSION_TAGS
  • MESSAGE → MESSAGE_ATTACHMENTS
  • MESSAGE → MESSAGE_RATINGS
  • ROLE → PERMISSIONS
  • OOD_CONCEPT → DESIGN_PATTERNS
  • DESIGN_PATTERN → CODE_EXAMPLES

MANY-TO-MANY (M:M):
  • SESSIONS ↔ TAGS (via SESSION_TAG)
  • USERS ↔ ACHIEVEMENTS (via USER_ACHIEVEMENT)

INHERITANCE:
  • MESSAGE → USER_MESSAGE
  • MESSAGE → BOT_MESSAGE
  • MESSAGE → SYSTEM_MESSAGE


═══════════════════════════════════════════════════════════════════════════
                            KEY DESIGN DECISIONS
═══════════════════════════════════════════════════════════════════════════

✅ Single Table Inheritance for MESSAGE
   - Pros: Simple queries, referential integrity
   - Cons: Some null columns for subtypes

✅ Separate USER_PROFILE table
   - Pros: Performance (core user data stays small)
   - Cons: Extra join for profile data

✅ Soft Deletes for MESSAGES
   - Pros: Audit trail, data recovery
   - Cons: Need to filter is_deleted in queries

✅ Denormalized Counters
   - session.message_count cached for performance
   - Recalculate periodically for accuracy

✅ JSON Fields for Flexibility
   - context_data, preferences, metadata
   - Easy to extend without schema changes

✅ Separate Analytics Tables
   - SESSION_ANALYTICS, API_USAGE_LOG
   - Can be archived/partitioned independently


═══════════════════════════════════════════════════════════════════════════
                            IMPLEMENTATION PHASES
═══════════════════════════════════════════════════════════════════════════

MILESTONE 1: Core Tables (5)
  ✅ USER
  ✅ SESSION
  ✅ MESSAGE
  ✅ USER_MESSAGE
  ✅ BOT_MESSAGE

MILESTONE 2: Extended Features (10)
  ⏳ USER_PROFILE
  ⏳ ROLE, PERMISSION
  ⏳ SESSION_ANALYTICS
  ⏳ MESSAGE_RATING
  ⏳ FAVORITE_MESSAGE
  ⏳ NOTIFICATION
  ⏳ TAG, SESSION_TAG
  ⏳ MESSAGE_ATTACHMENT

MILESTONE 3: Advanced Features (10)
  📅 OOD_CONCEPT
  📅 DESIGN_PATTERN
  📅 CODE_EXAMPLE
  📅 SEARCH_HISTORY
  📅 USER_FEEDBACK
  📅 ACHIEVEMENT, USER_ACHIEVEMENT
  📅 API_USAGE_LOG
  📅 ERROR_LOG
  📅 SYSTEM_CONFIG


═══════════════════════════════════════════════════════════════════════════
                            SCALABILITY NOTES
═══════════════════════════════════════════════════════════════════════════

PARTITIONING STRATEGY:
  • MESSAGE table: Partition by month (timestamp)
  • API_USAGE_LOG: Partition by week
  • ERROR_LOG: Partition by day

ARCHIVING STRATEGY:
  • Messages older than 1 year → archive table
  • Logs older than 90 days → archive storage
  • Deleted users after 30 days → permanent delete

CACHING STRATEGY:
  • Active sessions: Redis (30 min TTL)
  • Design patterns: Application cache (indefinite)
  • User profiles: Redis (1 hour TTL)

INDEXES (Critical):
  • session(user_id, is_active)
  • message(session_id, timestamp)
  • message_rating(message_id)
  • favorite_message(user_id)
  • notification(user_id, is_read)


═══════════════════════════════════════════════════════════════════════════
                            SIZE ESTIMATES
═══════════════════════════════════════════════════════════════════════════

PER ACTIVE USER (Monthly):
  • User record: 1 KB
  • Profile: 2 KB
  • Sessions (5): 25 KB
  • Messages (50): 250 KB
  • Analytics: 10 KB
  • TOTAL: ~288 KB/user/month

SYSTEM SCALE (10,000 users):
  • Total data: 2.8 GB/month
  • With indexes: 4 GB/month
  • 1 year: 48 GB
  • With archiving: 20 GB active


═══════════════════════════════════════════════════════════════════════════
```

**Document Created**: November 18, 2025  
**Team**: Java OOD AI Assistant - Team 2  
**Total Tables**: 25  
**Total Relationships**: 30+  
**Status**: Production-Ready Design ✅

