package com.rentflow.repository;

import com.rentflow.entity.Lease;
import com.rentflow.enums.LeaseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaseRepository extends JpaRepository<Lease, Long> {

    List<Lease> findByTenantId(Long tenantId);

    List<Lease> findByUnitId(Long unitId);

    List<Lease> findByStatus(LeaseStatus status);

    Optional<Lease> findByUnitIdAndStatus(Long unitId, LeaseStatus status);

    @Query("SELECT l FROM Lease l WHERE l.status = 'ACTIVE'")
    List<Lease> findAllActiveLeases();

    @Query("SELECT COUNT(l) FROM Lease l WHERE l.status = :status")
    long countByStatus(@Param("status") LeaseStatus status);
}
