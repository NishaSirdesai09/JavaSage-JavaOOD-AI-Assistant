package edu.neu.csye6200.service;

import edu.neu.csye6200.exception.ResourceNotFoundException;
import edu.neu.csye6200.exception.ValidationException;
import edu.neu.csye6200.model.Course;
import edu.neu.csye6200.model.CourseDocument;
import edu.neu.csye6200.repository.CourseDocumentRepository;
import edu.neu.csye6200.repository.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

/**
 * Document Service
 * Handles file uploads and document management for courses
 * 
 */
@Service
public class DocumentService {

    @Autowired
    private CourseDocumentRepository documentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final List<String> ALLOWED_TYPES = List.of(
        "application/pdf",
        "text/plain",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/markdown"
    );

    /**
     * Upload a document for a course
     */
    @Transactional
    public CourseDocument uploadDocument(String courseId, String facultyId, MultipartFile file, String description) {
        // Validate course exists and faculty owns it
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only upload documents for your own courses");
        }

        // Validate file
        validateFile(file);

        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir, "courses", courseId);
            Files.createDirectories(uploadPath);

            // Generate unique filename
            String originalFileName = file.getOriginalFilename();
            String fileExtension = getFileExtension(originalFileName);
            String fileName = UUID.randomUUID().toString() + fileExtension;
            Path filePath = uploadPath.resolve(fileName);

            // Save file
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Extract text content (simplified - in production, use proper libraries)
            String contentText = extractText(file, filePath);

            // Create document record
            CourseDocument document = new CourseDocument();
            document.setCourseId(courseId);
            document.setFileName(fileName);
            document.setOriginalFileName(originalFileName);
            document.setFileType(file.getContentType());
            document.setFileSize(file.getSize());
            document.setFilePath(filePath.toString());
            document.setContentText(contentText);
            document.setDescription(description);
            document.setUploadedBy(facultyId);
            document.onCreate();

            return documentRepository.save(document);
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file: " + e.getMessage(), e);
        }
    }

    /**
     * Get all documents for a course
     */
    public List<CourseDocument> getCourseDocuments(String courseId, String facultyId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only view documents for your own courses");
        }

        return documentRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
    }

    /**
     * Get all documents for a course (for students - no faculty check)
     */
    public List<CourseDocument> getCourseDocumentsForStudent(String courseId) {
        courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        return documentRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
    }

    /**
     * Delete a document
     */
    @Transactional
    public void deleteDocument(String documentId, String courseId, String facultyId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getFacultyId().equals(facultyId)) {
            throw new ValidationException("You can only delete documents from your own courses");
        }

        CourseDocument document = documentRepository.findByIdAndCourseId(documentId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", documentId));

        try {
            // Delete file from filesystem
            Path filePath = Paths.get(document.getFilePath());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but continue with database deletion
            System.err.println("Failed to delete file: " + e.getMessage());
        }

        documentRepository.delete(document);
    }

    /**
     * Get document content text for RAG context
     */
    public String getDocumentContext(String courseId) {
        List<CourseDocument> documents = documentRepository.findByCourseId(courseId);
        
        if (documents.isEmpty()) {
            return "";
        }

        StringBuilder context = new StringBuilder("Course Documents Context:\n\n");
        for (CourseDocument doc : documents) {
            context.append("Document: ").append(doc.getOriginalFileName()).append("\n");
            if (doc.getDescription() != null && !doc.getDescription().isEmpty()) {
                context.append("Description: ").append(doc.getDescription()).append("\n");
            }
            context.append("Content:\n").append(doc.getContentText()).append("\n\n");
        }
        
        return context.toString();
    }

    /**
     * Validate uploaded file
     */
    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new ValidationException("File cannot be empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ValidationException("File size exceeds maximum allowed size (10MB)");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new ValidationException("File type not allowed. Allowed types: PDF, TXT, DOC, DOCX, MD");
        }
    }

    /**
     * Get file extension
     */
    private String getFileExtension(String fileName) {
        if (fileName == null || !fileName.contains(".")) {
            return "";
        }
        return fileName.substring(fileName.lastIndexOf("."));
    }

    /**
     * Extract text from file
     */
    private String extractText(MultipartFile file, Path filePath) {
        String contentType = file.getContentType();
        
        try {
            if ("text/plain".equals(contentType) || "text/markdown".equals(contentType)) {
                return new String(Files.readAllBytes(filePath));
            } else if ("application/pdf".equals(contentType)) {
                // Extract text from PDF using Apache PDFBox
                try (PDDocument document = PDDocument.load(filePath.toFile())) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    stripper.setStartPage(1);
                    stripper.setEndPage(document.getNumberOfPages());
                    String text = stripper.getText(document);
                    return text != null && !text.trim().isEmpty() 
                        ? text 
                        : "[PDF file is empty or contains only images]";
                } catch (Exception e) {
                    return "[Error extracting PDF text: " + e.getMessage() + "]";
                }
            } else {
                // For Word documents, return placeholder (can add Apache POI later)
                return "[Document Content - " + file.getOriginalFilename() + " - Word document text extraction not yet implemented. Please convert to PDF or TXT format.]";
            }
        } catch (IOException e) {
            return "[Error extracting text: " + e.getMessage() + "]";
        }
    }
}

