package com.rentflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyResponse {

    private Long id;
    private String name;
    private String address;
    private Long ownerId;
    private String ownerName;
    private int totalUnits;
    private long occupiedUnits;
    private long vacantUnits;
    private LocalDateTime createdAt;
}
