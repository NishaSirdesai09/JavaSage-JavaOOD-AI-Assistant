package edu.neu.csye6200.service;

import edu.neu.csye6200.model.Session;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.SessionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for ConversationManager
 * Demonstrates: Unit Testing, Mocking, Singleton Pattern Testing
 * 
 */
@ExtendWith(MockitoExtension.class)
public class ConversationManagerTest {

    @Mock
    private SessionRepository sessionRepository;

    @InjectMocks
    private ConversationManager conversationManager;

    private User testUser;
    private Session testSession;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
            .username("testuser")
            .email("test@test.com")
            .passwordHash("hashedpassword")
            .build();
        testUser.setId("user1");

        testSession = new Session();
        testSession.setId("session1");
        testSession.setUserId(testUser.getId());
        testSession.setIsActive(true);
    }

    @Test
    void testCreateSession() {
        // Arrange
        when(sessionRepository.save(any(Session.class))).thenAnswer(invocation -> {
            Session session = invocation.getArgument(0);
            session.setId("session1");
            return session;
        });

        // Act
        Session createdSession = conversationManager.createSession(testUser);

        // Assert
        assertNotNull(createdSession);
        assertEquals(testUser.getId(), createdSession.getUserId());
        assertTrue(createdSession.getIsActive());
        assertNotNull(createdSession.getStartTime());
        verify(sessionRepository, times(1)).save(any(Session.class));
    }

    @Test
    void testGetSession_Exists() {
        // Arrange
        when(sessionRepository.findById("session1")).thenReturn(Optional.of(testSession));

        // Act
        Optional<Session> result = conversationManager.getSession("session1");

        // Assert
        assertTrue(result.isPresent());
        assertEquals(testSession, result.get());
    }

    @Test
    void testGetSession_NotExists() {
        // Arrange
        when(sessionRepository.findById("session999")).thenReturn(Optional.empty());

        // Act
        Optional<Session> result = conversationManager.getSession("session999");

        // Assert
        assertFalse(result.isPresent());
    }

    @Test
    void testGetOrCreateActiveSession_Existing() {
        // Arrange
        when(sessionRepository.findFirstByUserIdAndIsActiveOrderByStartTimeDesc(testUser.getId(), true))
            .thenReturn(Optional.of(testSession));

        // Act
        Session result = conversationManager.getOrCreateActiveSession(testUser);

        // Assert
        assertNotNull(result);
        assertEquals(testSession, result);
        verify(sessionRepository, never()).save(any(Session.class));
    }

    @Test
    void testGetOrCreateActiveSession_New() {
        // Arrange
        when(sessionRepository.findFirstByUserIdAndIsActiveOrderByStartTimeDesc(testUser.getId(), true))
            .thenReturn(Optional.empty());
        when(sessionRepository.save(any(Session.class))).thenAnswer(invocation -> {
            Session session = invocation.getArgument(0);
            session.setId("session1");
            return session;
        });

        // Act
        Session result = conversationManager.getOrCreateActiveSession(testUser);

        // Assert
        assertNotNull(result);
        assertTrue(result.getIsActive());
        verify(sessionRepository, times(1)).save(any(Session.class));
    }

    @Test
    void testEndSession() {
        // Arrange
        when(sessionRepository.findById("session1")).thenReturn(Optional.of(testSession));
        when(sessionRepository.save(any(Session.class))).thenReturn(testSession);

        // Act
        conversationManager.endSession("session1");

        // Assert
        assertFalse(testSession.getIsActive());
        assertNotNull(testSession.getEndTime());
        verify(sessionRepository, times(1)).save(testSession);
    }

    @Test
    void testUpdateContext() {
        // Arrange
        String newContext = "{\"topic\": \"Singleton Pattern\"}";
        when(sessionRepository.findById("session1")).thenReturn(Optional.of(testSession));
        when(sessionRepository.save(any(Session.class))).thenReturn(testSession);

        // Act
        conversationManager.updateContext("session1", newContext);

        // Assert
        assertEquals(newContext, testSession.getContextData());
        verify(sessionRepository, times(1)).save(testSession);
    }
}

