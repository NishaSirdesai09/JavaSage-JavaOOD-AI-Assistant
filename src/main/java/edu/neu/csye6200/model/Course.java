package edu.neu.csye6200.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.DBRef;

import javax.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Course Document Class for MongoDB
 * Represents a course created by a faculty member
 * 
 */
@Document(collection = "courses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Course {

    @Id
    private String id;

    @NotBlank(message = "Course name is required")
    private String courseName;

    @NotBlank(message = "Course code is required")
    private String courseCode;

    private String description;

    @Field("faculty_id")
    @NotBlank(message = "Faculty ID is required")
    private String facultyId;

    @Field("semester")
    private String semester; // e.g., "Fall 2024", "Spring 2025"

    @Field("academic_year")
    private String academicYear;

    @Field("max_students")
    private Integer maxStudents;

    @Field("current_enrollment")
    private Integer currentEnrollment = 0;

    @Field("is_active")
    private Boolean isActive = true;

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
        if (currentEnrollment == null) {
            currentEnrollment = 0;
        }
        if (isActive == null) {
            isActive = true;
        }
    }

    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Builder Pattern implementation
    public static CourseBuilder builder() {
        return new CourseBuilder();
    }

    public static class CourseBuilder {
        private String courseName;
        private String courseCode;
        private String description;
        private String facultyId;
        private String semester;
        private String academicYear;
        private Integer maxStudents;
        private Integer currentEnrollment = 0;
        private Boolean isActive = true;

        public CourseBuilder courseName(String courseName) {
            this.courseName = courseName;
            return this;
        }

        public CourseBuilder courseCode(String courseCode) {
            this.courseCode = courseCode;
            return this;
        }

        public CourseBuilder description(String description) {
            this.description = description;
            return this;
        }

        public CourseBuilder facultyId(String facultyId) {
            this.facultyId = facultyId;
            return this;
        }

        public CourseBuilder semester(String semester) {
            this.semester = semester;
            return this;
        }

        public CourseBuilder academicYear(String academicYear) {
            this.academicYear = academicYear;
            return this;
        }

        public CourseBuilder maxStudents(Integer maxStudents) {
            this.maxStudents = maxStudents;
            return this;
        }

        public CourseBuilder currentEnrollment(Integer currentEnrollment) {
            this.currentEnrollment = currentEnrollment;
            return this;
        }

        public CourseBuilder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public Course build() {
            Course course = new Course();
            course.setCourseName(this.courseName);
            course.setCourseCode(this.courseCode);
            course.setDescription(this.description);
            course.setFacultyId(this.facultyId);
            course.setSemester(this.semester);
            course.setAcademicYear(this.academicYear);
            course.setMaxStudents(this.maxStudents);
            course.setCurrentEnrollment(this.currentEnrollment != null ? this.currentEnrollment : 0);
            course.setIsActive(this.isActive != null ? this.isActive : true);
            return course;
        }
    }
}

