package com.cdss.t2d.repository;

import com.cdss.t2d.entity.MedicationChangeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicationChangeRecordRepository extends JpaRepository<MedicationChangeRecord, Long> {
    List<MedicationChangeRecord> findByPatientIdOrderByChangeDateDesc(Long patientId);
    List<MedicationChangeRecord> findByPatientIdOrderByChangeDateAsc(Long patientId);
}
