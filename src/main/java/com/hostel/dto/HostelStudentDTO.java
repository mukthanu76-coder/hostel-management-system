package com.hostel.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class HostelStudentDTO {
    private Integer studentId;

    @NotBlank(message = "Student name is required")
    @Size(min = 2, max = 100, message = "Student name must be 2-100 characters")
    private String studentName;

    @NotBlank(message = "Room number is required")
    @Pattern(regexp = "^[A-Za-z]{1,2}-\\d{2,3}$", message = "Room number must look like A-101 or B-12")
    private String roomNumber;

    @NotNull(message = "Admission date is required")
    @PastOrPresent(message = "Admission date cannot be in the future")
    private LocalDate admissionDate;

    @NotNull(message = "Total fees are required")
    @DecimalMin(value = "0.00", message = "Total fees cannot be negative")
    @Digits(integer = 8, fraction = 2, message = "Total fees allow up to 8 digits and 2 decimals")
    private BigDecimal totalFees;

    @NotNull(message = "Fees paid are required")
    @DecimalMin(value = "0.00", message = "Fees paid cannot be negative")
    @Digits(integer = 8, fraction = 2, message = "Fees paid allow up to 8 digits and 2 decimals")
    private BigDecimal feesPaid;

    /** Read-only: always calculated by the service. */
    private BigDecimal pendingFees;

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer v) { this.studentId = v; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String v) { this.studentName = v; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String v) { this.roomNumber = v; }
    public LocalDate getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(LocalDate v) { this.admissionDate = v; }
    public BigDecimal getTotalFees() { return totalFees; }
    public void setTotalFees(BigDecimal v) { this.totalFees = v; }
    public BigDecimal getFeesPaid() { return feesPaid; }
    public void setFeesPaid(BigDecimal v) { this.feesPaid = v; }
    public BigDecimal getPendingFees() { return pendingFees; }
    public void setPendingFees(BigDecimal v) { this.pendingFees = v; }
}
