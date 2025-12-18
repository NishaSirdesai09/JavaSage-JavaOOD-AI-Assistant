package edu.neu.csye6200.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;

/**
 * Session Document Class for MongoDB
 * Represents a conversation session between user and chatbot
 * Demonstrates: Encapsulation, Document Relationships
 * 
 */
@Document(collection = "sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Session {

    @Id
    private String id;

    @Field("user_id")
    private String userId;

    @Field("start_time")
    private LocalDateTime startTime;

    @Field("end_time")
    private LocalDateTime endTime;

    @Field("context_data")
    private String contextData;

    @Field("is_active")
    private Boolean isActive;

    public void onCreate() {
        if (startTime == null) {
            startTime = LocalDateTime.now();
        }
        if (isActive == null) {
            isActive = true;
        }
    }

    /**
     * Get context information for AI processing
     */
    public String getContext() {
        return contextData != null ? contextData : "";
    }

    /**
     * End the session
     */
    public void endSession() {
        this.endTime = LocalDateTime.now();
        this.isActive = false;
    }
}

