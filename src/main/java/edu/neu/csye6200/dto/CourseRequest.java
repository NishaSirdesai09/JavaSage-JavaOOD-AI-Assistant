package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

/**
 * Course Request DTO for creating/updating courses
 * 
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseRequest {

    @NotBlank(message = "Course name is required")
    private String courseName;

    @NotBlank(message = "Course code is required")
    private String courseCode;

    private String description;

    private String semester;

    private String academicYear;

    @NotNull(message = "Max students is required")
    private Integer maxStudents;
}

