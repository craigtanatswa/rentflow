package com.rentflow.dto.response;

import com.rentflow.enums.MaintenanceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaintenanceResponse {

    private Long id;
    private Long propertyId;
    private String propertyName;
    private Long unitId;
    private String unitNumber;
    private Long tenantId;
    private String tenantName;
    private String issueDescription;
    private MaintenanceStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
