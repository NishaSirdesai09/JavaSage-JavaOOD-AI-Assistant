package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotBlank;

/**
 * Session Request DTO
 * 
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SessionRequest {

    @NotBlank(message = "User ID is required")
    private String userId;
}

