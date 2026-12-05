package com.hostel;

import com.hostel.model.HostelStudent;
import com.hostel.repository.HostelRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class HostelApplication {
    public static void main(String[] args) { SpringApplication.run(HostelApplication.class, args); }

    /** Inserts demo rows only when the table is empty. */
    @Bean
    CommandLineRunner seed(HostelRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.saveAll(List.of(
                    mk("Aarav Shetty", "A-101", LocalDate.of(2026, 6, 10), "60000", "60000"),
                    mk("Rohan Naik", "A-101", LocalDate.of(2026, 6, 12), "60000", "35000"),
                    mk("Karthik Bhat", "B-204", LocalDate.of(2026, 7, 2), "55000", "20000"),
                    mk("Pranav Rao", "B-204", LocalDate.of(2026, 7, 5), "55000", "55000"),
                    mk("Manoj Kulal", "B-204", LocalDate.of(2026, 7, 9), "55000", "10000"),
                    mk("Deepak Poojary", "C-12", LocalDate.of(2026, 8, 20), "48000", "48000")));
            }
        };
    }

    private static HostelStudent mk(String n, String r, LocalDate d, String total, String paid) {
        HostelStudent s = new HostelStudent();
        s.setStudentName(n); s.setRoomNumber(r); s.setAdmissionDate(d);
        s.setTotalFees(new BigDecimal(total)); s.setFeesPaid(new BigDecimal(paid));
        s.setPendingFees(new BigDecimal(total).subtract(new BigDecimal(paid)));
        return s;
    }
}
