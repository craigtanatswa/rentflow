package com.rentflow.service;

import com.rentflow.dto.response.DashboardStatsResponse;
import com.rentflow.enums.LeaseStatus;
import com.rentflow.enums.MaintenanceStatus;
import com.rentflow.enums.PaymentStatus;
import com.rentflow.enums.UnitStatus;
import com.rentflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PropertyRepository propertyRepository;
    private final UnitRepository unitRepository;
    private final LeaseRepository leaseRepository;
    private final RentPaymentRepository rentPaymentRepository;
    private final MaintenanceRequestRepository maintenanceRequestRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        long totalProperties = propertyRepository.count();
        long totalUnits      = unitRepository.count();
        long occupiedUnits   = unitRepository.countByStatus(UnitStatus.OCCUPIED);
        long vacantUnits     = unitRepository.countByStatus(UnitStatus.VACANT);
        long activeLeases    = leaseRepository.countByStatus(LeaseStatus.ACTIVE);
        long openMaintenance = maintenanceRequestRepository.countByStatus(MaintenanceStatus.OPEN);

        YearMonth currentMonth = YearMonth.now();
        LocalDate startOfMonth = currentMonth.atDay(1);
        LocalDate endOfMonth   = currentMonth.atEndOfMonth();

        BigDecimal rentCollectedThisMonth = rentPaymentRepository
                .sumPaidAmountBetweenDates(startOfMonth, endOfMonth);

        // Overdue rent: sum of monthly rent for every active lease
        // that has no PAID payment recorded within the current calendar month.
        BigDecimal overdueRentAmount = leaseRepository.findAllActiveLeases().stream()
                .filter(lease -> rentPaymentRepository
                        .findByLeaseIdAndDateRange(
                                lease.getId(), startOfMonth, endOfMonth)
                        .stream()
                        .noneMatch(p -> p.getPaymentStatus() == PaymentStatus.PAID))
                .map(lease -> lease.getMonthlyRent())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardStatsResponse.builder()
                .totalProperties(totalProperties)
                .totalUnits(totalUnits)
                .occupiedUnits(occupiedUnits)
                .vacantUnits(vacantUnits)
                .activeLeasesCount(activeLeases)
                .rentCollectedThisMonth(rentCollectedThisMonth)
                .overdueRentAmount(overdueRentAmount)
                .openMaintenanceRequests(openMaintenance)
                .build();
    }
}
