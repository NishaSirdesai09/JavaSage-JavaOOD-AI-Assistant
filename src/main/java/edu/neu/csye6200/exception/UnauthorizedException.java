package edu.neu.csye6200.exception;

import org.springframework.http.HttpStatus;

/**
 * Unauthorized Exception
 * Thrown when authentication fails or credentials are invalid
 * 
 */
public class UnauthorizedException extends ApplicationException {

    public UnauthorizedException(String message) {
        super(message, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
    }
}
