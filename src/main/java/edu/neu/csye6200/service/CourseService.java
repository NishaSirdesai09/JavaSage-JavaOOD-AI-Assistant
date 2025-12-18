package edu.neu.csye6200.service;

import edu.neu.csye6200.dto.CourseRequest;
import edu.neu.csye6200.dto.CourseResponse;
import edu.neu.csye6200.dto.EnrollmentRequest;
import edu.neu.csye6200.dto.EnrollmentResponse;
import edu.neu.csye6200.exception.ResourceNotFoundException;
import edu.neu.csye6200.exception.ValidationException;
import edu.neu.csye6200.model.Course;
import edu.neu.csye6200.model.CourseEnrollment;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.CourseEnrollmentRepository;
import edu.neu.csye6200.repository.CourseRepository;
import edu.neu.csye6200.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Course Service
 * Handles course creation, management, and student enrollment
 * 
 */
@Service
public class CourseService {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private CourseEnrollmentRepository enrollmentRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Create a new course
     */
    public CourseResponse createCourse(CourseRequest request, String facultyId) {
        // Validate faculty exists and is a faculty member
        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", facultyId));
        
        if (!"FACULTY".equals(faculty.getRole())) {
            throw new ValidationException("Only faculty members can create courses");
        }

        // Check if course code already exists for this faculty
        if (courseRepository.existsByCourseCodeAndFacultyId(request.getCourseCode(), facultyId)) {
            throw new ValidationException("Course code already exists for this faculty");
        }

        Course course = Course.builder()
                .courseName(request.getCourseName())
                .courseCode(request.getCourseCode())
                .description(request.getDescription())
                .facultyId(facultyId)
                .semester(request.getSemester())
                .academicYear(request.getAcademicYear())
                .maxStudents(request.getMaxStudents())
                .currentEnrollment(0)
                .isActive(true)
                .build();

        course.onCreate();
        course = courseRepository.save(course);

        return mapToCourseResponse(course);
    }

    /**
     * Get all courses for a faculty member
     */
    public List<CourseResponse> getCoursesByFaculty(String facultyId) {
        List<Course> courses = courseRepository.findByFacultyId(facultyId);
        return courses.stream()
                .map(this::mapToCourseResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get active courses for a faculty member
     */
    public List<CourseResponse> getActiveCoursesByFaculty(String facultyId) {
        List<Course> courses = courseRepository.findByFacultyIdAndIsActive(facultyId, true);
        return courses.stream()
                .map(this::mapToCourseResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get course by ID
     */
    public CourseResponse getCourseById(String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));
        return mapToCourseResponse(course);
    }

    /**
     * Update course
     */
    public CourseResponse updateCourse(String courseId, CourseRequest request, String facultyId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        // Verify faculty owns this course
        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only update your own courses");
        }

        // Check if course code is being changed and if it conflicts
        if (!course.getCourseCode().equals(request.getCourseCode())) {
            if (courseRepository.existsByCourseCodeAndFacultyId(request.getCourseCode(), facultyId)) {
                throw new ValidationException("Course code already exists for this faculty");
            }
        }

        course.setCourseName(request.getCourseName());
        course.setCourseCode(request.getCourseCode());
        course.setDescription(request.getDescription());
        course.setSemester(request.getSemester());
        course.setAcademicYear(request.getAcademicYear());
        course.setMaxStudents(request.getMaxStudents());
        course.onUpdate();
        course = courseRepository.save(course);

        return mapToCourseResponse(course);
    }

    /**
     * Delete/Deactivate course
     */
    @Transactional
    public void deleteCourse(String courseId, String facultyId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        // Verify faculty owns this course
        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only delete your own courses");
        }

        // Soft delete - set isActive to false
        course.setIsActive(false);
        course.onUpdate();
        courseRepository.save(course);
    }

    /**
     * Enroll a student in a course
     */
    @Transactional
    public EnrollmentResponse enrollStudent(EnrollmentRequest request, String facultyId) {
        // Verify course exists and faculty owns it
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", request.getCourseId()));

        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only enroll students in your own courses");
        }

        // Verify student exists and is a student
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", request.getStudentId()));

        if (!"STUDENT".equals(student.getRole())) {
            throw new ValidationException("Only students can be enrolled in courses");
        }

