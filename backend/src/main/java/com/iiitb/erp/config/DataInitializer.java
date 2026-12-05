package com.iiitb.erp.config;

import com.iiitb.erp.entity.Department;
import com.iiitb.erp.entity.Domain;
import com.iiitb.erp.entity.Employee;
import com.iiitb.erp.entity.Student;
import com.iiitb.erp.repository.DepartmentRepository;
import com.iiitb.erp.repository.DomainRepository;
import com.iiitb.erp.repository.EmployeeRepository;
import com.iiitb.erp.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Idempotent seed fallback: if the database tables are empty on startup,
 * populates the same seed dataset as database/insert_erp_domain.sql.
 */
@Component
@Profile("!test")
public class DataInitializer implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final DomainRepository domainRepository;
    private final StudentRepository studentRepository;

    public DataInitializer(
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository,
            DomainRepository domainRepository,
            StudentRepository studentRepository) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.domainRepository = domainRepository;
        this.studentRepository = studentRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (departmentRepository.count() > 0 || domainRepository.count() > 0) {
            return;
        }

        Department adminDept = departmentRepository.save(new Department("Admin", 20));
        Department facultyDept = departmentRepository.save(new Department("Faculty", 60));
        Department accountsDept = departmentRepository.save(new Department("Accounts", 15));

        employeeRepository.saveAll(List.of(
                new Employee("Harsh", "Admin", "admin.erp@iiitb.ac.in",
                        "Academic ERP Administrator", "/images/employees/admin1.png", adminDept),
                new Employee("Meera", "Nair", "meera.nair@iiitb.ac.in",
                        "Registrar Officer", "/images/employees/admin2.png", adminDept),
                new Employee("Badrinath", "Ramaswamy", "badrinath@iiitb.ac.in",
                        "Professor of CSE", "/images/employees/faculty1.png", facultyDept),
                new Employee("Rohan", "Kulkarni", "rohan.accounts@iiitb.ac.in",
                        "Accounts Officer", "/images/employees/accounts1.png", accountsDept)
        ));

        Domain mtechCse = domainRepository.save(new Domain(
                "MTech CSE", "2026", 60, "B.Tech / B.E. in CS/IT with valid GATE score"));
        Domain imtechCse = domainRepository.save(new Domain(
                "iMTech CSE", "2026", 120, "10+2 PCM with JEE Main qualification"));
        Domain imtechEce = domainRepository.save(new Domain(
                "iMTech ECE", "2026", 60, "10+2 PCM with JEE Main qualification"));
        Domain mtechAiDs = domainRepository.save(new Domain(
                "MTech AI & DS", "2026", 45, "B.Tech / B.E. / M.Sc. in CS, Math, or Statistics"));
        domainRepository.save(new Domain(
                "MTech ECE", "2026", 30, "B.Tech / B.E. in ECE / EEE with valid GATE score"));

        studentRepository.saveAll(List.of(
                new Student("MT2026034", "Harsh", "Vardhan", "harsh.vardhan@iiitb.ac.in",
                        "/images/students/mt2026034.png", new BigDecimal("3.85"), 36, 2028, mtechCse),
                new Student("MT2026013", "Ananya", "Sharma", "ananya.sharma@iiitb.ac.in",
                        "/images/students/mt2026013.png", new BigDecimal("3.92"), 36, 2028, mtechCse),
                new Student("MT2026090", "Karthik", "Rao", "karthik.rao@iiitb.ac.in",
                        "/images/students/mt2026090.png", new BigDecimal("3.68"), 32, 2028, mtechCse),
                new Student("MT2026123", "Sneha", "Patel", "sneha.patel@iiitb.ac.in",
                        "/images/students/mt2026123.png", new BigDecimal("3.74"), 36, 2028, mtechCse),
                new Student("IMT2026001", "Aarav", "Mehta", "aarav.mehta@iiitb.ac.in",
                        "/images/students/imt2026001.png", new BigDecimal("3.60"), 48, 2031, imtechCse),
                new Student("IMT2026002", "Diya", "Krishnan", "diya.krishnan@iiitb.ac.in",
                        "/images/students/imt2026002.png", new BigDecimal("3.88"), 48, 2031, imtechCse),
                new Student("IMT2026003", "Vikram", "Desai", "vikram.desai@iiitb.ac.in",
                        "/images/students/imt2026003.png", new BigDecimal("3.55"), 44, 2031, imtechCse),
                new Student("IMT2026101", "Priya", "Menon", "priya.menon@iiitb.ac.in",
                        "/images/students/imt2026101.png", new BigDecimal("3.79"), 44, 2031, imtechEce),
                new Student("IMT2026102", "Siddharth", "Joshi", "siddharth.joshi@iiitb.ac.in",
                        "/images/students/imt2026102.png", new BigDecimal("3.62"), 40, 2031, imtechEce),
                new Student("AI2026007", "Neha", "Iyer", "neha.iyer@iiitb.ac.in",
                        "/images/students/ai2026007.png", new BigDecimal("3.95"), 36, 2028, mtechAiDs)
        ));
    }
}
