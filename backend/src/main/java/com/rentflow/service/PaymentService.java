package com.rentflow.service;

import com.rentflow.dto.request.PaymentRequest;
import com.rentflow.dto.response.PaymentResponse;
import com.rentflow.entity.Lease;
import com.rentflow.entity.RentPayment;
import com.rentflow.enums.PaymentStatus;
import com.rentflow.exception.ResourceNotFoundException;
import com.rentflow.repository.LeaseRepository;
import com.rentflow.repository.RentPaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final RentPaymentRepository rentPaymentRepository;
    private final LeaseRepository leaseRepository;

    @Transactional
    public PaymentResponse createPayment(PaymentRequest request) {
        Lease lease = leaseRepository.findById(request.getLeaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Lease", request.getLeaseId()));

        RentPayment payment = RentPayment.builder()
                .lease(lease)
                .amount(request.getAmount())
                .paymentDate(request.getPaymentDate())
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(PaymentStatus.PAID)
                .notes(request.getNotes())
                .build();

        return toResponse(rentPaymentRepository.save(payment));
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments() {
        return rentPaymentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByLease(Long leaseId) {
        return rentPaymentRepository.findByLeaseId(leaseId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id) {
        RentPayment payment = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", id));
        return toResponse(payment);
    }

    private PaymentResponse toResponse(RentPayment payment) {
        Lease lease = payment.getLease();
        return PaymentResponse.builder()
                .id(payment.getId())
                .leaseId(lease.getId())
                .tenantName(lease.getTenant().getFullName())
                .unitNumber(lease.getUnit().getUnitNumber())
                .propertyName(lease.getUnit().getProperty().getName())
                .amount(payment.getAmount())
                .paymentDate(payment.getPaymentDate())
                .paymentMethod(payment.getPaymentMethod())
                .paymentStatus(payment.getPaymentStatus())
                .notes(payment.getNotes())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
