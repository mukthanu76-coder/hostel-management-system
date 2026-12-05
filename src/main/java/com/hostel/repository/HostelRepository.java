package com.hostel.repository;

import com.hostel.model.HostelStudent;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HostelRepository extends JpaRepository<HostelStudent, Integer> {
    List<HostelStudent> findByPendingFeesGreaterThan(BigDecimal amount);
    List<HostelStudent> findByRoomNumber(String roomNumber);
    List<HostelStudent> findByAdmissionDateBetween(LocalDate start, LocalDate end);
    boolean existsByStudentNameIgnoreCaseAndRoomNumber(String name, String room);
    long countByRoomNumber(String roomNumber);
}
