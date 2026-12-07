package com.library.backend.fine.controller;

import com.library.backend.fine.service.FineService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/fines")
public class FineController {

    private final FineService fineService;

    public FineController(FineService fineService) {
        this.fineService = fineService;
    }

    @GetMapping("/me")
    public BigDecimal getDebt(Authentication authentication) {
        return fineService.getDebt(authentication.getName());
    }

    @PostMapping("/pay")
    public BigDecimal payDebt(Authentication authentication) {
        return fineService.payDebt(authentication.getName());
    }
}