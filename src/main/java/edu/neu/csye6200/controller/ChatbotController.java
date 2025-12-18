package edu.neu.csye6200.controller;

import edu.neu.csye6200.dto.*;
import edu.neu.csye6200.model.BotMessage;
import edu.neu.csye6200.model.Message;
import edu.neu.csye6200.model.Session;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.exception.ResourceNotFoundException;
import edu.neu.csye6200.repository.UserRepository;
import edu.neu.csye6200.service.ConversationManager;
import edu.neu.csye6200.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Chatbot REST Controller
 * Demonstrates: Single Responsibility Principle, REST API Design
 * Handles all chatbot-related API endpoints
 * 
 */
@RestController
@RequestMapping("/chat")
public class ChatbotController {

    private final MessageService messageService;
    private final ConversationManager conversationManager;
    private final UserRepository userRepository;

    @Autowired
    public ChatbotController(MessageService messageService,
            ConversationManager conversationManager,
            UserRepository userRepository) {
        this.messageService = messageService;
        this.conversationManager = conversationManager;
        this.userRepository = userRepository;
    }

    /**
     * Send a message and get bot response
     * POST /api/chat/message
     * 
     * @param request message request
     * @return bot response
     */
    @PostMapping("/message")
    public ResponseEntity<MessageResponse> sendMessage(@Valid @RequestBody MessageRequest request) {
        // Validate session exists first - throws ResourceNotFoundException if not found
        conversationManager.getSession(request.getSessionId())
                .orElseThrow(() -> new ResourceNotFoundException("Session", request.getSessionId()));

        BotMessage botMessage = messageService.processMessage(
                request.getSessionId(),
                request.getContent());

        MessageResponse response = MessageResponse.builder()
                .messageId(botMessage.getId())
                .content(botMessage.getContent())
                .senderType(botMessage.getSenderType().toString())
                .timestamp(botMessage.getTimestamp())
                .responseSource(botMessage.getResponseSource())
                .confidenceScore(botMessage.getConfidenceScore())
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * Create a new chat session
     * POST /api/chat/session
     * 
     * @param request session request
     * @return created session
     */
    @PostMapping("/session")
    public ResponseEntity<SessionResponse> createSession(@Valid @RequestBody SessionRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getUserId()));

        Session session = conversationManager.createSession(user);

        SessionResponse response = SessionResponse.builder()
                .sessionId(session.getId())
                .userId(user.getId())
                .startTime(session.getStartTime())
                .isActive(session.getIsActive())
                .messageCount(0)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get conversation history for a session
     * GET /api/chat/history/{sessionId}
     * 
     * @param sessionId the session ID
     * @return conversation history
     */
    @GetMapping("/history/{sessionId}")
    public ResponseEntity<ConversationHistoryResponse> getHistory(@PathVariable String sessionId) {
        // Validate session exists first - throws ResourceNotFoundException if not found
        conversationManager.getSession(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session", sessionId));

        List<Message> messages = messageService.getConversationHistory(sessionId);

        List<MessageResponse> messageResponses = messages.stream()
                .map(msg -> MessageResponse.builder()
                        .messageId(msg.getId())
                        .content(msg.getContent())
                        .senderType(msg.getSenderType().toString())
                        .timestamp(msg.getTimestamp())
                        .build())
                .collect(Collectors.toList());

        ConversationHistoryResponse response = ConversationHistoryResponse.builder()
                .sessionId(sessionId)
                .messages(messageResponses)
                .totalMessages(messageResponses.size())
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * Get session details
     * GET /api/chat/session/{sessionId}
     * 
     * @param sessionId the session ID
     * @return session details
     */
    @GetMapping("/session/{sessionId}")
    public ResponseEntity<SessionResponse> getSession(@PathVariable String sessionId) {
        Session session = conversationManager.getSession(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session", sessionId));

        long messageCount = messageService.getMessageCount(sessionId);

        SessionResponse response = SessionResponse.builder()
                .sessionId(session.getId())
                .userId(session.getUserId())
                .startTime(session.getStartTime())
                .endTime(session.getEndTime())
                .isActive(session.getIsActive())
                .messageCount((int) messageCount)
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * End a chat session
     * PUT /api/chat/session/{sessionId}/end
     * 
     * @param sessionId the session ID
     * @return success response
     */
    @PutMapping("/session/{sessionId}/end")
    public ResponseEntity<Void> endSession(@PathVariable String sessionId) {
        // Validate session exists first - throws ResourceNotFoundException if not found
        conversationManager.getSession(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session", sessionId));

        conversationManager.endSession(sessionId);
        return ResponseEntity.ok().build();
    }

    /**
     * Get all sessions for a user
     * GET /api/chat/sessions/user/{userId}
     * 
     * @param userId the user ID
     * @return list of sessions
     */
    @GetMapping("/sessions/user/{userId}")
    public ResponseEntity<List<SessionResponse>> getUserSessions(@PathVariable String userId) {
        // Validate user exists
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        List<Session> sessions = conversationManager.getUserSessions(userId);
        
        List<SessionResponse> sessionResponses = sessions.stream()
                .map(session -> {
                    long messageCount = messageService.getMessageCount(session.getId());
                    return SessionResponse.builder()
                            .sessionId(session.getId())
                            .userId(session.getUserId())
                            .startTime(session.getStartTime())
                            .endTime(session.getEndTime())
                            .isActive(session.getIsActive())
                            .messageCount((int) messageCount)
                            .build();
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(sessionResponses);
    }

    /**
     * Health check endpoint
     * GET /api/chat/health
     * 
     * @return health status
     */
    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("Java OOD AI Assistant API is running!");
    }
}
