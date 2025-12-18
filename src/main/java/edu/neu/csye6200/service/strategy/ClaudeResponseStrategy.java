package edu.neu.csye6200.service.strategy;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Claude AI Response Strategy Implementation
 * Demonstrates: Strategy Pattern Implementation with Anthropic Claude API
 * Uses Claude AI to generate intelligent responses for OOD questions
 * 
 * This strategy integrates with Anthropic's Claude API and falls back to
 * rule-based responses when the API is unavailable.
 */
@Component
public class ClaudeResponseStrategy implements IResponseStrategy {

    private static final Logger LOGGER = LoggerFactory.getLogger(ClaudeResponseStrategy.class);
    private static final String DEFAULT_PROMPT = "You are Java OOD AI Assistant, an AI teaching assistant for Java Object-Oriented Design. "
            + "Help students understand OOD concepts, design patterns, and SOLID principles. "
            + "Keep answers focused, cite best practices, and connect theory to Java examples.\n\n"
            + "IMPORTANT CODE GUIDELINES:\n"
            + "- Keep code examples CONCISE (15-30 lines max)\n"
            + "- Focus on ONE concept per example\n"
            + "- Use minimal but complete examples\n"
            + "- Prefer single-class examples when possible\n"
            + "- Omit unnecessary imports, comments, or boilerplate\n"
            + "- For complex topics, show concept in smallest runnable form\n"
            + "- Students can run code instantly, so keep it short and focused";

    private final RestTemplate restTemplate;

    @Value("${claude.api.key:default-key}")
    private String apiKey;

    @Value("${claude.model:claude-3-5-sonnet-20241022}")
    private String model;

    @Value("${claude.api.url:https://api.anthropic.com/v1/messages}")
    private String apiUrl;

    @Value("${claude.api.version:2023-06-01}")
    private String apiVersion;

    public ClaudeResponseStrategy(RestTemplateBuilder restTemplateBuilder) {
        this.restTemplate = restTemplateBuilder
                .setConnectTimeout(Duration.ofSeconds(10))
                .setReadTimeout(Duration.ofSeconds(60))
                .build();
    }

    @Override
    public String generateResponse(String userMessage, String context) {
        if (!StringUtils.hasText(apiKey) || "default-key".equals(apiKey)) {
            LOGGER.warn("Claude API key is not configured. Falling back to rule-based response.");
            return fallbackResponse(userMessage);
        }

        ClaudeRequest request = buildRequest(userMessage, context);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-api-key", apiKey);
        headers.set("anthropic-version", apiVersion);

        HttpEntity<ClaudeRequest> httpEntity = new HttpEntity<>(request, headers);

        try {
            LOGGER.debug("Sending request to Claude API: {}", apiUrl);
            ResponseEntity<ClaudeResponse> response = restTemplate.postForEntity(apiUrl, httpEntity,
                    ClaudeResponse.class);

            if (response.getBody() != null && !response.getBody().getContent().isEmpty()) {
                ContentBlock firstContent = response.getBody().getContent().get(0);
                if (firstContent != null && StringUtils.hasText(firstContent.getText())) {
                    LOGGER.info("Successfully received response from Claude API");
                    return firstContent.getText().trim();
                }
            }

            LOGGER.warn("Claude API returned no content. Falling back to rule-based response.");
        } catch (RestClientException ex) {
            LOGGER.error("Failed to fetch response from Claude API", ex);
        }

        return fallbackResponse(userMessage);
    }

    private ClaudeRequest buildRequest(String userMessage, String context) {
        StringBuilder systemPrompt = new StringBuilder(DEFAULT_PROMPT);
        if (StringUtils.hasText(context)) {
            systemPrompt.append("\n\nConversation context: ").append(context);
        }

        ClaudeMessage userMsg = new ClaudeMessage("user", userMessage);
        
        ClaudeRequest request = new ClaudeRequest();
        request.setModel(model);
        request.setSystem(systemPrompt.toString());
        request.setMessages(List.of(userMsg));
        request.setMaxTokens(2048);
        request.setTemperature(0.3);

        return request;
    }

    private String fallbackResponse(String userMessage) {
        if (!StringUtils.hasText(userMessage)) {
            return "Could you please clarify your question about Java or object-oriented design?";
        }

        String normalized = userMessage.toLowerCase();

        if (normalized.contains("singleton")) {
            return "The Singleton pattern ensures a class has only one instance and provides a global point of access to it. "
                    + "Typical Java implementation uses a private constructor, a private static instance field, and a public static getInstance() method.";
        } else if (normalized.contains("solid")) {
            return "SOLID is an acronym for five core OOD principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion. "
                    + "Following them keeps classes focused, extensible, and easy to test.";
        } else if (normalized.contains("factory")) {
            return "Factory patterns encapsulate object creation. Instead of calling constructors directly, clients ask a factory to create the right subtype, which keeps construction logic in one place and reduces coupling.";
        }

        return "I understand you're asking about '" + userMessage
                + "'. Could you share more detail so I can explain the relevant OOD concepts, patterns, or best practices?";
    }

    @Override
    public String getStrategyName() {
        return "CLAUDE_STRATEGY";
    }

    @Override
    public boolean canHandle(String userMessage) {
        // Claude strategy can handle any message
        return true;
    }

    /**
     * Claude API request structure
     */
    @SuppressWarnings("unused")
    private static class ClaudeRequest {
        private String model;
        private String system;
        private List<ClaudeMessage> messages;
        
        @JsonProperty("max_tokens")
        private Integer maxTokens;
        
        private Double temperature;

        public String getModel() {
            return model;
        }

        public void setModel(String model) {
            this.model = model;
        }

        public String getSystem() {
            return system;
        }

        public void setSystem(String system) {
            this.system = system;
        }

        public List<ClaudeMessage> getMessages() {
            return messages;
        }

        public void setMessages(List<ClaudeMessage> messages) {
            this.messages = messages;
        }

        public Integer getMaxTokens() {
            return maxTokens;
        }

        public void setMaxTokens(Integer maxTokens) {
            this.maxTokens = maxTokens;
        }

        public Double getTemperature() {
            return temperature;
        }

        public void setTemperature(Double temperature) {
            this.temperature = temperature;
        }
    }

    /**
     * Claude API response structure
     */
    @SuppressWarnings("unused")
    private static class ClaudeResponse {
        private String id;
        private String type;
        private String role;
        private List<ContentBlock> content = List.of();
        private String model;
        
        @JsonProperty("stop_reason")
        private String stopReason;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public List<ContentBlock> getContent() {
            return Objects.requireNonNullElseGet(content, ArrayList::new);
        }

        public void setContent(List<ContentBlock> content) {
            this.content = content;
        }

        public String getModel() {
            return model;
        }

        public void setModel(String model) {
            this.model = model;
        }

        public String getStopReason() {
            return stopReason;
        }

        public void setStopReason(String stopReason) {
            this.stopReason = stopReason;
        }
    }

    @SuppressWarnings("unused")
    private static class ContentBlock {
        private String type;
        private String text;

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getText() {
            return text;
        }

        public void setText(String text) {
            this.text = text;
        }
    }

    @SuppressWarnings("unused")
    private static class ClaudeMessage {
        private String role;
        private String content;

        public ClaudeMessage() {
            // Default constructor for Jackson
        }

        public ClaudeMessage(String role, String content) {
            this.role = role;
            this.content = content;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}

