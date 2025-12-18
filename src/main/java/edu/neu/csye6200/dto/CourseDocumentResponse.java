package edu.neu.csye6200.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Course Document Response DTO
 * 
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseDocumentResponse {
    private String id;
    private String courseId;
    private String fileName;
    private String originalFileName;
    private String fileType;
    private Long fileSize;
    private String description;
    private String uploadedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

