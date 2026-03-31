package com.rentflow.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MaintenanceCreateRequest {

    @NotNull(message = "Property ID is required")
    private Long propertyId;

    private Long unitId;

    private Long tenantId;

    @NotBlank(message = "Issue description is required")
    private String issueDescription;
}
