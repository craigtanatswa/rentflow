package com.rentflow.service;

import com.rentflow.dto.request.MaintenanceCreateRequest;
import com.rentflow.dto.response.MaintenanceResponse;
import com.rentflow.entity.MaintenanceRequest;
import com.rentflow.entity.Property;
import com.rentflow.entity.Tenant;
import com.rentflow.entity.Unit;
import com.rentflow.enums.MaintenanceStatus;
import com.rentflow.exception.ResourceNotFoundException;
import com.rentflow.repository.MaintenanceRequestRepository;
import com.rentflow.repository.PropertyRepository;
import com.rentflow.repository.TenantRepository;
import com.rentflow.repository.UnitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaintenanceService {

    private final MaintenanceRequestRepository maintenanceRequestRepository;
    private final PropertyRepository propertyRepository;
    private final UnitRepository unitRepository;
    private final TenantRepository tenantRepository;

    @Transactional
    public MaintenanceResponse createRequest(MaintenanceCreateRequest request) {
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", request.getPropertyId()));

        Unit unit = null;
        if (request.getUnitId() != null) {
            unit = unitRepository.findById(request.getUnitId())
                    .orElseThrow(() -> new ResourceNotFoundException("Unit", request.getUnitId()));
        }

        Tenant tenant = null;
        if (request.getTenantId() != null) {
            tenant = tenantRepository.findById(request.getTenantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Tenant", request.getTenantId()));
        }

        MaintenanceRequest maintenanceRequest = MaintenanceRequest.builder()
                .property(property)
                .unit(unit)
                .tenant(tenant)
                .issueDescription(request.getIssueDescription())
                .status(MaintenanceStatus.OPEN)
                .build();

        return toResponse(maintenanceRequestRepository.save(maintenanceRequest));
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getAllRequests() {
        return maintenanceRequestRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MaintenanceResponse getRequestById(Long id) {
        MaintenanceRequest request = maintenanceRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance request", id));
        return toResponse(request);
    }

    @Transactional
    public MaintenanceResponse updateStatus(Long id, MaintenanceStatus status) {
        MaintenanceRequest request = maintenanceRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance request", id));

        request.setStatus(status);
        return toResponse(maintenanceRequestRepository.save(request));
    }

    private MaintenanceResponse toResponse(MaintenanceRequest request) {
        return MaintenanceResponse.builder()
                .id(request.getId())
                .propertyId(request.getProperty().getId())
                .propertyName(request.getProperty().getName())
                .unitId(request.getUnit() != null ? request.getUnit().getId() : null)
                .unitNumber(request.getUnit() != null ? request.getUnit().getUnitNumber() : null)
                .tenantId(request.getTenant() != null ? request.getTenant().getId() : null)
                .tenantName(request.getTenant() != null ? request.getTenant().getFullName() : null)
                .issueDescription(request.getIssueDescription())
                .status(request.getStatus())
                .createdAt(request.getCreatedAt())
                .updatedAt(request.getUpdatedAt())
                .build();
    }
}
