package com.rentflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    private long totalProperties;
    private long totalUnits;
    private long occupiedUnits;
    private long vacantUnits;
    private long activeLeasesCount;
    private BigDecimal rentCollectedThisMonth;
    private BigDecimal overdueRentAmount;
    private long openMaintenanceRequests;
}
