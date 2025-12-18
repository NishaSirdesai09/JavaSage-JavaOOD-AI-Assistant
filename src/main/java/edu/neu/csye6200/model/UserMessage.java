package edu.neu.csye6200.model;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import org.springframework.data.mongodb.core.mapping.Document;

/**
 * UserMessage Document Class for MongoDB
 * Represents messages sent by users
 * Demonstrates: Inheritance, Polymorphism
 * 
 */
@Document(collection = "messages")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
public class UserMessage extends Message {

    /**
     * Implementation of abstract method from Message
     * Demonstrates: Polymorphism
     */
    @Override
    public String getMessageDetails() {
        return "User Message: " + getContent() + " at " + getTimestamp();
    }

    /**
     * Constructor for UserMessage
     */
    public UserMessage(String sessionId, String content) {
        super();
        setSessionId(sessionId);
        setContent(content);
        setSenderType(SenderType.USER);
    }
}

