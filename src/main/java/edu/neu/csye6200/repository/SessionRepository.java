package edu.neu.csye6200.repository;

import edu.neu.csye6200.model.Session;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * SessionRepository Interface
 * Demonstrates: Repository Pattern, Interface Segregation
 * Data access layer for Session document
 * 
 */
@Repository
public interface SessionRepository extends MongoRepository<Session, String> {

    /**
     * Find all sessions for a specific user
     * @param userId the user ID
     * @return list of sessions
     */
    List<Session> findByUserId(String userId);

    /**
     * Find active sessions for a user
     * @param userId the user ID
     * @param isActive active status
     * @return list of active sessions
     */
    List<Session> findByUserIdAndIsActive(String userId, Boolean isActive);

    /**
     * Find the most recent active session for a user
     * @param userId the user ID
     * @param isActive active status
     * @return optional containing the session
     */
    Optional<Session> findFirstByUserIdAndIsActiveOrderByStartTimeDesc(String userId, Boolean isActive);
}

