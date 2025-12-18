package edu.neu.csye6200.service.strategy;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Rule-Based Response Strategy Implementation
 * Demonstrates: Strategy Pattern Implementation
 * Uses predefined rules and keywords to generate responses
 * 
 */
@Component
public class RuleBasedResponseStrategy implements IResponseStrategy {

    private final Map<String, String> ruleBasedResponses;

    public RuleBasedResponseStrategy() {
        // Initialize rule-based responses
        ruleBasedResponses = new HashMap<>();
        ruleBasedResponses.put("hello", "Hello! I'm Java OOD AI Assistant, your OOD learning assistant. How can I help you today?");
        ruleBasedResponses.put("hi", "Hi there! Ready to learn about Object-Oriented Design?");
        ruleBasedResponses.put("help", "I can help you with:\n- Design Patterns (Singleton, Factory, Strategy, Observer, etc.)\n- SOLID Principles\n- Java OOP Concepts\n- Code examples and explanations\nWhat would you like to learn about?");
        ruleBasedResponses.put("thanks", "You're welcome! Feel free to ask more questions anytime.");
        ruleBasedResponses.put("bye", "Goodbye! Keep practicing your OOD skills. See you next time!");
    }

    @Override
    public String generateResponse(String userMessage, String context) {
        String lowerMessage = userMessage.toLowerCase().trim();
        
        // Check for exact matches first
        for (Map.Entry<String, String> entry : ruleBasedResponses.entrySet()) {
            if (lowerMessage.contains(entry.getKey())) {
                return entry.getValue();
            }
        }
        
        // Default response if no rule matches
        return null;
    }

    @Override
    public String getStrategyName() {
        return "RULE_BASED_STRATEGY";
    }

    @Override
    public boolean canHandle(String userMessage) {
        String lowerMessage = userMessage.toLowerCase().trim();
        return ruleBasedResponses.keySet().stream()
                .anyMatch(lowerMessage::contains);
    }
}

