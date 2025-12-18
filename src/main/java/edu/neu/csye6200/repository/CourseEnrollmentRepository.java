package edu.neu.csye6200.repository;

import edu.neu.csye6200.model.CourseEnrollment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for CourseEnrollment entity
 * 
 */
@Repository
public interface CourseEnrollmentRepository extends MongoRepository<CourseEnrollment, String> {
    
    List<CourseEnrollment> findByCourseId(String courseId);
    
    List<CourseEnrollment> findByStudentId(String studentId);
    
    List<CourseEnrollment> findByStudentIdAndStatus(String studentId, String status);
    
    Optional<CourseEnrollment> findByCourseIdAndStudentId(String courseId, String studentId);
    
    boolean existsByCourseIdAndStudentId(String courseId, String studentId);
    
    List<CourseEnrollment> findByCourseIdAndStatus(String courseId, String status);
    
    long countByCourseIdAndStatus(String courseId, String status);
}

