package com.hostel.service;

import com.hostel.dto.HostelStudentDTO;
import java.time.LocalDate;
import java.util.List;

public interface HostelService {
    HostelStudentDTO create(HostelStudentDTO dto);
    List<HostelStudentDTO> getAll();
    HostelStudentDTO getById(Integer id);
    HostelStudentDTO update(Integer id, HostelStudentDTO dto);
    void delete(Integer id);
    List<HostelStudentDTO> pendingFeesReport();
    List<HostelStudentDTO> roomReport(String roomNo);
    List<HostelStudentDTO> admissionsReport(LocalDate start, LocalDate end);
}
