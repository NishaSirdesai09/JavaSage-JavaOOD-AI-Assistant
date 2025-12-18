package edu.neu.csye6200.exception.handler;

import edu.neu.csye6200.dto.ErrorResponse;
import edu.neu.csye6200.exception.ApplicationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

/**
 * Application Exception Response Factory
 * Demonstrates: Factory Pattern
 * Creates error responses for custom ApplicationException instances
 * 
 */
@Component
public class ApplicationExceptionResponseFactory implements ErrorResponseFactory {
    private static final Logger LOGGER = LoggerFactory.getLogger(ApplicationExceptionResponseFactory.class);

    @Override
    public boolean canHandle(Exception exception) {
        return exception instanceof ApplicationException;
    }

    @Override
    public ResponseEntity<ErrorResponse> createErrorResponse(Exception exception, String path) {
        ApplicationException appException = (ApplicationException) exception;
        
        LOGGER.warn("Application Exception: {} - Error Code: {}", 
            exception.getMessage(), appException.getErrorCode());

        ErrorResponse response = ErrorResponse.of(
            appException.getErrorCode(),
            appException.getMessage(),
            appException.getHttpStatus().value(),
            path,
            appException.getErrorDetails() != null ? 
                java.util.Map.of("details", appException.getErrorDetails()) : null
        );

        return ResponseEntity.status(appException.getHttpStatus()).body(response);
    }
}
