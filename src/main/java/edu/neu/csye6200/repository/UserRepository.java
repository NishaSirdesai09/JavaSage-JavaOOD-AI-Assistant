package edu.neu.csye6200.repository;

import edu.neu.csye6200.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * UserRepository Interface
 * Demonstrates: Interface Segregation Principle, Repository Pattern
 * Data access layer for User document
 * 
 */
@Repository
public interface UserRepository extends MongoRepository<User, String> {

    /**
     * Find user by username
     * @param username the username
     * @return Optional containing user if found
     */
    Optional<User> findByUsername(String username);

    /**
     * Find user by email
     * @param email the email
     * @return Optional containing user if found
     */
    Optional<User> findByEmail(String email);

    /**
     * Check if username exists
     * @param username the username
     * @return true if exists
     */
    boolean existsByUsername(String username);

    /**
     * Check if email exists
     * @param email the email
     * @return true if exists
     */
    boolean existsByEmail(String email);
}

