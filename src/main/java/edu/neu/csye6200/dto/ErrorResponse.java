package edu.neu.csye6200.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Error Response DTO
 * Demonstrates: Data Transfer Object Pattern, Consistent API Response Format
 * Standardized error response structure for all API errors
 * 
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {
    private String errorCode;
    private String message;
    private Integer statusCode;
    private LocalDateTime timestamp;
    private String path;
    private Map<String, Object> details;
    private String traceId;

    public static ErrorResponse of(String errorCode, String message, Integer statusCode, String path) {
        return ErrorResponse.builder()
                .errorCode(errorCode)
                .message(message)
                .statusCode(statusCode)
                .timestamp(LocalDateTime.now())
                .path(path)
                .build();
    }

    public static ErrorResponse of(String errorCode, String message, Integer statusCode, String path,
            Map<String, Object> details) {
        return ErrorResponse.builder()
                .errorCode(errorCode)
                .message(message)
                .statusCode(statusCode)
                .timestamp(LocalDateTime.now())
                .path(path)
                .details(details)
                .build();
    }
}
