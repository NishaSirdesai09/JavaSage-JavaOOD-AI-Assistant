package edu.neu.csye6200.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;

/**
 * CourseDocument Model
 * Represents a RAG context document uploaded for a course
 * 
 */
@Document(collection = "course_documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseDocument {

    @Id
    private String id;

    @Field("course_id")
    private String courseId;

    @Field("file_name")
    private String fileName;

    @Field("original_file_name")
    private String originalFileName;

    @Field("file_type")
    private String fileType; // e.g., "application/pdf", "text/plain"

    @Field("file_size")
    private Long fileSize; // in bytes

    @Field("file_path")
    private String filePath; // Storage path

    @Field("content_text")
    private String contentText; // Extracted text for RAG

    @Field("description")
    private String description; // Optional description

    @Field("uploaded_by")
    private String uploadedBy; // Faculty ID

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
    }

    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

