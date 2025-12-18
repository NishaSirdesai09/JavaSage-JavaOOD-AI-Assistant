package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

/**
 * Message Request DTO
 * Demonstrates: Data Transfer Object Pattern, Encapsulation
 * 
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MessageRequest {

    @NotBlank(message = "Session ID is required")
    private String sessionId;

    @NotBlank(message = "Message content cannot be empty")
    private String content;
}

