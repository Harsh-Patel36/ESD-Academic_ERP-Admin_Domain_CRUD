package com.iiitb.erp.controller;

import com.iiitb.erp.dto.DomainRequest;
import com.iiitb.erp.dto.DomainResponse;
import com.iiitb.erp.dto.StudentResponse;
import com.iiitb.erp.service.DomainService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/domains")
public class DomainController {

    private final DomainService domainService;

    public DomainController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping
    public ResponseEntity<List<DomainResponse>> getAllDomains() {
        return ResponseEntity.ok(domainService.getAllDomains());
    }

    @GetMapping("/{domainId}")
    public ResponseEntity<DomainResponse> getDomainById(@PathVariable Integer domainId) {
        return ResponseEntity.ok(domainService.getDomainById(domainId));
    }

    @GetMapping("/{domainId}/students")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<StudentResponse>> getStudentsByDomain(@PathVariable Integer domainId) {
        return ResponseEntity.ok(domainService.getStudentsByDomain(domainId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DomainResponse> createDomain(@Valid @RequestBody DomainRequest request) {
        DomainResponse created = domainService.createDomain(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{domainId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DomainResponse> updateDomain(
            @PathVariable Integer domainId,
            @Valid @RequestBody DomainRequest request) {
        return ResponseEntity.ok(domainService.updateDomain(domainId, request));
    }

    @DeleteMapping("/{domainId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteDomain(@PathVariable Integer domainId) {
        domainService.deleteDomain(domainId);
        return ResponseEntity.ok(Map.of("message", "Domain deleted successfully."));
    }
}
