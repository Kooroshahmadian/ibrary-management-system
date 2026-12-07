package com.library.backend.fine.service;

import com.library.backend.fine.entity.Fines;
import com.library.backend.fine.repository.FineRepository;
import com.library.backend.user.entity.User;
import com.library.backend.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class FineService {

    private final FineRepository fineRepository;
    private final UserRepository userRepository;

    public FineService(FineRepository fineRepository,
                       UserRepository userRepository) {
        this.fineRepository = fineRepository;
        this.userRepository = userRepository;
    }

    public BigDecimal getDebt(String phoneNumber) {

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return fineRepository.calculateUserFine(user.getId());
    }


    @Transactional
    public BigDecimal payDebt(String phoneNumber) {

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        BigDecimal debt = fineRepository.calculateUserFine(user.getId());

        if (debt.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }

        Fines fine = new Fines();

        fine.setUserId(user.getId());
        fine.setAmount(debt);

        fineRepository.save(fine);

        return debt;
    }
}