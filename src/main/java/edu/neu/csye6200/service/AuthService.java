package edu.neu.csye6200.service;

import edu.neu.csye6200.dto.AuthRequest;
import edu.neu.csye6200.dto.AuthResponse;
import edu.neu.csye6200.dto.RegisterRequest;
import edu.neu.csye6200.exception.ResourceNotFoundException;
import edu.neu.csye6200.exception.ValidationException;
import edu.neu.csye6200.exception.UnauthorizedException;
import edu.neu.csye6200.model.User;
import edu.neu.csye6200.repository.UserRepository;
import edu.neu.csye6200.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Authentication Service
 * Handles user registration and login with northeastern.edu email validation
 * 
 */
@Service
public class AuthService {

    private static final String ALLOWED_EMAIL_DOMAIN = "@northeastern.edu";

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    /**
     * Register a new user
     * Only allows northeastern.edu email addresses
     */
    public AuthResponse register(RegisterRequest request) {
        // Validate northeastern.edu email domain
        if (!request.getEmail().toLowerCase().endsWith(ALLOWED_EMAIL_DOMAIN)) {
            throw new ValidationException(
                    "Registration is only allowed for Northeastern University email addresses (@northeastern.edu)");
        }

        // Validate role
        if (request.getRole() == null || request.getRole().trim().isEmpty()) {
            throw new ValidationException("Role is required. Please select FACULTY or STUDENT");
        }
        
        String role = request.getRole().toUpperCase();
        if (!role.equals("FACULTY") && !role.equals("STUDENT")) {
            throw new ValidationException("Invalid role. Role must be either FACULTY or STUDENT");
        }

        // Check if username already exists
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ValidationException("Username already exists");
        }

        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("Email already registered");
        }

        // Create new user
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        user.onCreate();
        user = userRepository.save(user);

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getUsername(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .message("Registration successful")
                .build();
    }

    /**
     * Authenticate user and return JWT token
     */
    public AuthResponse login(AuthRequest request) {
        try {
            // Authenticate user
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));
        } catch (BadCredentialsException e) {
            throw new UnauthorizedException("Invalid username or password");
        }

        // Get user details
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getUsername()));

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getUsername(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .message("Login successful")
                .build();
    }

    /**
     * Get user by username
     */
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", username));
    }
}
