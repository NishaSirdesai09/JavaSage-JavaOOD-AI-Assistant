package edu.neu.csye6200.service;

import edu.neu.csye6200.model.BotMessage;
import edu.neu.csye6200.model.Session;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.MessageRepository;
import edu.neu.csye6200.service.strategy.AIResponseStrategy;
import edu.neu.csye6200.service.strategy.RuleBasedResponseStrategy;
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
 * Unit tests for MessageService
 * Demonstrates: Unit Testing, Mocking
 * 
 */
@ExtendWith(MockitoExtension.class)
public class MessageServiceTest {

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private ConversationManager conversationManager;

    @Mock
    private RuleBasedResponseStrategy ruleBasedStrategy;

    @Mock
    private AIResponseStrategy aiResponseStrategy;

    @InjectMocks
    private MessageService messageService;

    private Session testSession;
    private User testUser;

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
    void testProcessMessage_WithRuleBasedStrategy() {
        // Arrange
        String userMessage = "hello";
        when(conversationManager.getSession("session1")).thenReturn(Optional.of(testSession));
        when(ruleBasedStrategy.canHandle(userMessage)).thenReturn(true);
        when(ruleBasedStrategy.generateResponse(eq(userMessage), any())).thenReturn("Hello! Welcome!");
        when(ruleBasedStrategy.getStrategyName()).thenReturn("RULE_BASED");
        when(messageRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        BotMessage response = messageService.processMessage("session1", userMessage);

        // Assert
        assertNotNull(response);
        assertEquals("Hello! Welcome!", response.getContent());
        assertEquals("RULE_BASED", response.getResponseSource());
        verify(messageRepository, times(2)).save(any()); // User message + Bot message
    }

    @Test
    void testProcessMessage_WithAIStrategy() {
        // Arrange
        String userMessage = "Explain SOLID principles";
        when(conversationManager.getSession("session1")).thenReturn(Optional.of(testSession));
        when(ruleBasedStrategy.canHandle(userMessage)).thenReturn(false);
        when(aiResponseStrategy.generateResponse(eq(userMessage), any())).thenReturn("SOLID principles are...");
        when(aiResponseStrategy.getStrategyName()).thenReturn("AI_STRATEGY");
        when(messageRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        BotMessage response = messageService.processMessage("session1", userMessage);

        // Assert
        assertNotNull(response);
        assertEquals("SOLID principles are...", response.getContent());
        assertEquals("AI_STRATEGY", response.getResponseSource());
    }

    @Test
    void testProcessMessage_SessionNotFound() {
        // Arrange
        when(conversationManager.getSession("session999")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(RuntimeException.class, () -> {
            messageService.processMessage("session999", "test message");
        });
    }
}

