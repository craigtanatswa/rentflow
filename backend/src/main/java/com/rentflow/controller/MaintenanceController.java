package com.rentflow.controller;

import com.rentflow.dto.request.MaintenanceCreateRequest;
import com.rentflow.dto.response.ApiResponse;
import com.rentflow.dto.response.MaintenanceResponse;
import com.rentflow.enums.MaintenanceStatus;
import com.rentflow.service.MaintenanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    @PostMapping
    public ResponseEntity<ApiResponse<MaintenanceResponse>> createRequest(
            @Valid @RequestBody MaintenanceCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Maintenance request created",
                        maintenanceService.createRequest(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MaintenanceResponse>>> getAllRequests() {
        return ResponseEntity.ok(ApiResponse.success(maintenanceService.getAllRequests()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaintenanceResponse>> getRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(maintenanceService.getRequestById(id)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<MaintenanceResponse>> updateStatus(
            @PathVariable Long id,
            @RequestParam MaintenanceStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Status updated",
                maintenanceService.updateStatus(id, status)));
    }
}
