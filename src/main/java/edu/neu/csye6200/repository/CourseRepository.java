package edu.neu.csye6200.repository;

import edu.neu.csye6200.model.Course;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Course entity
 * 
 */
@Repository
public interface CourseRepository extends MongoRepository<Course, String> {
    
    List<Course> findByFacultyId(String facultyId);
    
    List<Course> findByFacultyIdAndIsActive(String facultyId, Boolean isActive);
    
    Optional<Course> findByCourseCodeAndFacultyId(String courseCode, String facultyId);
    
    boolean existsByCourseCodeAndFacultyId(String courseCode, String facultyId);
}

