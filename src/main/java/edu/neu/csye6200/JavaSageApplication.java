package edu.neu.csye6200;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Java OOD AI Assistant - AI-Powered Learning Assistant for Java OOD
 * Main Spring Boot Application Class
 * 
 * @version 1.0
 */
@SpringBootApplication
public class JavaSageApplication {

    public static void main(String[] args) {
        System.out.println("============Java OOD AI Assistant Starting===================\n");
        SpringApplication.run(JavaSageApplication.class, args);
        System.out.println("\n============Java OOD AI Assistant Started Successfully===================");
    }
}

