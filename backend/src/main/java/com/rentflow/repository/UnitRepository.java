package com.rentflow.repository;

import com.rentflow.entity.Unit;
import com.rentflow.enums.UnitStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UnitRepository extends JpaRepository<Unit, Long> {

    List<Unit> findByPropertyId(Long propertyId);

    List<Unit> findByStatus(UnitStatus status);

    long countByStatus(UnitStatus status);

    long countByPropertyId(Long propertyId);
}
