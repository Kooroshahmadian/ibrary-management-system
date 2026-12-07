package com.library.backend.eligibility.service;

import com.library.backend.circulation.repository.LoanRepository;
import com.library.backend.eligibility.dto.EligibilityResponse;
import com.library.backend.fine.service.FineService;
import com.library.backend.user.entity.User;
import com.library.backend.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;

@Service
public class EligibilityService {

    private final FineService fineService;
    private final LoanRepository loanRepository;
    private final UserRepository userRepository;

    public EligibilityService(FineService fineService,
                              LoanRepository loanRepository,
                              UserRepository userRepository) {
        this.fineService = fineService;
        this.loanRepository = loanRepository;
        this.userRepository = userRepository;
    }

    public EligibilityResponse checkEligibility(String phoneNumber, Long bookId) {

        BigDecimal debt = fineService.getDebt(phoneNumber);

        if (debt.compareTo(BigDecimal.ZERO) > 0) {
            return new EligibilityResponse(false, "ابتدا بدهی خود را پرداخت کنید.");
        }

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));


        if (loanRepository.existsByUserIdAndReturnedAtIsNullAndDueAtBefore(
                user.getId(), Instant.now())) {

            return new EligibilityResponse(false, "کتاب معوقه دارید.");
        }

        if (loanRepository.hasActiveLoanForBook(user.getId(), bookId)) {
            return new EligibilityResponse(false, "این کتاب را در امانت دارید.");
        }

        return new EligibilityResponse(true, "مجاز هستید.");
    }
}