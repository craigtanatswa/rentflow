package com.rentflow.service;

import com.rentflow.dto.request.PropertyRequest;
import com.rentflow.dto.response.PropertyResponse;
import com.rentflow.entity.Property;
import com.rentflow.entity.User;
import com.rentflow.enums.UnitStatus;
import com.rentflow.enums.UserRole;
import com.rentflow.exception.BadRequestException;
import com.rentflow.exception.ResourceNotFoundException;
import com.rentflow.repository.PropertyRepository;
import com.rentflow.repository.UnitRepository;
import com.rentflow.repository.UserRepository;
import com.rentflow.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final UnitRepository unitRepository;

    @Transactional
    public PropertyResponse createProperty(PropertyRequest request) {
        User owner = userRepository.findById(request.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getOwnerId()));

        Property property = Property.builder()
                .name(request.getName())
                .address(request.getAddress())
                .owner(owner)
                .build();

        return toResponse(propertyRepository.save(property));
    }

    /**
     * ADMINs see all properties; LANDLORDs and MANAGERs only see their own.
     */
    @Transactional(readOnly = true)
    public List<PropertyResponse> getAllProperties() {
        User currentUser = resolveCurrentUser();

        List<Property> properties = currentUser.getRole() == UserRole.ADMIN
                ? propertyRepository.findAll()
                : propertyRepository.findByOwnerId(currentUser.getId());

        return properties.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PropertyResponse getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        assertAccess(property);
        return toResponse(property);
    }

    @Transactional
    public PropertyResponse updateProperty(Long id, PropertyRequest request) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        assertAccess(property);

        property.setName(request.getName());
        property.setAddress(request.getAddress());

        if (!property.getOwner().getId().equals(request.getOwnerId())) {
            User newOwner = userRepository.findById(request.getOwnerId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", request.getOwnerId()));
            property.setOwner(newOwner);
        }

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public void deleteProperty(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        assertAccess(property);
        propertyRepository.delete(property);
    }

    // -----------------------------------------------------------------------
    // Helpers
    // -----------------------------------------------------------------------

    private User resolveCurrentUser() {
        String email = SecurityUtils.getCurrentUserEmail();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + email));
    }

    /**
     * Throws if the current user is not an ADMIN and does not own the property.
     */
    private void assertAccess(Property property) {
        User currentUser = resolveCurrentUser();
        if (currentUser.getRole() == UserRole.ADMIN) return;
        if (!property.getOwner().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You do not have access to this property");
        }
    }

    private PropertyResponse toResponse(Property property) {
        long totalUnits    = unitRepository.countByPropertyId(property.getId());
        long occupiedUnits = property.getUnits().stream()
                .filter(u -> u.getStatus() == UnitStatus.OCCUPIED)
                .count();

        return PropertyResponse.builder()
                .id(property.getId())
                .name(property.getName())
                .address(property.getAddress())
                .ownerId(property.getOwner().getId())
                .ownerName(property.getOwner().getName())
                .totalUnits((int) totalUnits)
                .occupiedUnits(occupiedUnits)
                .vacantUnits(totalUnits - occupiedUnits)
                .createdAt(property.getCreatedAt())
                .build();
    }
}
