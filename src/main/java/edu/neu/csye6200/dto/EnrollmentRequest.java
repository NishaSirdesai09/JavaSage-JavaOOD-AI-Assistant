package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotBlank;

/**
 * Enrollment Request DTO for adding students to courses
 * 
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EnrollmentRequest {

    @NotBlank(message = "Course ID is required")
    private String courseId;

    @NotBlank(message = "Student ID is required")
    private String studentId;
}

