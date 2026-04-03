package com.rentflow.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class LeaseRequest {

    @NotNull(message = "Tenant ID is required")
    private Long tenantId;

    /**
     * Single unit (legacy API). Use when {@code unitIds} and {@code entirePropertyId} are not set.
     */
    private Long unitId;

    /**
     * Multiple units on the same property in one lease.
     */
    private List<Long> unitIds;

    /**
     * Lease the entire property: every unit must be vacant. One monthly rent covers all units.
     */
    private Long entirePropertyId;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate endDate;

    @NotNull(message = "Monthly rent is required")
    @DecimalMin(value = "0.01", message = "Monthly rent must be greater than 0")
    private BigDecimal monthlyRent;

    /** Day of the month rent is due (1–28). Defaults to 1 if omitted. */
    @Min(value = 1, message = "Rent due day must be between 1 and 28")
    @Max(value = 28, message = "Rent due day must be between 1 and 28")
    private int rentDueDay = 1;
}
