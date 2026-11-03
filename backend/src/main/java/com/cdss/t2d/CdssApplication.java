package com.cdss.t2d;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CdssApplication {
    public static void main(String[] args) {
        SpringApplication.run(CdssApplication.class, args);
        System.out.println("=======================================================================");
        System.out.println(" CDSS T2D (AACE 2026 Guidelines) Backend Server Started Successfully ");
        System.out.println(" API Base URL: http://localhost:8080/api                             ");
        System.out.println(" H2 Console (Dev): http://localhost:8080/h2-console                   ");
        System.out.println("=======================================================================");
    }
}
