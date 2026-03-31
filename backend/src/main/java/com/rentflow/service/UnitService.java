package com.rentflow.service;

import com.rentflow.dto.request.UnitRequest;
import com.rentflow.dto.response.UnitResponse;
import com.rentflow.entity.Property;
import com.rentflow.entity.Unit;
import com.rentflow.enums.UnitStatus;
import com.rentflow.exception.ResourceNotFoundException;
import com.rentflow.repository.PropertyRepository;
import com.rentflow.repository.UnitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UnitService {

    private final UnitRepository unitRepository;
    private final PropertyRepository propertyRepository;

    @Transactional
    public UnitResponse createUnit(UnitRequest request) {
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", request.getPropertyId()));

        Unit unit = Unit.builder()
                .property(property)
                .unitNumber(request.getUnitNumber())
                .rentAmount(request.getRentAmount())
                .status(UnitStatus.VACANT)
                .build();

        return toResponse(unitRepository.save(unit));
    }

    @Transactional(readOnly = true)
    public List<UnitResponse> getAllUnits() {
        return unitRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UnitResponse> getUnitsByProperty(Long propertyId) {
        return unitRepository.findByPropertyId(propertyId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UnitResponse getUnitById(Long id) {
        Unit unit = unitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Unit", id));
        return toResponse(unit);
    }

    @Transactional
    public UnitResponse updateUnit(Long id, UnitRequest request) {
        Unit unit = unitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Unit", id));

        unit.setUnitNumber(request.getUnitNumber());
        unit.setRentAmount(request.getRentAmount());

        return toResponse(unitRepository.save(unit));
    }

    @Transactional
    public void deleteUnit(Long id) {
        if (!unitRepository.existsById(id)) {
            throw new ResourceNotFoundException("Unit", id);
        }
        unitRepository.deleteById(id);
    }

    private UnitResponse toResponse(Unit unit) {
        return UnitResponse.builder()
                .id(unit.getId())
                .propertyId(unit.getProperty().getId())
                .propertyName(unit.getProperty().getName())
                .unitNumber(unit.getUnitNumber())
                .rentAmount(unit.getRentAmount())
                .status(unit.getStatus())
                .build();
    }
}
