package com.rentflow.controller;

import com.rentflow.dto.request.LeaseRequest;
import com.rentflow.dto.response.ApiResponse;
import com.rentflow.dto.response.LeaseResponse;
import com.rentflow.service.LeaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leases")
@RequiredArgsConstructor
public class LeaseController {

    private final LeaseService leaseService;

    @PostMapping
    public ResponseEntity<ApiResponse<LeaseResponse>> createLease(
            @Valid @RequestBody LeaseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lease created successfully", leaseService.createLease(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<LeaseResponse>>> getAllLeases() {
        return ResponseEntity.ok(ApiResponse.success(leaseService.getAllLeases()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LeaseResponse>> getLeaseById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(leaseService.getLeaseById(id)));
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<ApiResponse<List<LeaseResponse>>> getLeasesByTenant(
            @PathVariable Long tenantId) {
        return ResponseEntity.ok(ApiResponse.success(leaseService.getLeasesByTenant(tenantId)));
    }

    @PatchMapping("/{id}/end")
    public ResponseEntity<ApiResponse<LeaseResponse>> endLease(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Lease ended successfully",
                leaseService.endLease(id)));
    }
}
