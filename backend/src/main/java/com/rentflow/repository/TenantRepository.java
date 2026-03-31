package com.rentflow.repository;

import com.rentflow.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findByIdNumber(String idNumber);

    boolean existsByIdNumber(String idNumber);

    boolean existsByEmail(String email);
}
