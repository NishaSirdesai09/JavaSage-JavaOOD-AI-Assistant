package edu.neu.csye6200.exception.handler;

import edu.neu.csye6200.dto.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.util.HashMap;
import java.util.Map;

/**
 * Validation Exception Response Factory
 * Demonstrates: Factory Pattern
 * Creates error responses for Spring's MethodArgumentNotValidException
 * 
 */
@Component
public class ValidationExceptionResponseFactory implements ErrorResponseFactory {
    private static final Logger LOGGER = LoggerFactory.getLogger(ValidationExceptionResponseFactory.class);

    @Override
    public boolean canHandle(Exception exception) {
        return exception instanceof MethodArgumentNotValidException;
    }

    @Override
    public ResponseEntity<ErrorResponse> createErrorResponse(Exception exception, String path) {
        MethodArgumentNotValidException ex = (MethodArgumentNotValidException) exception;
        
        Map<String, Object> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
            errors.put(error.getField(), error.getDefaultMessage())
        );

        LOGGER.warn("Validation Error: {}", errors);

        ErrorResponse response = ErrorResponse.of(
            "VALIDATION_ERROR",
            "Input validation failed",
            HttpStatus.BAD_REQUEST.value(),
            path,
            errors
        );

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
}
