package com.rentflow.repository;

import com.rentflow.entity.MaintenanceRequest;
import com.rentflow.enums.MaintenanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {

    List<MaintenanceRequest> findByPropertyId(Long propertyId);

    List<MaintenanceRequest> findByUnitId(Long unitId);

    List<MaintenanceRequest> findByTenantId(Long tenantId);

    List<MaintenanceRequest> findByStatus(MaintenanceStatus status);

    long countByStatus(MaintenanceStatus status);
}
