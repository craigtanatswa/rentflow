package com.rentflow.service;

import com.rentflow.dto.request.LeaseRequest;
import com.rentflow.dto.response.LeaseResponse;
import com.rentflow.entity.Lease;
import com.rentflow.entity.Tenant;
import com.rentflow.entity.Unit;
import com.rentflow.enums.LeaseStatus;
import com.rentflow.enums.UnitStatus;
import com.rentflow.exception.BadRequestException;
import com.rentflow.exception.ResourceNotFoundException;
import com.rentflow.repository.LeaseRepository;
import com.rentflow.repository.TenantRepository;
import com.rentflow.repository.UnitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaseService {

    private final LeaseRepository leaseRepository;
    private final TenantRepository tenantRepository;
    private final UnitRepository unitRepository;

    @Transactional
    public LeaseResponse createLease(LeaseRequest request) {
        Tenant tenant = tenantRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", request.getTenantId()));

        Unit unit = unitRepository.findById(request.getUnitId())
                .orElseThrow(() -> new ResourceNotFoundException("Unit", request.getUnitId()));

        if (unit.getStatus() == UnitStatus.OCCUPIED) {
            throw new BadRequestException("Unit " + unit.getUnitNumber() + " is already occupied");
        }

        Lease lease = Lease.builder()
                .tenant(tenant)
                .unit(unit)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .monthlyRent(request.getMonthlyRent())
                .rentDueDay(request.getRentDueDay())
                .status(LeaseStatus.ACTIVE)
                .build();

        unit.setStatus(UnitStatus.OCCUPIED);
        unitRepository.save(unit);

        return toResponse(leaseRepository.save(lease));
    }

    @Transactional(readOnly = true)
    public List<LeaseResponse> getAllLeases() {
        return leaseRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public LeaseResponse getLeaseById(Long id) {
        Lease lease = leaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease", id));
        return toResponse(lease);
    }

    @Transactional(readOnly = true)
    public List<LeaseResponse> getLeasesByTenant(Long tenantId) {
        return leaseRepository.findByTenantId(tenantId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public LeaseResponse endLease(Long id) {
        Lease lease = leaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease", id));

        if (lease.getStatus() == LeaseStatus.ENDED) {
            throw new BadRequestException("Lease is already ended");
        }

        lease.setStatus(LeaseStatus.ENDED);

        Unit unit = lease.getUnit();
        unit.setStatus(UnitStatus.VACANT);
        unitRepository.save(unit);

        return toResponse(leaseRepository.save(lease));
    }

    private LeaseResponse toResponse(Lease lease) {
        return LeaseResponse.builder()
                .id(lease.getId())
                .tenantId(lease.getTenant().getId())
                .tenantName(lease.getTenant().getFullName())
                .tenantPhone(lease.getTenant().getPhone())
                .unitId(lease.getUnit().getId())
                .unitNumber(lease.getUnit().getUnitNumber())
                .propertyName(lease.getUnit().getProperty().getName())
                .startDate(lease.getStartDate())
                .endDate(lease.getEndDate())
                .monthlyRent(lease.getMonthlyRent())
                .rentDueDay(lease.getRentDueDay())
                .status(lease.getStatus())
                .createdAt(lease.getCreatedAt())
                .build();
    }
}
