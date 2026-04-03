package com.rentflow.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class LeaseRequest {

    @NotNull(message = "Tenant ID is required")
    private Long tenantId;

    @NotNull(message = "Unit ID is required")
    private Long unitId;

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
