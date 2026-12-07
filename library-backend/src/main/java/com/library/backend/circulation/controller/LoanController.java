package com.library.backend.circulation.controller;

import com.library.backend.circulation.entity.Loan;
import com.library.backend.circulation.projection.LoanSummary;
import com.library.backend.circulation.service.loanService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final loanService loanService;

    public LoanController(loanService loanService) {
        this.loanService = loanService;
    }

    @PostMapping("/{bookId}")
    public String borrowBook(
            @PathVariable Long bookId,
            Authentication authentication) {

        return loanService.borrowBook(
                authentication.getName(),
                bookId,
                null
        ).message();
    }

//    @PostMapping("/{bookId}")
//    public String borrowBook(
//            @PathVariable Long bookId,
//            Authentication authentication) {
//
//        return loanService.borrowBook(
//                authentication.getName(), bookId);
//    }

    @PostMapping("/{loanId}/return")
    public String returnBook(
            @PathVariable Long loanId,
            Authentication authentication) {

        return loanService.returnBook(
                authentication.getName(), loanId);
    }

    @GetMapping("/active")
    public List<LoanSummary> getActiveLoans(
            Authentication authentication) {

        return loanService.getActiveLoans(authentication.getName());
    }


    @GetMapping("/history")
    public List<LoanSummary> getLoanHistory(
            Authentication authentication) {

        return loanService.getLoanHistory(authentication.getName());
    }
}