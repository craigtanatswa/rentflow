package com.rentflow.dto.response;

import com.rentflow.enums.LeaseStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaseResponse {

    private Long id;
    private Long tenantId;
    private String tenantName;
    private String tenantPhone;
    private Long unitId;
    private String unitNumber;
    private String propertyName;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal monthlyRent;
    private int rentDueDay;
    private LeaseStatus status;
    private LocalDateTime createdAt;
}
