package edu.neu.csye6200.service;

import edu.neu.csye6200.exception.ResourceNotFoundException;
import edu.neu.csye6200.model.BotMessage;
import edu.neu.csye6200.model.CourseEnrollment;
import edu.neu.csye6200.model.Message;
import edu.neu.csye6200.model.Session;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.model.UserMessage;
import edu.neu.csye6200.repository.CourseEnrollmentRepository;
import edu.neu.csye6200.repository.MessageRepository;
import edu.neu.csye6200.repository.UserRepository;
import edu.neu.csye6200.service.strategy.AIResponseStrategy;
import edu.neu.csye6200.service.strategy.IResponseStrategy;
import edu.neu.csye6200.service.strategy.RuleBasedResponseStrategy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Message Service
 * Demonstrates: Single Responsibility Principle, Dependency Inversion
 * Handles message processing and response generation using Strategy Pattern
 * 
 */
@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final ConversationManager conversationManager;
    private final RuleBasedResponseStrategy ruleBasedStrategy;
    private final AIResponseStrategy aiResponseStrategy;
    private final UserRepository userRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final DocumentService documentService;

    @Autowired
    public MessageService(MessageRepository messageRepository,
            ConversationManager conversationManager,
            RuleBasedResponseStrategy ruleBasedStrategy,
            AIResponseStrategy aiResponseStrategy,
            UserRepository userRepository,
            CourseEnrollmentRepository enrollmentRepository,
            DocumentService documentService) {
        this.messageRepository = messageRepository;
        this.conversationManager = conversationManager;
        this.ruleBasedStrategy = ruleBasedStrategy;
        this.aiResponseStrategy = aiResponseStrategy;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.documentService = documentService;
    }

    /**
     * Process user message and generate bot response
     * Demonstrates: Strategy Pattern usage, Polymorphism
     * 
     * @param sessionId          the session ID
     * @param userMessageContent the user's message content
     * @return bot response message
     */
    @Transactional
    public BotMessage processMessage(String sessionId, String userMessageContent) {
        // Get the session - throws ResourceNotFoundException if not found
        Session session = conversationManager.getSession(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session", sessionId));

        // Save user message
        UserMessage userMessage = new UserMessage(sessionId, userMessageContent);
        userMessage.onCreate();
        messageRepository.save(userMessage);

        // Select appropriate strategy
        IResponseStrategy strategy = selectStrategy(userMessageContent);

        // Build enhanced context with course documents if user is a student
        String context = buildEnhancedContext(session);

        // Generate response using selected strategy
        String botResponse = strategy.generateResponse(userMessageContent, context);

        // Create and save bot message
        BotMessage botMessage = new BotMessage(
                sessionId,
                botResponse,
                0.95, // Confidence score
                strategy.getStrategyName());
        botMessage.onCreate();
        messageRepository.save(botMessage);

        return botMessage;
    }

    /**
     * Select appropriate response strategy
     * Demonstrates: Strategy Pattern
     * 
     * @param userMessage the user's message
     * @return selected strategy
     */
    private IResponseStrategy selectStrategy(String userMessage) {
        // Always use Blackwell vLLM (Gemma 3 12B) for all queries
        return aiResponseStrategy;
    }

    /**
     * Get conversation history for a session
     * 
     * @param sessionId the session ID
     * @return list of messages
     */
    public List<Message> getConversationHistory(String sessionId) {
        return messageRepository.findBySessionIdOrderByTimestampAsc(sessionId);
    }

    /**
     * Save a message
     * 
     * @param message the message to save
     * @return saved message
     */
    public Message saveMessage(Message message) {
        return messageRepository.save(message);
    }

    /**
     * Get message count for a session
     * 
     * @param sessionId the session ID
     * @return message count
     */
    public long getMessageCount(String sessionId) {
        return messageRepository.countBySessionId(sessionId);
    }

    /**
     * Build enhanced context with course documents for students
     * 
     * @param session the session
     * @return enhanced context string
     */
    private String buildEnhancedContext(Session session) {
        StringBuilder contextBuilder = new StringBuilder();
        
        // Add existing session context
        String sessionContext = session.getContext();
        if (sessionContext != null && !sessionContext.isEmpty()) {
            contextBuilder.append(sessionContext);
        }

        // If user is a student, add course document context
        try {
            User user = userRepository.findById(session.getUserId()).orElse(null);
            if (user != null && "STUDENT".equals(user.getRole())) {
                // Get all enrolled courses for the student
                List<CourseEnrollment> enrollments = enrollmentRepository.findByStudentIdAndStatus(
                    session.getUserId(), "ENROLLED");
                
                if (!enrollments.isEmpty()) {
                    // Get document context for all enrolled courses
                    List<String> courseIds = enrollments.stream()
                        .map(CourseEnrollment::getCourseId)
                        .collect(Collectors.toList());
                    
                    for (String courseId : courseIds) {
                        String courseContext = documentService.getDocumentContext(courseId);
                        if (courseContext != null && !courseContext.isEmpty()) {
                            if (contextBuilder.length() > 0) {
                                contextBuilder.append("\n\n");
                            }
                            contextBuilder.append(courseContext);
                        }
                    }
                }
            }
        } catch (Exception e) {
            // Log error but don't fail the request
            System.err.println("Error building enhanced context: " + e.getMessage());
        }

        return contextBuilder.toString();
    }
}
