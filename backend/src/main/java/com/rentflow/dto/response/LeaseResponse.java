package com.rentflow.dto.response;

import com.rentflow.enums.LeaseStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaseResponse {

    private Long id;
    private Long tenantId;
    private String tenantName;
    private String tenantPhone;
    /** First unit id; same as {@code unitIds[0]} when present. */
    private Long unitId;
    /** Comma-separated labels for display (e.g. {@code "101, 102"}). */
    private String unitNumber;
    private List<Long> unitIds;
    private List<String> unitNumbers;
    private String propertyName;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal monthlyRent;
    private int rentDueDay;
    private LeaseStatus status;
    private LocalDateTime createdAt;
}
