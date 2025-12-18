package edu.neu.csye6200.repository;

import edu.neu.csye6200.model.Message;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * MessageRepository Interface
 * Demonstrates: Repository Pattern, Abstraction
 * Data access layer for Message document
 * 
 */
@Repository
public interface MessageRepository extends MongoRepository<Message, String> {

    /**
     * Find all messages in a session by session ID
     * @param sessionId the session ID
     * @return list of messages ordered by timestamp
     */
    List<Message> findBySessionIdOrderByTimestampAsc(String sessionId);

    /**
     * Count messages in a session
     * @param sessionId the session ID
     * @return count of messages
     */
    long countBySessionId(String sessionId);
}

