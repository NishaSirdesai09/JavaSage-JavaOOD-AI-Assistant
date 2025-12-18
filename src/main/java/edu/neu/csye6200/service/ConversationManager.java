package edu.neu.csye6200.service;

import edu.neu.csye6200.model.Session;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.SessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Conversation Manager - Singleton Pattern Implementation
 * Demonstrates: Singleton Pattern, Single Responsibility Principle
 * Manages conversation sessions across the application
 * 
 */
@Service
public class ConversationManager {

    private final SessionRepository sessionRepository;
    
    // Store active sessions in memory for quick access
    private final Map<String, Session> activeSessions;

    @Autowired
    public ConversationManager(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
        this.activeSessions = new ConcurrentHashMap<>();
    }

    /**
     * Create a new conversation session for a user
     * @param user the user
     * @return created session
     */
    public Session createSession(User user) {
        Session session = new Session();
        session.setUserId(user.getId());
        session.onCreate();
        
        Session savedSession = sessionRepository.save(session);
        activeSessions.put(savedSession.getId(), savedSession);
        
        return savedSession;
    }

    /**
     * Get an existing session by ID
     * @param sessionId the session ID
     * @return optional containing the session
     */
    public Optional<Session> getSession(String sessionId) {
        // Check in-memory cache first
        if (activeSessions.containsKey(sessionId)) {
            return Optional.of(activeSessions.get(sessionId));
        }
        
        // Otherwise fetch from database
        return sessionRepository.findById(sessionId);
    }

    /**
     * Get the active session for a user, or create a new one
     * @param user the user
     * @return active or newly created session
     */
    public Session getOrCreateActiveSession(User user) {
        Optional<Session> activeSession = sessionRepository
                .findFirstByUserIdAndIsActiveOrderByStartTimeDesc(user.getId(), true);
        
        if (activeSession.isPresent()) {
            Session session = activeSession.get();
            activeSessions.put(session.getId(), session);
            return session;
        }
        
        return createSession(user);
    }

    /**
     * End a conversation session
     * @param sessionId the session ID
     */
    public void endSession(String sessionId) {
        Optional<Session> sessionOpt = getSession(sessionId);
        if (sessionOpt.isPresent()) {
            Session session = sessionOpt.get();
            session.endSession();
            sessionRepository.save(session);
            activeSessions.remove(sessionId);
        }
    }

    /**
     * Update session context
     * @param sessionId the session ID
     * @param context new context data
     */
    public void updateContext(String sessionId, String context) {
        Optional<Session> sessionOpt = getSession(sessionId);
        if (sessionOpt.isPresent()) {
            Session session = sessionOpt.get();
            session.setContextData(context);
            sessionRepository.save(session);
        }
    }

    /**
     * Get count of active sessions
     * @return number of active sessions
     */
    public int getActiveSessionCount() {
        return activeSessions.size();
    }

    /**
     * Get all sessions for a user, ordered by start time descending (most recent first)
     * @param userId the user ID
     * @return list of sessions
     */
    public List<Session> getUserSessions(String userId) {
        List<Session> sessions = sessionRepository.findByUserId(userId);
        // Sort by start time descending (most recent first)
        sessions.sort((s1, s2) -> {
            if (s1.getStartTime() == null && s2.getStartTime() == null) return 0;
            if (s1.getStartTime() == null) return 1;
            if (s2.getStartTime() == null) return -1;
            return s2.getStartTime().compareTo(s1.getStartTime());
        });
        return sessions;
    }
}

