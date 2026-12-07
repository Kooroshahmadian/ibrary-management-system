package com.library.backend.circulation.controller;

import com.library.backend.circulation.service.RequestService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/requests")
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping("/{bookId}")
    public String reserveBook(
            @PathVariable Long bookId,
            Authentication authentication) {

        return requestService.reserveBook(
                authentication.getName(), bookId);
    }
}