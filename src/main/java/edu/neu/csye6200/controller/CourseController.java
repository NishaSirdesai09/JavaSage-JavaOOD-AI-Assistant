package edu.neu.csye6200.controller;

import edu.neu.csye6200.dto.CourseRequest;
import edu.neu.csye6200.dto.CourseResponse;
import edu.neu.csye6200.dto.CourseDocumentResponse;
import edu.neu.csye6200.dto.EnrollmentRequest;
import edu.neu.csye6200.dto.EnrollmentResponse;
import edu.neu.csye6200.model.CourseDocument;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.UserRepository;
import edu.neu.csye6200.service.CourseService;
import edu.neu.csye6200.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.validation.Valid;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Course Controller
 * Handles course management and student enrollment endpoints
 * 
 */
@RestController
@RequestMapping("/courses")
public class CourseController {

    @Autowired
    private CourseService courseService;

    @Autowired
    private DocumentService documentService;

    @Autowired
    private UserRepository userRepository;

    /**
     * Get current faculty ID from authentication
     */
    private String getCurrentFacultyId(Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    /**
     * Create a new course
     */
    @PostMapping
    public ResponseEntity<CourseResponse> createCourse(
            @Valid @RequestBody CourseRequest request,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        CourseResponse course = courseService.createCourse(request, facultyId);
        return ResponseEntity.status(HttpStatus.CREATED).body(course);
    }

    /**
     * Get all courses for current faculty
     */
    @GetMapping
    public ResponseEntity<List<CourseResponse>> getMyCourses(Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        List<CourseResponse> courses = courseService.getCoursesByFaculty(facultyId);
        return ResponseEntity.ok(courses);
    }

    /**
     * Get active courses for current faculty
     */
    @GetMapping("/active")
    public ResponseEntity<List<CourseResponse>> getMyActiveCourses(Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        List<CourseResponse> courses = courseService.getActiveCoursesByFaculty(facultyId);
        return ResponseEntity.ok(courses);
    }

    /**
     * Get course by ID
     */
    @GetMapping("/{courseId}")
    public ResponseEntity<CourseResponse> getCourse(
            @PathVariable String courseId,
            Authentication authentication) {
        CourseResponse course = courseService.getCourseById(courseId);
        return ResponseEntity.ok(course);
    }

    /**
     * Update course
     */
    @PutMapping("/{courseId}")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable String courseId,
            @Valid @RequestBody CourseRequest request,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        CourseResponse course = courseService.updateCourse(courseId, request, facultyId);
        return ResponseEntity.ok(course);
    }

    /**
     * Delete course
     */
    @DeleteMapping("/{courseId}")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable String courseId,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        courseService.deleteCourse(courseId, facultyId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Enroll a student in a course
     */
    @PostMapping("/enroll")
    public ResponseEntity<EnrollmentResponse> enrollStudent(
            @Valid @RequestBody EnrollmentRequest request,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        EnrollmentResponse enrollment = courseService.enrollStudent(request, facultyId);
        return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
    }

    /**
     * Get all enrollments for a course
     */
    @GetMapping("/{courseId}/enrollments")
    public ResponseEntity<List<EnrollmentResponse>> getCourseEnrollments(
            @PathVariable String courseId,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        List<EnrollmentResponse> enrollments = courseService.getCourseEnrollments(courseId, facultyId);
        return ResponseEntity.ok(enrollments);
    }

    /**
     * Remove student from course
     */
    @DeleteMapping("/{courseId}/enrollments/{studentId}")
    public ResponseEntity<Void> removeStudent(
            @PathVariable String courseId,
            @PathVariable String studentId,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        courseService.removeStudent(courseId, studentId, facultyId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Get all students (for faculty to search and add to courses)
     */
    @GetMapping("/students")
    public ResponseEntity<List<User>> getAllStudents(Authentication authentication) {
        List<User> students = courseService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    /**
     * Upload a document for a course
     */
    @PostMapping("/{courseId}/documents")
    public ResponseEntity<CourseDocumentResponse> uploadDocument(
            @PathVariable String courseId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "description", required = false) String description,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        CourseDocument document = documentService.uploadDocument(courseId, facultyId, file, description);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDocumentResponse(document));
    }

    /**
     * Get all documents for a course
     */
    @GetMapping("/{courseId}/documents")
    public ResponseEntity<List<CourseDocumentResponse>> getCourseDocuments(
            @PathVariable String courseId,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        List<CourseDocument> documents = documentService.getCourseDocuments(courseId, facultyId);
        List<CourseDocumentResponse> responses = documents.stream()
                .map(this::toDocumentResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    /**
     * Delete a document
     */
    @DeleteMapping("/{courseId}/documents/{documentId}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable String courseId,
            @PathVariable String documentId,
            Authentication authentication) {
        String facultyId = getCurrentFacultyId(authentication);
        documentService.deleteDocument(documentId, courseId, facultyId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Convert CourseDocument to CourseDocumentResponse
     */
    private CourseDocumentResponse toDocumentResponse(CourseDocument document) {
        return CourseDocumentResponse.builder()
                .id(document.getId())
                .courseId(document.getCourseId())
                .fileName(document.getFileName())
                .originalFileName(document.getOriginalFileName())
                .fileType(document.getFileType())
                .fileSize(document.getFileSize())
                .description(document.getDescription())
                .uploadedBy(document.getUploadedBy())
                .createdAt(document.getCreatedAt())
                .updatedAt(document.getUpdatedAt())
                .build();
    }
}

