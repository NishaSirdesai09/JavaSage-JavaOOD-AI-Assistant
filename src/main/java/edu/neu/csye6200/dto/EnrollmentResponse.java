package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Enrollment Response DTO
 * 
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnrollmentResponse {
    private String id;
    private String courseId;
    private String studentId;
    private String studentUsername;
    private String studentEmail;
    private String courseName;
    private String courseCode;
    private LocalDateTime enrollmentDate;
    private String status;
}

