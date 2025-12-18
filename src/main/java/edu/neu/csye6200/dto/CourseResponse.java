package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Course Response DTO
 * 
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponse {
    private String id;
    private String courseName;
    private String courseCode;
    private String description;
    private String facultyId;
    private String semester;
    private String academicYear;
    private Integer maxStudents;
    private Integer currentEnrollment;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

