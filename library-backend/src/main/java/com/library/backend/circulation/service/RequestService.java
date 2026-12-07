package com.library.backend.circulation.service;

import com.library.backend.book.enums.BookCopyStatus;
import com.library.backend.book.repository.BookCopyRepository;
import com.library.backend.circulation.entity.Request;
import com.library.backend.circulation.enums.RequestStatus;
import com.library.backend.circulation.repository.RequestRepository;
import com.library.backend.eligibility.dto.EligibilityResponse;
import com.library.backend.eligibility.service.EligibilityService;
import com.library.backend.user.entity.User;
import com.library.backend.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

@Service
public class RequestService {

    private final RequestRepository requestRepository;
    private final UserRepository userRepository;
    private final EligibilityService eligibilityService;
    private final BookCopyRepository bookCopyRepository;

    public RequestService(RequestRepository requestRepository,
                          UserRepository userRepository,
                          EligibilityService eligibilityService,
                          BookCopyRepository bookCopyRepository
                          ) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.eligibilityService = eligibilityService;
        this.bookCopyRepository = bookCopyRepository;
    }

    @Transactional
    public String reserveBook(String phoneNumber, Long bookId) {

        EligibilityResponse eligibility =
                eligibilityService.checkEligibility(phoneNumber, bookId);

        if (!eligibility.eligible()) {
            return eligibility.message();
        }

        if (bookCopyRepository.existsByBook_IdAndStatus(
                bookId, BookCopyStatus.AVAILABLE)) {

            return "کتاب موجود است و می‌توانید آن را امانت بگیرید.";
        }

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (requestRepository.existsByUserIdAndBookIdAndStatus(
                user.getId(), bookId, RequestStatus.WAITING)) {

            return "شما قبلاً این کتاب را رزرو کرده‌اید.";
        }

        Request request = new Request();

        request.setUserId(user.getId());
        request.setBookId(bookId);

        requestRepository.save(request);

        return "کتاب با موفقیت رزرو شد.";
    }
}