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
import com.rentflow.repository.PropertyRepository;
import com.rentflow.repository.TenantRepository;
import com.rentflow.repository.UnitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaseService {

    private final LeaseRepository leaseRepository;
    private final TenantRepository tenantRepository;
    private final UnitRepository unitRepository;
    private final PropertyRepository propertyRepository;

    @Transactional
    public LeaseResponse createLease(LeaseRequest request) {
        Tenant tenant = tenantRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", request.getTenantId()));

        List<Unit> resolvedUnits = resolveUnitsForLease(request);
        for (Unit unit : resolvedUnits) {
            if (unit.getStatus() == UnitStatus.OCCUPIED) {
                throw new BadRequestException("Unit " + unit.getUnitNumber() + " is already occupied");
            }
        }

        Lease lease = Lease.builder()
                .tenant(tenant)
                .units(new LinkedHashSet<>(resolvedUnits))
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .monthlyRent(request.getMonthlyRent())
                .rentDueDay(request.getRentDueDay())
                .status(LeaseStatus.ACTIVE)
                .build();

        for (Unit unit : resolvedUnits) {
            unit.setStatus(UnitStatus.OCCUPIED);
            unitRepository.save(unit);
        }

        return toResponse(leaseRepository.save(lease));
    }

    private List<Unit> resolveUnitsForLease(LeaseRequest request) {
        if (request.getEntirePropertyId() != null) {
            if (!propertyRepository.existsById(request.getEntirePropertyId())) {
                throw new ResourceNotFoundException("Property", request.getEntirePropertyId());
            }
            List<Unit> all = unitRepository.findByPropertyId(request.getEntirePropertyId());
            if (all.isEmpty()) {
                throw new BadRequestException("Property has no units to lease");
            }
            List<Unit> occupied = all.stream()
                    .filter(u -> u.getStatus() == UnitStatus.OCCUPIED)
                    .toList();
            if (!occupied.isEmpty()) {
                String labels = occupied.stream()
                        .map(Unit::getUnitNumber)
                        .sorted(String.CASE_INSENSITIVE_ORDER)
                        .collect(Collectors.joining(", "));
                throw new BadRequestException(
                        "All units must be vacant for a whole-property lease. Occupied: " + labels);
            }
            return all.stream()
                    .sorted(Comparator.comparing(Unit::getUnitNumber, String.CASE_INSENSITIVE_ORDER))
                    .toList();
        }

        List<Long> rawIds;
        if (request.getUnitIds() != null && !request.getUnitIds().isEmpty()) {
            rawIds = request.getUnitIds().stream().filter(Objects::nonNull).distinct().toList();
        } else if (request.getUnitId() != null) {
            rawIds = List.of(request.getUnitId());
        } else {
            throw new BadRequestException("Provide unitId, unitIds, or entirePropertyId");
        }

        if (rawIds.isEmpty()) {
            throw new BadRequestException("At least one unit is required");
        }

        List<Unit> units = unitRepository.findAllById(rawIds);
        if (units.size() != rawIds.size()) {
            throw new BadRequestException("One or more units were not found");
        }

        long propertyId = units.get(0).getProperty().getId();
        for (Unit u : units) {
            if (!u.getProperty().getId().equals(propertyId)) {
                throw new BadRequestException("All units in a lease must belong to the same property");
            }
        }

        return units.stream()
                .sorted(Comparator.comparing(Unit::getUnitNumber, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LeaseResponse> getAllLeases() {
        return leaseRepository.findAllFetchingDetails().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public LeaseResponse getLeaseById(Long id) {
        Lease lease = leaseRepository.findByIdFetchingDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease", id));
        return toResponse(lease);
    }

    @Transactional(readOnly = true)
    public List<LeaseResponse> getLeasesByTenant(Long tenantId) {
        return leaseRepository.findByTenantIdFetchingDetails(tenantId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public LeaseResponse endLease(Long id) {
        Lease lease = leaseRepository.findByIdFetchingDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease", id));

        if (lease.getStatus() == LeaseStatus.ENDED) {
            throw new BadRequestException("Lease is already ended");
        }

        lease.setStatus(LeaseStatus.ENDED);

        for (Unit unit : new ArrayList<>(lease.getUnits())) {
            unit.setStatus(UnitStatus.VACANT);
            unitRepository.save(unit);
        }

        return toResponse(leaseRepository.save(lease));
    }

    private LeaseResponse toResponse(Lease lease) {
        List<Unit> sorted = lease.getUnits().stream()
                .sorted(Comparator.comparing(Unit::getUnitNumber, String.CASE_INSENSITIVE_ORDER))
                .toList();

        if (sorted.isEmpty()) {
            throw new IllegalStateException("Lease " + lease.getId() + " has no units");
        }

        Unit first = sorted.get(0);
        List<Long> unitIds = sorted.stream().map(Unit::getId).toList();
        List<String> unitNumbers = sorted.stream().map(Unit::getUnitNumber).toList();
        String unitNumberLabel = String.join(", ", unitNumbers);

        return LeaseResponse.builder()
                .id(lease.getId())
                .tenantId(lease.getTenant().getId())
                .tenantName(lease.getTenant().getFullName())
                .tenantPhone(lease.getTenant().getPhone())
                .unitId(first.getId())
                .unitNumber(unitNumberLabel)
                .unitIds(unitIds)
                .unitNumbers(unitNumbers)
                .propertyName(first.getProperty().getName())
                .startDate(lease.getStartDate())
                .endDate(lease.getEndDate())
                .monthlyRent(lease.getMonthlyRent())
                .rentDueDay(lease.getRentDueDay())
                .status(lease.getStatus())
                .createdAt(lease.getCreatedAt())
                .build();
    }
}
