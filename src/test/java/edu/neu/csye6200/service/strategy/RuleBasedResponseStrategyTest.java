package edu.neu.csye6200.service.strategy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for RuleBasedResponseStrategy
 * Demonstrates: Strategy Pattern Testing
 * 
 */
public class RuleBasedResponseStrategyTest {

    private RuleBasedResponseStrategy strategy;

    @BeforeEach
    void setUp() {
        strategy = new RuleBasedResponseStrategy();
    }

    @Test
    void testGenerateResponse_Hello() {
        // Arrange
        String userMessage = "hello";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.toLowerCase().contains("hello") || response.toLowerCase().contains("javasage"));
    }

    @Test
    void testGenerateResponse_Hi() {
        // Arrange
        String userMessage = "hi there";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.length() > 0);
    }

    @Test
    void testGenerateResponse_Help() {
        // Arrange
        String userMessage = "help me";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.toLowerCase().contains("help") || response.toLowerCase().contains("design"));
    }

    @Test
    void testGenerateResponse_Thanks() {
        // Arrange
        String userMessage = "thanks";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.toLowerCase().contains("welcome") || response.toLowerCase().contains("thank"));
    }

    @Test
    void testGenerateResponse_Bye() {
        // Arrange
        String userMessage = "bye";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.toLowerCase().contains("bye") || response.toLowerCase().contains("goodbye"));
    }

    @Test
    void testGetStrategyName() {
        // Act
        String name = strategy.getStrategyName();

        // Assert
        assertEquals("RULE_BASED_STRATEGY", name);
    }

    @Test
    void testCanHandle_ValidMessage() {
        // Act & Assert
        assertTrue(strategy.canHandle("hello"));
        assertTrue(strategy.canHandle("hi"));
        assertTrue(strategy.canHandle("help"));
    }

    @Test
    void testCanHandle_InvalidMessage() {
        // Act & Assert
        assertFalse(strategy.canHandle("What is inheritance?"));
        assertFalse(strategy.canHandle("Explain polymorphism"));
    }
}

