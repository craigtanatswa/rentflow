package com.rentflow.dto.response;

import com.rentflow.enums.UnitStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnitResponse {

    private Long id;
    private Long propertyId;
    private String propertyName;
    private String unitNumber;
    private BigDecimal rentAmount;
    private UnitStatus status;
}
