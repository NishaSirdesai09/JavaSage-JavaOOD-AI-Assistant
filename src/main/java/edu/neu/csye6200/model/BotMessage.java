package edu.neu.csye6200.model;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

/**
 * BotMessage Document Class for MongoDB
 * Represents messages sent by the chatbot
 * Demonstrates: Inheritance, Polymorphism
 * 
 */
@Document(collection = "messages")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
public class BotMessage extends Message {

    @Field("confidence_score")
    private Double confidenceScore;

    @Field("response_source")
    private String responseSource; // e.g., "AI", "RULE_BASED"

    /**
     * Implementation of abstract method from Message
     * Demonstrates: Polymorphism
     */
    @Override
    public String getMessageDetails() {
        return "Bot Message: " + getContent() + 
               " (Confidence: " + confidenceScore + 
               ", Source: " + responseSource + ") at " + getTimestamp();
    }

    /**
     * Constructor for BotMessage
     */
    public BotMessage(String sessionId, String content, Double confidenceScore, String responseSource) {
        super();
        setSessionId(sessionId);
        setContent(content);
        setSenderType(SenderType.BOT);
        this.confidenceScore = confidenceScore;
        this.responseSource = responseSource;
    }
}

