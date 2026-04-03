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

    @Query("SELECT DISTINCT l FROM Lease l " +
            "LEFT JOIN FETCH l.units u " +
            "LEFT JOIN FETCH u.property " +
            "LEFT JOIN FETCH l.tenant")
    List<Lease> findAllFetchingDetails();

    @Query("SELECT DISTINCT l FROM Lease l " +
            "LEFT JOIN FETCH l.units u " +
            "LEFT JOIN FETCH u.property " +
            "LEFT JOIN FETCH l.tenant " +
            "WHERE l.id = :id")
    Optional<Lease> findByIdFetchingDetails(@Param("id") Long id);

    @Query("SELECT DISTINCT l FROM Lease l " +
            "LEFT JOIN FETCH l.units u " +
            "LEFT JOIN FETCH u.property " +
            "LEFT JOIN FETCH l.tenant " +
            "WHERE l.tenant.id = :tenantId")
    List<Lease> findByTenantIdFetchingDetails(@Param("tenantId") Long tenantId);

    List<Lease> findByTenantId(Long tenantId);

    @Query("SELECT DISTINCT l FROM Lease l JOIN l.units u WHERE u.id = :unitId")
    List<Lease> findByUnitId(@Param("unitId") Long unitId);

    List<Lease> findByStatus(LeaseStatus status);

    @Query("SELECT DISTINCT l FROM Lease l JOIN l.units u WHERE u.id = :unitId AND l.status = :status")
    Optional<Lease> findByUnitIdAndStatus(@Param("unitId") Long unitId, @Param("status") LeaseStatus status);

    @Query("SELECT l FROM Lease l WHERE l.status = 'ACTIVE'")
    List<Lease> findAllActiveLeases();

    @Query("SELECT COUNT(l) FROM Lease l WHERE l.status = :status")
    long countByStatus(@Param("status") LeaseStatus status);
}
