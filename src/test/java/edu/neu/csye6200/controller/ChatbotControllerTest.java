package edu.neu.csye6200.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.neu.csye6200.dto.MessageRequest;
import edu.neu.csye6200.dto.SessionRequest;
import edu.neu.csye6200.model.BotMessage;
import edu.neu.csye6200.model.Session;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.UserRepository;
import edu.neu.csye6200.service.ConversationManager;
import edu.neu.csye6200.service.MessageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for ChatbotController
 * Demonstrates: Integration Testing, REST API Testing
 * 
 */
@WebMvcTest(ChatbotController.class)
public class ChatbotControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private MessageService messageService;

    @MockBean
    private ConversationManager conversationManager;

    @MockBean
    private UserRepository userRepository;

    private User testUser;
    private Session testSession;
    private BotMessage testBotMessage;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
            .username("testuser")
            .email("test@test.com")
            .passwordHash("hashed")
            .build();
        testUser.setId("user1");

        testSession = new Session();
        testSession.setId("session1");
        testSession.setUserId(testUser.getId());
        testSession.setIsActive(true);
        testSession.setStartTime(LocalDateTime.now());

        testBotMessage = new BotMessage();
        testBotMessage.setId("message1");
        testBotMessage.setContent("This is a test response");
        testBotMessage.setConfidenceScore(0.95);
        testBotMessage.setResponseSource("AI_STRATEGY");
    }

    @Test
    void testHealthCheck() throws Exception {
        mockMvc.perform(get("/api/chat/health"))
            .andExpect(status().isOk())
            .andExpect(content().string("Java OOD AI Assistant API is running!"));
    }

    @Test
    void testCreateSession() throws Exception {
        // Arrange
        SessionRequest request = new SessionRequest("user1");
        when(userRepository.findById("user1")).thenReturn(Optional.of(testUser));
        when(conversationManager.createSession(any(User.class))).thenReturn(testSession);

        // Act & Assert
        mockMvc.perform(post("/api/chat/session")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.sessionId").value("session1"))
            .andExpect(jsonPath("$.userId").value("user1"))
            .andExpect(jsonPath("$.isActive").value(true));
    }

    @Test
    void testSendMessage() throws Exception {
        // Arrange
        MessageRequest request = new MessageRequest("session1", "What is Singleton pattern?");
        when(messageService.processMessage("session1", "What is Singleton pattern?"))
            .thenReturn(testBotMessage);

        // Act & Assert
        mockMvc.perform(post("/api/chat/message")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.messageId").value("message1"))
            .andExpect(jsonPath("$.content").value("This is a test response"))
            .andExpect(jsonPath("$.senderType").value("BOT"))
            .andExpect(jsonPath("$.responseSource").value("AI_STRATEGY"))
            .andExpect(jsonPath("$.confidenceScore").value(0.95));
    }

    @Test
    void testSendMessage_InvalidRequest() throws Exception {
        // Arrange
        MessageRequest request = new MessageRequest("", ""); // Invalid - empty strings

        // Act & Assert
        mockMvc.perform(post("/api/chat/message")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest());
    }

    @Test
    void testGetSession() throws Exception {
        // Arrange
        when(conversationManager.getSession("session1")).thenReturn(Optional.of(testSession));
        when(messageService.getMessageCount("session1")).thenReturn(5L);

        // Act & Assert
        mockMvc.perform(get("/api/chat/session/session1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.sessionId").value("session1"))
            .andExpect(jsonPath("$.userId").value("user1"))
            .andExpect(jsonPath("$.messageCount").value(5));
    }

    @Test
    void testGetSession_NotFound() throws Exception {
        // Arrange
        when(conversationManager.getSession("session999")).thenReturn(Optional.empty());

        // Act & Assert
        mockMvc.perform(get("/api/chat/session/session999"))
            .andExpect(status().isNotFound());
    }

    @Test
    void testEndSession() throws Exception {
        // Arrange
        when(conversationManager.getSession("session1")).thenReturn(Optional.of(testSession));

        // Act & Assert
        mockMvc.perform(put("/api/chat/session/session1/end"))
            .andExpect(status().isOk());
    }
}

