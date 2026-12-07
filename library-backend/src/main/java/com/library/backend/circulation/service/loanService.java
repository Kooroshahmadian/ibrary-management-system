package com.library.backend.circulation.service;

import com.library.backend.book.entity.BookCopy;
import com.library.backend.book.enums.BookCopyStatus;
import com.library.backend.book.repository.BookCopyRepository;
import com.library.backend.circulation.entity.Loan;
import com.library.backend.circulation.projection.LoanSummary;
import com.library.backend.circulation.repository.LoanRepository;
import com.library.backend.circulation.repository.RequestRepository;
import com.library.backend.eligibility.dto.EligibilityResponse;
import com.library.backend.eligibility.service.EligibilityService;
import com.library.backend.user.entity.User;
import com.library.backend.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import com.library.backend.circulation.entity.Request;
import com.library.backend.circulation.enums.RequestStatus;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class loanService {

    private static final int LOAN_PERIOD_DAYS = 14;

    private final LoanRepository loanRepository;
    private final UserRepository userRepository;
    private final BookCopyRepository bookCopyRepository;
    private final EligibilityService eligibilityService;
    private final RequestRepository requestRepository;

    public record BorrowResult(boolean borrowed, String message) {}

    public loanService(
            LoanRepository loanRepository,
            UserRepository userRepository,
            BookCopyRepository bookCopyRepository,
            EligibilityService eligibilityService,
            RequestRepository requestRepository) {

        this.loanRepository = loanRepository;
        this.userRepository = userRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.eligibilityService = eligibilityService;
        this.requestRepository = requestRepository;
    }


    @Transactional
    public BorrowResult borrowBook(
            String phoneNumber,
            Long bookId,
            BookCopy bookCopy) {

        if (bookCopy != null) {
            bookId = bookCopy.getBookId();
        }

        EligibilityResponse eligibility =
                eligibilityService.checkEligibility(phoneNumber, bookId);

        if (!eligibility.eligible()) {
            return new BorrowResult(false, eligibility.message());
        }

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (loanRepository.countByUserIdAndReturnedAtIsNull(user.getId()) >= 3) {
            return new BorrowResult(false, "Maximum loan limit reached");
        }

        if (bookCopy == null) {
            bookCopy = bookCopyRepository
                    .findFirstByBook_IdAndStatusOrderByIdAsc(
                            bookId, BookCopyStatus.AVAILABLE)
                    .orElseThrow(() ->
                            new IllegalStateException("No available copy"));
        }

        Loan loan = new Loan();

        loan.setUserId(user.getId());
        loan.setBookCopyId(bookCopy.getId());
        loan.setDueAt(Instant.now().plus(LOAN_PERIOD_DAYS, ChronoUnit.DAYS));

        loanRepository.save(loan);

        bookCopy.setStatus(BookCopyStatus.BORROWED);
        bookCopyRepository.save(bookCopy);

        return new BorrowResult(true, "کتاب با موفقیت امانت گرفته شد.");
    }



    @Transactional
    public String returnBook(String phoneNumber, Long loanId) {

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Loan not found"));

        if (!loan.getUserId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied");
        }

        if (loan.getReturnedAt() != null) {
            throw new IllegalStateException("Book already returned");
        }

        BookCopy bookCopy = bookCopyRepository
                .findById(loan.getBookCopyId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Book copy not found"));

        loan.setReturnedAt(Instant.now());
        loanRepository.save(loan);

        allocateReturnedBook(bookCopy);

        return "کتاب با موفقیت بازگردانده شد.";
    }

    public List<LoanSummary> getActiveLoans(String phoneNumber) {

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return loanRepository.findActiveLoans(user.getId());
    }

    public List<LoanSummary> getLoanHistory(String phoneNumber) {

        User user = userRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return loanRepository.findLoanHistory(user.getId());
    }

    private boolean allocateReturnedBook(BookCopy bookCopy) {
        Long bookId = bookCopy.getBookId();

        while (true) {
            var nextRequest = requestRepository
                    .findFirstByBookIdAndStatusOrderByCreatedAtAscIdAsc(
                            bookId, RequestStatus.WAITING);

            if (nextRequest.isEmpty()) {
                bookCopy.setStatus(BookCopyStatus.AVAILABLE);
                bookCopyRepository.save(bookCopy);
                return false;
            }

            Request request = nextRequest.get();
            User requester = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new IllegalStateException("Requester not found"));

            boolean borrowed = borrowBook(
                    requester.getPhoneNumber(),
                    bookId,
                    bookCopy
            ).borrowed();

            request.setStatus(borrowed
                    ? RequestStatus.FULFILLED
                    : RequestStatus.CANCELLED);
            request.setClosedAt(Instant.now());
            requestRepository.save(request);

            if (borrowed) {
                return true;
            }
        }
    }
}