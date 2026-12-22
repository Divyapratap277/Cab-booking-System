package com.rk.cab_booking_system.dtos;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rk.cab_booking_system.entities.enums.TransactionMethod;
import com.rk.cab_booking_system.entities.enums.TransactionType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class WalletTransactionDto {

    private Long id;

    @JsonIgnore
    private WalletDto wallet;

    private TransactionType transactionType;

    private TransactionMethod transactionMethod;

    private RideDto ride;

    private String transactionId;

    private LocalDateTime timeStamp;

}
