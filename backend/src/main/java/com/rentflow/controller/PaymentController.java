package com.rentflow.controller;

import com.rentflow.dto.request.PaymentRequest;
import com.rentflow.dto.response.ApiResponse;
import com.rentflow.dto.response.PaymentResponse;
import com.rentflow.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    public ResponseEntity<ApiResponse<PaymentResponse>> createPayment(
            @Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Payment recorded successfully",
                        paymentService.createPayment(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getAllPayments() {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getAllPayments()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentById(id)));
    }

    @GetMapping("/lease/{leaseId}")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getPaymentsByLease(
            @PathVariable Long leaseId) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentsByLease(leaseId)));
    }
}
