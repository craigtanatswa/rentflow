package com.rentflow.service;

import com.rentflow.dto.response.DashboardStatsResponse;
import com.rentflow.entity.Lease;
import com.rentflow.enums.LeaseStatus;
import com.rentflow.enums.MaintenanceStatus;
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
        LocalDate today        = LocalDate.now();

        BigDecimal rentCollectedThisMonth = rentPaymentRepository
                .sumPaidAmountBetweenDates(startOfMonth, endOfMonth);

        // Overdue rent: for each active lease, iterate every calendar month from
        // the lease start month up to the current month. A month is overdue when:
        //   (a) the rent due date for that month has already passed, AND
        //   (b) payments + any carried-over credit are still less than monthly rent.
        //
        // carryForward accumulates the surplus when a tenant overpays in a given
        // month and automatically offsets rent owed in the following month(s).
        BigDecimal overdueRentAmount = BigDecimal.ZERO;
        for (Lease lease : leaseRepository.findAllActiveLeases()) {
            YearMonth leaseStartMonth = YearMonth.from(lease.getStartDate());
            int dueDay = lease.getRentDueDay();
            BigDecimal carryForward = BigDecimal.ZERO;

            for (YearMonth month = leaseStartMonth; !month.isAfter(currentMonth); month = month.plusMonths(1)) {
                // Actual due date for this month, capped to the last day of the month
                LocalDate dueDate = month.atDay(Math.min(dueDay, month.lengthOfMonth()));

                // Due date has not arrived yet — preserve carryForward credit and skip
                if (dueDate.isAfter(today)) {
                    continue;
                }

                LocalDate monthStart = month.atDay(1);
                LocalDate monthEnd   = month.atEndOfMonth();

                BigDecimal paid = rentPaymentRepository
                        .sumAmountByLeaseIdAndDateRange(lease.getId(), monthStart, monthEnd);

                // Apply any credit carried from previous overpayments
                BigDecimal totalAvailable = paid.add(carryForward);
                BigDecimal balance = totalAvailable.subtract(lease.getMonthlyRent());

                if (balance.compareTo(BigDecimal.ZERO) >= 0) {
                    // Fully paid or overpaid — carry the surplus forward as credit
                    carryForward = balance;
                } else {
                    // Underpaid and due date passed — shortfall is overdue, no credit remains
                    carryForward = BigDecimal.ZERO;
                    overdueRentAmount = overdueRentAmount.add(balance.negate());
                }
            }
        }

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
