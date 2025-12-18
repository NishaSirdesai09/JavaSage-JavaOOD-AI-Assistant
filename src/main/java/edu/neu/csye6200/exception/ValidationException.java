package edu.neu.csye6200.exception;

import org.springframework.http.HttpStatus;

/**
 * Validation Exception
 * Thrown when input validation fails
 * 
 */
public class ValidationException extends ApplicationException {

    public ValidationException(String message) {
        super(message, HttpStatus.BAD_REQUEST, "VALIDATION_ERROR");
    }

    public ValidationException(String message, Object errorDetails) {
        super(message, HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", errorDetails);
    }
}
