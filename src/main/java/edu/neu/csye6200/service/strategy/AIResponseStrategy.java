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
 * AI Response Strategy Implementation
 * Demonstrates: Strategy Pattern Implementation
 * Uses AI/NLP service to generate responses
 * 
 * This variant uses OpenAI's Chat Completions API to build the answer and falls
 * back to a rule-based reply when the API key is missing or the call fails.
 */
@Component
public class AIResponseStrategy implements IResponseStrategy {

    private static final Logger LOGGER = LoggerFactory.getLogger(AIResponseStrategy.class);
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

    @Value("${openai.api.key:default-key}")
    private String apiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String model;

    @Value("${openai.api.url:https://api.openai.com/v1/chat/completions}")
    private String apiUrl;

    public AIResponseStrategy(RestTemplateBuilder restTemplateBuilder) {
        this.restTemplate = restTemplateBuilder
                .setConnectTimeout(Duration.ofSeconds(10))
                .setReadTimeout(Duration.ofSeconds(120))  // 2 minutes for Blackwell vLLM
                .build();
    }

    @Override
    public String generateResponse(String userMessage, String context) {
        ChatCompletionRequest request = buildRequest(userMessage, context);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        
        // Only add Bearer auth if we have a real API key (not for local vLLM)
        if (StringUtils.hasText(apiKey) && 
            !apiKey.equals("default-key") && 
            !apiKey.equals("no-key-needed-for-local-vllm")) {
            headers.setBearerAuth(apiKey);
        }

        HttpEntity<ChatCompletionRequest> httpEntity = new HttpEntity<>(request, headers);

        try {
            LOGGER.debug("Sending request to AI API: {}", apiUrl);
            ResponseEntity<ChatCompletionResponse> response = restTemplate.postForEntity(apiUrl, httpEntity,
                    ChatCompletionResponse.class);

            if (response.getBody() != null && !response.getBody().getChoices().isEmpty()) {
                ChatMessage assistantMessage = response.getBody().getChoices().get(0).getMessage();
                if (assistantMessage != null && StringUtils.hasText(assistantMessage.getContent())) {
                    LOGGER.info("Successfully received response from AI API");
                    return assistantMessage.getContent().trim();
                }
            }

            LOGGER.warn("AI API returned no choices. Falling back to rule-based response.");
        } catch (RestClientException ex) {
            LOGGER.error("Failed to fetch response from AI API: {}", ex.getMessage(), ex);
        }

        return fallbackResponse(userMessage);
    }

    private ChatCompletionRequest buildRequest(String userMessage, String context) {
        List<ChatMessage> messages = new ArrayList<>();

        StringBuilder systemPrompt = new StringBuilder(DEFAULT_PROMPT);
        if (StringUtils.hasText(context)) {
            systemPrompt.append(" Conversation context: ").append(context);
        }

        messages.add(new ChatMessage("system", systemPrompt.toString()));
        messages.add(new ChatMessage("user", userMessage));

        ChatCompletionRequest request = new ChatCompletionRequest();
        request.setModel(model);
        request.setMessages(messages);
        request.setTemperature(0.7);  // Blackwell recommended temperature
        request.setMaxTokens(2048);   // Blackwell recommended max tokens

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
        return "AI_STRATEGY";
    }

    @Override
    public boolean canHandle(String userMessage) {
        // AI strategy can handle any message
        return true;
    }

    /**
     * Minimal representation of the OpenAI chat completion request.
     */
    @SuppressWarnings("unused")
    private static class ChatCompletionRequest {
        private String model;
        private List<ChatMessage> messages;
        private Double temperature;
        
        @JsonProperty("max_tokens")
        private Integer maxTokens;

        public String getModel() {
            return model;
        }

        public void setModel(String model) {
            this.model = model;
        }

        public List<ChatMessage> getMessages() {
            return messages;
        }

        public void setMessages(List<ChatMessage> messages) {
            this.messages = messages;
        }

        public Double getTemperature() {
            return temperature;
        }

        public void setTemperature(Double temperature) {
            this.temperature = temperature;
        }

        public Integer getMaxTokens() {
            return maxTokens;
        }

        public void setMaxTokens(Integer maxTokens) {
            this.maxTokens = maxTokens;
        }
    }

    /**
     * Minimal subset of the OpenAI chat completion response required to extract
     * the assistant message.
     */
    @SuppressWarnings("unused")
    private static class ChatCompletionResponse {
        private List<Choice> choices = List.of();

        public List<Choice> getChoices() {
            return Objects.requireNonNullElseGet(choices, ArrayList::new);
        }

        public void setChoices(List<Choice> choices) {
            this.choices = choices;
        }
    }

    @SuppressWarnings("unused")
    private static class Choice {
        private ChatMessage message;

        public ChatMessage getMessage() {
            return message;
        }

        public void setMessage(ChatMessage message) {
            this.message = message;
        }
    }

    @SuppressWarnings("unused")
    private static class ChatMessage {
        private String role;
        private String content;

        public ChatMessage() {
            // Default constructor for Jackson
        }

        public ChatMessage(String role, String content) {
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

