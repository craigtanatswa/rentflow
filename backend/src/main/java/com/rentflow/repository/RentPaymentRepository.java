package com.rentflow.repository;

import com.rentflow.entity.RentPayment;
import com.rentflow.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RentPaymentRepository extends JpaRepository<RentPayment, Long> {

    @Query("SELECT DISTINCT p FROM RentPayment p " +
            "JOIN FETCH p.lease l " +
            "JOIN FETCH l.tenant " +
            "LEFT JOIN FETCH l.units u " +
            "LEFT JOIN FETCH u.property")
    List<RentPayment> findAllFetchingLeaseDetails();

    @Query("SELECT DISTINCT p FROM RentPayment p " +
            "JOIN FETCH p.lease l " +
            "JOIN FETCH l.tenant " +
            "LEFT JOIN FETCH l.units u " +
            "LEFT JOIN FETCH u.property " +
            "WHERE p.id = :id")
    Optional<RentPayment> findByIdFetchingLeaseDetails(@Param("id") Long id);

    @Query("SELECT DISTINCT p FROM RentPayment p " +
            "JOIN FETCH p.lease l " +
            "JOIN FETCH l.tenant " +
            "LEFT JOIN FETCH l.units u " +
            "LEFT JOIN FETCH u.property " +
            "WHERE p.lease.id = :leaseId")
    List<RentPayment> findByLeaseIdFetchingDetails(@Param("leaseId") Long leaseId);

    List<RentPayment> findByLeaseId(Long leaseId);

    List<RentPayment> findByPaymentStatus(PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM RentPayment p " +
           "WHERE p.paymentStatus = 'PAID' " +
           "AND p.paymentDate >= :startDate AND p.paymentDate <= :endDate")
    BigDecimal sumPaidAmountBetweenDates(@Param("startDate") LocalDate startDate,
                                         @Param("endDate") LocalDate endDate);

    /**
     * Replaces the non-portable YEAR()/MONTH() JPQL functions with a portable
     * date-range BETWEEN query that works on all JPA providers.
     */
    @Query("SELECT p FROM RentPayment p " +
           "WHERE p.lease.id = :leaseId " +
           "AND p.paymentDate >= :startDate AND p.paymentDate <= :endDate")
    List<RentPayment> findByLeaseIdAndDateRange(@Param("leaseId") Long leaseId,
                                                @Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate);

    /**
     * Sum of all payments (PAID and PENDING) for a lease within a date window.
     * Used for partial-credit overdue calculation.
     */
    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM RentPayment p " +
           "WHERE p.lease.id = :leaseId " +
           "AND p.paymentDate >= :startDate AND p.paymentDate <= :endDate")
    BigDecimal sumAmountByLeaseIdAndDateRange(@Param("leaseId") Long leaseId,
                                              @Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate);

    @Query("SELECT p FROM RentPayment p ORDER BY p.paymentDate DESC")
    List<RentPayment> findRecentPayments();
}
