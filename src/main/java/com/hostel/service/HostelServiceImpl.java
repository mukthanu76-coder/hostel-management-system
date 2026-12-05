package com.hostel.service;

import com.hostel.dto.HostelStudentDTO;
import com.hostel.exception.BadRequestException;
import com.hostel.exception.ConflictException;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.model.HostelStudent;
import com.hostel.repository.HostelRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HostelServiceImpl implements HostelService {

    private final HostelRepository repo;

    @Value("${hostel.room-capacity:4}")
    private int roomCapacity;

    public HostelServiceImpl(HostelRepository repo) { this.repo = repo; }

    private HostelStudentDTO toDTO(HostelStudent s) {
        HostelStudentDTO d = new HostelStudentDTO();
        d.setStudentId(s.getStudentId());
        d.setStudentName(s.getStudentName());
        d.setRoomNumber(s.getRoomNumber());
        d.setAdmissionDate(s.getAdmissionDate());
        d.setTotalFees(s.getTotalFees());
        d.setFeesPaid(s.getFeesPaid());
        d.setPendingFees(s.getPendingFees());
        return d;
    }

    /** Validates business rules and calculates PendingFees = TotalFees - FeesPaid. */
    private void apply(HostelStudentDTO d, HostelStudent s) {
        if (d.getTotalFees().signum() < 0 || d.getFeesPaid().signum() < 0)
            throw new BadRequestException("Fee values cannot be negative");
        if (d.getFeesPaid().compareTo(d.getTotalFees()) > 0)
            throw new BadRequestException("Fees paid cannot exceed total fees");
        s.setStudentName(d.getStudentName().trim());
        s.setRoomNumber(d.getRoomNumber().trim().toUpperCase());
        s.setAdmissionDate(d.getAdmissionDate());
        s.setTotalFees(d.getTotalFees().setScale(2, java.math.RoundingMode.HALF_UP));
        s.setFeesPaid(d.getFeesPaid().setScale(2, java.math.RoundingMode.HALF_UP));
        s.setPendingFees(s.getTotalFees().subtract(s.getFeesPaid()));
    }

    private void checkCapacity(String room) {
        if (repo.countByRoomNumber(room) >= roomCapacity)
            throw new BadRequestException("Room " + room + " is full (capacity " + roomCapacity + ")");
    }

    @Override
    @Transactional
    public HostelStudentDTO create(HostelStudentDTO dto) {
        HostelStudent s = new HostelStudent();
        apply(dto, s);
        if (repo.existsByStudentNameIgnoreCaseAndRoomNumber(s.getStudentName(), s.getRoomNumber()))
            throw new ConflictException(s.getStudentName() + " is already registered in room " + s.getRoomNumber());
        checkCapacity(s.getRoomNumber());
        return toDTO(repo.save(s));
    }

    @Override
    @Transactional(readOnly = true)
    public List<HostelStudentDTO> getAll() {
        return repo.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public HostelStudentDTO getById(Integer id) { return toDTO(find(id)); }

    @Override
    @Transactional
    public HostelStudentDTO update(Integer id, HostelStudentDTO dto) {
        HostelStudent s = find(id);
        String oldRoom = s.getRoomNumber();
        apply(dto, s);
        if (!s.getRoomNumber().equals(oldRoom)) checkCapacity(s.getRoomNumber());
        return toDTO(repo.save(s));
    }

    @Override
    @Transactional
    public void delete(Integer id) { repo.delete(find(id)); }

    @Override
    @Transactional(readOnly = true)
    public List<HostelStudentDTO> pendingFeesReport() {
        return repo.findByPendingFeesGreaterThan(BigDecimal.ZERO).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<HostelStudentDTO> roomReport(String roomNo) {
        if (roomNo == null || roomNo.isBlank()) throw new BadRequestException("Room number is required");
        return repo.findByRoomNumber(roomNo.trim().toUpperCase()).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<HostelStudentDTO> admissionsReport(LocalDate start, LocalDate end) {
        if (start.isAfter(end)) throw new BadRequestException("Start date must not be after end date");
        return repo.findByAdmissionDateBetween(start, end).stream().map(this::toDTO).toList();
    }

    private HostelStudent find(Integer id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student not found with id " + id));
    }
}
