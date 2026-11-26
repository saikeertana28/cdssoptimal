package com.cdss.t2d.repository;

import com.cdss.t2d.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByMrn(String mrn);
    List<Patient> findByDoctorId(String doctorId);
    Optional<Patient> findByIdAndDoctorId(Long id, String doctorId);
}
