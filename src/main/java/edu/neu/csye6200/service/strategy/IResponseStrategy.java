package edu.neu.csye6200.service.strategy;

/**
 * Response Strategy Interface
 * Demonstrates: Strategy Pattern, Interface Segregation Principle
 * Allows different response generation strategies to be used interchangeably
 * 
 */
public interface IResponseStrategy {

    /**
     * Generate a response based on user message and context
     * @param userMessage the user's message
     * @param context conversation context
     * @return generated response
     */
    String generateResponse(String userMessage, String context);

    /**
     * Get the name/type of this strategy
     * @return strategy name
     */
    String getStrategyName();

    /**
     * Check if this strategy can handle the given message
     * @param userMessage the user's message
     * @return true if this strategy can handle it
     */
    boolean canHandle(String userMessage);
}

