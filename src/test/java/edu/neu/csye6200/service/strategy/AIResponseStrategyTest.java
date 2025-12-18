package edu.neu.csye6200.service.strategy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for AIResponseStrategy
 * Demonstrates: Strategy Pattern Testing
 * 
 */
public class AIResponseStrategyTest {

    private AIResponseStrategy strategy;

    @BeforeEach
    void setUp() {
        RestTemplateBuilder restTemplateBuilder = new RestTemplateBuilder();
        strategy = new AIResponseStrategy(restTemplateBuilder);
        ReflectionTestUtils.setField(strategy, "apiKey", "test-key");
        ReflectionTestUtils.setField(strategy, "model", "gpt-4");
    }

    @Test
    void testGenerateResponse_SingletonPattern() {
        // Arrange
        String userMessage = "What is Singleton pattern?";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.contains("Singleton"));
        assertTrue(response.contains("instance"));
    }

    @Test
    void testGenerateResponse_SOLIDPrinciples() {
        // Arrange
        String userMessage = "Explain SOLID principles";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.contains("SOLID"));
        assertTrue(response.contains("Single Responsibility") || response.contains("S -"));
    }

    @Test
    void testGenerateResponse_FactoryPattern() {
        // Arrange
        String userMessage = "What is Factory pattern?";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.contains("Factory"));
    }

    @Test
    void testGenerateResponse_GenericQuestion() {
        // Arrange
        String userMessage = "What is polymorphism?";
        String context = "";

        // Act
        String response = strategy.generateResponse(userMessage, context);

        // Assert
        assertNotNull(response);
        assertTrue(response.length() > 0);
    }

    @Test
    void testGetStrategyName() {
        // Act
        String name = strategy.getStrategyName();

        // Assert
        assertEquals("AI_STRATEGY", name);
    }

    @Test
    void testCanHandle() {
        // Act & Assert
        assertTrue(strategy.canHandle("any message"));
        assertTrue(strategy.canHandle(""));
        assertTrue(strategy.canHandle(null));
    }
}

