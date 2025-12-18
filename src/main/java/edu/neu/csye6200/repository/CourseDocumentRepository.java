package edu.neu.csye6200.repository;

import edu.neu.csye6200.model.CourseDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for CourseDocument entity
 * 
 */
@Repository
public interface CourseDocumentRepository extends MongoRepository<CourseDocument, String> {
    
    List<CourseDocument> findByCourseId(String courseId);
    
    List<CourseDocument> findByCourseIdOrderByCreatedAtDesc(String courseId);
    
    Optional<CourseDocument> findByIdAndCourseId(String id, String courseId);
    
    void deleteByCourseId(String courseId);
    
    long countByCourseId(String courseId);
}

