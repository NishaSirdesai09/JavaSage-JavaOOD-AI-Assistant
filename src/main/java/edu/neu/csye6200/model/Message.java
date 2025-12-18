package edu.neu.csye6200.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;

/**
 * Abstract Message Document Class for MongoDB
 * Demonstrates: Abstraction, Inheritance, Polymorphism
 * Base class for different types of messages
 * 
 */
@Document(collection = "messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
public abstract class Message {

    @Id
    private String id;

    @Field("session_id")
    private String sessionId;

    private String content;

    @Field("sender_type")
    private SenderType senderType;

    private LocalDateTime timestamp;

    public void onCreate() {
        if (timestamp == null) {
            timestamp = LocalDateTime.now();
        }
    }

    /**
     * Abstract method to get message details
     * Subclasses must implement this
     */
    public abstract String getMessageDetails();

    /**
     * Enum for sender type
     */
    public enum SenderType {
        USER,
        BOT,
        SYSTEM
    }
}

