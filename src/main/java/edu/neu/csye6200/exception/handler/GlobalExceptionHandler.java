package edu.neu.csye6200.exception.handler;

import edu.neu.csye6200.dto.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.NoHandlerFoundException;

import java.util.List;

/**
 * Global Exception Handler
 * Demonstrates: Factory Pattern, Centralized Error Handling
 * Centralized exception handling for all REST controllers
 * Uses factory pattern to create appropriate error responses
 * 
 */
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger LOGGER = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final List<ErrorResponseFactory> errorResponseFactories;

    @Autowired
    public GlobalExceptionHandler(List<ErrorResponseFactory> errorResponseFactories) {
        this.errorResponseFactories = errorResponseFactories;
    }

    /**
     * Main exception handler that routes to appropriate factory
     * Uses factory pattern to delegate error response creation
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleException(Exception exception, WebRequest request) {
        String path = request.getDescription(false).replace("uri=", "");

        // Try each factory to find one that can handle this exception
        for (ErrorResponseFactory factory : errorResponseFactories) {
            if (factory.canHandle(exception)) {
                LOGGER.debug("Using factory: {} for exception: {}",
                        factory.getClass().getSimpleName(), exception.getClass().getSimpleName());
                return factory.createErrorResponse(exception, path);
            }
        }

        // Default handler for unhandled exceptions
        return handleUnhandledException(exception, path);
    }

    /**
     * Specific handler for authentication exceptions
     */
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponse> handleAuthenticationException(
            AuthenticationException exception, WebRequest request) {
        String path = request.getDescription(false).replace("uri=", "");

        LOGGER.warn("Authentication Exception: {}", exception.getMessage());

        ErrorResponse response = ErrorResponse.of(
                "AUTHENTICATION_ERROR",
                exception.getMessage(),
                HttpStatus.UNAUTHORIZED.value(),
                path);

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }

    /**
     * Specific handler for 404 Not Found
     */
    @ExceptionHandler(NoHandlerFoundException.class)
    public ResponseEntity<ErrorResponse> handleNoHandlerFound(
            NoHandlerFoundException exception, WebRequest request) {
        String path = request.getDescription(false).replace("uri=", "");

        LOGGER.warn("No Handler Found: {} {}", exception.getHttpMethod(), path);

        ErrorResponse response = ErrorResponse.of(
                "NOT_FOUND",
                "Endpoint not found: " + exception.getRequestURL(),
                HttpStatus.NOT_FOUND.value(),
                path);

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    /**
     * Default handler for unhandled exceptions
     * Logs the error and returns a generic error response
     */
    private ResponseEntity<ErrorResponse> handleUnhandledException(Exception exception, String path) {
        LOGGER.error("Unhandled Exception: {}", exception.getMessage(), exception);

        ErrorResponse response = ErrorResponse.of(
                "INTERNAL_SERVER_ERROR",
                "An unexpected error occurred. Please contact support if the problem persists.",
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                path);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
