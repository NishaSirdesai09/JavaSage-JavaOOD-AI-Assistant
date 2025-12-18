-- Test Data for Java OOD AI Assistant Application

-- Insert test users
INSERT INTO users (user_id, username, email, password_hash, created_at, updated_at) VALUES
(1, 'testuser', 'test@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', NOW(), NOW()),
(2, 'student1', 'student1@neu.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', NOW(), NOW()),
(3, 'admin', 'admin@javaoodaiassistant.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', NOW(), NOW());

-- Insert test sessions
INSERT INTO sessions (session_id, user_id, start_time, is_active, context_data) VALUES
(1, 1, NOW(), true, '{"topic": "Design Patterns"}'),
(2, 1, NOW() - INTERVAL '1 hour', false, '{"topic": "SOLID Principles"}'),
(3, 2, NOW(), true, '{"topic": "Inheritance"}');

-- Insert test messages
INSERT INTO messages (message_id, session_id, content, sender_type, timestamp, message_type) VALUES
(1, 1, 'What is Singleton pattern?', 'USER', NOW() - INTERVAL '10 minutes', 'USER'),
(2, 1, 'The Singleton pattern ensures a class has only one instance...', 'BOT', NOW() - INTERVAL '9 minutes', 'BOT'),
(3, 1, 'Can you give an example?', 'USER', NOW() - INTERVAL '8 minutes', 'USER'),
(4, 1, 'Here is an example: public class Singleton { ... }', 'BOT', NOW() - INTERVAL '7 minutes', 'BOT'),
(5, 2, 'Explain SOLID principles', 'USER', NOW() - INTERVAL '2 hours', 'USER'),
(6, 2, 'SOLID principles are five design principles...', 'BOT', NOW() - INTERVAL '2 hours', 'BOT');

-- Update bot messages with additional fields
UPDATE messages SET 
    confidence_score = 0.95,
    response_source = 'AI_STRATEGY'
WHERE message_id IN (2, 4, 6) AND message_type = 'BOT';

