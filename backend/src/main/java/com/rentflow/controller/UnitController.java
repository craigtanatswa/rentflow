package com.rentflow.controller;

import com.rentflow.dto.request.UnitRequest;
import com.rentflow.dto.response.ApiResponse;
import com.rentflow.dto.response.UnitResponse;
import com.rentflow.service.UnitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/units")
@RequiredArgsConstructor
public class UnitController {

    private final UnitService unitService;

    @PostMapping
    public ResponseEntity<ApiResponse<UnitResponse>> createUnit(
            @Valid @RequestBody UnitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Unit created successfully", unitService.createUnit(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UnitResponse>>> getAllUnits() {
        return ResponseEntity.ok(ApiResponse.success(unitService.getAllUnits()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UnitResponse>> getUnitById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(unitService.getUnitById(id)));
    }

    @GetMapping("/property/{propertyId}")
    public ResponseEntity<ApiResponse<List<UnitResponse>>> getUnitsByProperty(
            @PathVariable Long propertyId) {
        return ResponseEntity.ok(ApiResponse.success(unitService.getUnitsByProperty(propertyId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UnitResponse>> updateUnit(
            @PathVariable Long id,
            @Valid @RequestBody UnitRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Unit updated successfully",
                unitService.updateUnit(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUnit(@PathVariable Long id) {
        unitService.deleteUnit(id);
        return ResponseEntity.ok(ApiResponse.success("Unit deleted successfully", null));
    }
}
