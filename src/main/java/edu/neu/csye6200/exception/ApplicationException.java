package edu.neu.csye6200.exception;

import org.springframework.http.HttpStatus;

/**
 * Base Application Exception
 * Demonstrates: Exception Hierarchy, Single Responsibility Principle
 * Custom exception class with HTTP status mapping
 * 
 */
public class ApplicationException extends RuntimeException {
    private final HttpStatus httpStatus;
    private final String errorCode;
    private final Object errorDetails;

    public ApplicationException(String message, HttpStatus httpStatus, String errorCode) {
        this(message, httpStatus, errorCode, null);
    }

    public ApplicationException(String message, HttpStatus httpStatus, String errorCode, Object errorDetails) {
        super(message);
        this.httpStatus = httpStatus;
        this.errorCode = errorCode;
        this.errorDetails = errorDetails;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public Object getErrorDetails() {
        return errorDetails;
    }
}
