package edu.neu.csye6200.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

/**
 * Code Execution Controller
 * Proxies code execution requests to JDoodle API to avoid CORS issues
 * 
 */
@RestController
@RequestMapping("/execute")
public class CodeExecutionController {

    @Value("${jdoodle.client.id:}")
    private String clientId;

    @Value("${jdoodle.client.secret:}")
    private String clientSecret;

    private final RestTemplate restTemplate;

    public CodeExecutionController() {
        this.restTemplate = new RestTemplate();
    }

    @PostMapping("/java")
    public ResponseEntity<?> executeJavaCode(@RequestBody CodeExecutionRequest request) {
        try {
            // Validate credentials
            if (clientId == null || clientId.isEmpty() || clientSecret == null || clientSecret.isEmpty()) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "JDoodle API credentials not configured");
                errorResponse.put("output", "");
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(errorResponse);
            }

            // Prepare JDoodle API request
            Map<String, Object> jdoodleRequest = new HashMap<>();
            jdoodleRequest.put("clientId", clientId);
            jdoodleRequest.put("clientSecret", clientSecret);
            jdoodleRequest.put("script", request.getCode());
            jdoodleRequest.put("language", "java");
            jdoodleRequest.put("versionIndex", "4"); // Java 17

            // Call JDoodle API
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(jdoodleRequest, headers);

            ResponseEntity<Map> response = restTemplate.exchange(
                "https://api.jdoodle.com/v1/execute",
                HttpMethod.POST,
                entity,
                Map.class
            );

            Map<String, Object> result = response.getBody();
            
            // Ensure the response has the expected fields
            if (result == null) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Empty response from JDoodle API");
                errorResponse.put("output", "");
                return ResponseEntity.ok(errorResponse);
            }

            // Add default values if missing
            if (!result.containsKey("output")) {
                result.put("output", "");
            }
            if (!result.containsKey("statusCode")) {
                result.put("statusCode", 200);
            }

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Execution failed: " + e.getMessage());
            errorResponse.put("output", "");
            errorResponse.put("statusCode", "500");
            return ResponseEntity.ok(errorResponse);
        }
    }

    /**
     * Request DTO for code execution
     */
    public static class CodeExecutionRequest {
        private String code;

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }
    }
}