        // Check if already enrolled
        if (enrollmentRepository.existsByCourseIdAndStudentId(request.getCourseId(), request.getStudentId())) {
            throw new ValidationException("Student is already enrolled in this course");
        }

        // Check if course is full
        if (course.getMaxStudents() != null && course.getCurrentEnrollment() >= course.getMaxStudents()) {
            throw new ValidationException("Course is full. Maximum enrollment reached");
        }

        // Check if course is active
        if (!course.getIsActive()) {
            throw new ValidationException("Cannot enroll students in an inactive course");
        }

        // Create enrollment
        CourseEnrollment enrollment = CourseEnrollment.builder()
                .courseId(request.getCourseId())
                .studentId(request.getStudentId())
                .status("ENROLLED")
                .build();

        enrollment.onCreate();
        enrollment = enrollmentRepository.save(enrollment);

        // Update course enrollment count
        course.setCurrentEnrollment(course.getCurrentEnrollment() + 1);
        course.onUpdate();
        courseRepository.save(course);

        return EnrollmentResponse.builder()
                .id(enrollment.getId())
                .courseId(enrollment.getCourseId())
                .studentId(enrollment.getStudentId())
                .studentUsername(student.getUsername())
                .studentEmail(student.getEmail())
                .courseName(course.getCourseName())
                .courseCode(course.getCourseCode())
                .enrollmentDate(enrollment.getEnrollmentDate())
                .status(enrollment.getStatus())
                .build();
    }

    /**
     * Get all enrollments for a course
     */
    public List<EnrollmentResponse> getCourseEnrollments(String courseId, String facultyId) {
        // Verify course exists and faculty owns it
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only view enrollments for your own courses");
        }

        List<CourseEnrollment> enrollments = enrollmentRepository.findByCourseIdAndStatus(courseId, "ENROLLED");
        return enrollments.stream()
                .map(enrollment -> {
                    User student = userRepository.findById(enrollment.getStudentId())
                            .orElse(null);
                    return EnrollmentResponse.builder()
                            .id(enrollment.getId())
                            .courseId(enrollment.getCourseId())
                            .studentId(enrollment.getStudentId())
                            .studentUsername(student != null ? student.getUsername() : "Unknown")
                            .studentEmail(student != null ? student.getEmail() : "")
                            .courseName(course.getCourseName())
                            .courseCode(course.getCourseCode())
                            .enrollmentDate(enrollment.getEnrollmentDate())
                            .status(enrollment.getStatus())
                            .build();
                })
                .collect(Collectors.toList());
    }

    /**
     * Remove student from course
     */
    @Transactional
    public void removeStudent(String courseId, String studentId, String facultyId) {
        // Verify course exists and faculty owns it
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only remove students from your own courses");
        }

        CourseEnrollment enrollment = enrollmentRepository.findByCourseIdAndStudentId(courseId, studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment", "Course: " + courseId + ", Student: " + studentId));

        // Update enrollment status
        enrollment.setStatus("DROPPED");
        enrollment.onUpdate();
        enrollmentRepository.save(enrollment);

        // Update course enrollment count
        if (course.getCurrentEnrollment() > 0) {
            course.setCurrentEnrollment(course.getCurrentEnrollment() - 1);
            course.onUpdate();
            courseRepository.save(course);
        }
    }

    /**
     * Get all students (for faculty to search and add to courses)
     */
    public List<User> getAllStudents() {
        return userRepository.findAll().stream()
                .filter(user -> "STUDENT".equals(user.getRole()))
                .collect(Collectors.toList());
    }

    /**
     * Map Course entity to CourseResponse DTO
     */
    private CourseResponse mapToCourseResponse(Course course) {
        return CourseResponse.builder()
                .id(course.getId())
                .courseName(course.getCourseName())
                .courseCode(course.getCourseCode())
                .description(course.getDescription())
                .facultyId(course.getFacultyId())
                .semester(course.getSemester())
                .academicYear(course.getAcademicYear())
                .maxStudents(course.getMaxStudents())
                .currentEnrollment(course.getCurrentEnrollment())
                .isActive(course.getIsActive())
                .createdAt(course.getCreatedAt())
                .updatedAt(course.getUpdatedAt())
                .build();
    }
}

