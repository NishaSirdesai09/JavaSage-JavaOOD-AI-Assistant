package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Message Response DTO
 * Demonstrates: Data Transfer Object Pattern, Builder Pattern
 * 
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageResponse {

    private String messageId;
    private String content;
    private String senderType;
    private LocalDateTime timestamp;
    private String responseSource;
    private Double confidenceScore;
}

