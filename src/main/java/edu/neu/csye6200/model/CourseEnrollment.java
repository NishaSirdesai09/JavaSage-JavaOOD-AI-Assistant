package edu.neu.csye6200.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import javax.validation.constraints.NotBlank;
import java.time.LocalDateTime;

/**
 * Course Enrollment Document Class for MongoDB
 * Represents a student's enrollment in a course
 * 
 */
@Document(collection = "course_enrollments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseEnrollment {

    @Id
    private String id;

    @Field("course_id")
    @NotBlank(message = "Course ID is required")
    private String courseId;

    @Field("student_id")
    @NotBlank(message = "Student ID is required")
    private String studentId;

    @Field("enrollment_date")
    private LocalDateTime enrollmentDate;

    @Field("status")
    private String status; // ENROLLED, DROPPED, COMPLETED

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (enrollmentDate == null) {
            enrollmentDate = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
        if (status == null || status.isEmpty()) {
            status = "ENROLLED";
        }
    }

    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Builder Pattern implementation
    public static CourseEnrollmentBuilder builder() {
        return new CourseEnrollmentBuilder();
    }

    public static class CourseEnrollmentBuilder {
        private String courseId;
        private String studentId;
        private LocalDateTime enrollmentDate;
        private String status = "ENROLLED";

        public CourseEnrollmentBuilder courseId(String courseId) {
            this.courseId = courseId;
            return this;
        }

        public CourseEnrollmentBuilder studentId(String studentId) {
            this.studentId = studentId;
            return this;
        }

        public CourseEnrollmentBuilder enrollmentDate(LocalDateTime enrollmentDate) {
            this.enrollmentDate = enrollmentDate;
            return this;
        }

        public CourseEnrollmentBuilder status(String status) {
            this.status = status;
            return this;
        }

        public CourseEnrollment build() {
            CourseEnrollment enrollment = new CourseEnrollment();
            enrollment.setCourseId(this.courseId);
            enrollment.setStudentId(this.studentId);
            enrollment.setEnrollmentDate(this.enrollmentDate);
            enrollment.setStatus(this.status != null ? this.status : "ENROLLED");
            return enrollment;
        }
    }
}

