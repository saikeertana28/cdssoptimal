package com.cdss.t2d.repository;

import com.cdss.t2d.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByEmail(String email);
    Optional<Doctor> findByDoctorId(String doctorId);
    Optional<Doctor> findByEmailOrDoctorId(String email, String doctorId);
}
