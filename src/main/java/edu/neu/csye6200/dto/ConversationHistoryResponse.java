package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Conversation History Response DTO
 * 
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationHistoryResponse {

    private String sessionId;
    private List<MessageResponse> messages;
    private Integer totalMessages;
}

