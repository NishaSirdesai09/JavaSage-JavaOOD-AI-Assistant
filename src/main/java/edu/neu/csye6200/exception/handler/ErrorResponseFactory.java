package edu.neu.csye6200.exception.handler;

import edu.neu.csye6200.dto.ErrorResponse;
import org.springframework.http.ResponseEntity;

/**
 * Exception Response Factory Interface
 * Demonstrates: Factory Pattern
 * Defines contract for creating error responses
 * 
 */
public interface ErrorResponseFactory {

    /**
     * Determines if this factory can handle the given exception
     * 
     * @param exception the exception to check
     * @return true if this factory can handle it
     */
    boolean canHandle(Exception exception);

    /**
     * Creates an appropriate error response for the exception
     * 
     * @param exception the exception to handle
     * @param path      the request path
     * @return ResponseEntity with error response
     */
    ResponseEntity<ErrorResponse> createErrorResponse(Exception exception, String path);
}
