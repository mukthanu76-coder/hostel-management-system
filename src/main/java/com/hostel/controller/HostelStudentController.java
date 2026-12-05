package com.hostel.controller;

import com.hostel.dto.HostelStudentDTO;
import com.hostel.service.HostelService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/v1/hostel-students", "/api/hostel-students"})
public class HostelStudentController {

    private final HostelService service;

    public HostelStudentController(HostelService service) { this.service = service; }

    @PostMapping
    public ResponseEntity<HostelStudentDTO> add(@Valid @RequestBody HostelStudentDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<HostelStudentDTO>> display() { return ResponseEntity.ok(service.getAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<HostelStudentDTO> getById(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HostelStudentDTO> update(@PathVariable("id") Integer id, @Valid @RequestBody HostelStudentDTO dto) {
        return ResponseEntity.ok(service.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") Integer id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/pending-fees")
    public ResponseEntity<List<HostelStudentDTO>> pending() { return ResponseEntity.ok(service.pendingFeesReport()); }

    @GetMapping("/reports/room")
    public ResponseEntity<List<HostelStudentDTO>> room(@RequestParam("roomNo") String roomNo) {
        return ResponseEntity.ok(service.roomReport(roomNo));
    }

    @GetMapping("/reports/admissions")
    public ResponseEntity<List<HostelStudentDTO>> admissions(
            @RequestParam("start") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam("end") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(service.admissionsReport(start, end));
    }
}
