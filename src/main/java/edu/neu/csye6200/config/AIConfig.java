package edu.neu.csye6200.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.PropertySource;

/**
 * AI Configuration
 * Configuration for AI/NLP service integration
 * 
 */
@Configuration
@PropertySource("classpath:application.properties")
public class AIConfig {

    @Value("${openai.api.key:default-key}")
    private String apiKey;

    @Value("${openai.api.url:https://api.openai.com/v1/chat/completions}")
    private String apiUrl;

    @Value("${openai.model:gpt-4}")
    private String model;

    @Value("${openai.max.tokens:1000}")
    private int maxTokens;

    @Value("${openai.temperature:0.7}")
    private double temperature;

    public String getApiKey() {
        return apiKey;
    }

    public String getApiUrl() {
        return apiUrl;
    }

    public String getModel() {
        return model;
    }

    public int getMaxTokens() {
        return maxTokens;
    }

    public double getTemperature() {
        return temperature;
    }

    /**
     * Check if AI API is configured
     * @return true if API key is set and not default
     */
    public boolean isConfigured() {
        return apiKey != null && !apiKey.equals("default-key") && !apiKey.equals("your-api-key-here");
    }
}

