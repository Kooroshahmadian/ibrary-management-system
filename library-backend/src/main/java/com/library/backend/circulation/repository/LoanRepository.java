package com.library.backend.circulation.repository;

import com.library.backend.circulation.entity.Loan;
import com.library.backend.circulation.projection.LoanSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    long countByUserIdAndReturnedAtIsNull(Long userId);

    boolean existsByUserIdAndReturnedAtIsNullAndDueAtBefore(
            Long userId, Instant now);

    List<Loan> findByUserIdAndReturnedAtIsNull(Long userId);

    Optional<Loan> findByBookCopyIdAndReturnedAtIsNull(Long bookCopyId);

    @Query(value = """
        SELECT EXISTS (
            SELECT 1
            FROM loans l
            JOIN book_copies bc ON l.book_copy_id = bc.id
            WHERE l.user_id = :userId
              AND bc.book_id = :bookId
              AND l.returned_at IS NULL
        )
        """, nativeQuery = true)
    boolean hasActiveLoanForBook(
            @Param("userId") Long userId,
            @Param("bookId") Long bookId);

    @Query(value = """
        SELECT
            l.id AS "loanId",
            b.id AS "bookId",
            l.book_copy_id AS "bookCopyId",
            b.title AS "title",
            b.author AS "author",
            b.isbn AS "isbn",
            c.name AS "categoryName",
            l.created_at AS "createdAt",
            l.due_at AS "dueAt",
            l.returned_at AS "returnedAt"
        FROM loans l
        JOIN book_copies bc ON l.book_copy_id = bc.id
        JOIN book b ON bc.book_id = b.id
        JOIN categories c ON b.category_id = c.id
        WHERE l.user_id = :userId
          AND l.returned_at IS NULL
        ORDER BY l.due_at ASC
        """, nativeQuery = true)
    List<LoanSummary> findActiveLoans(@Param("userId") Long userId);

    @Query(value = """
        SELECT
            l.id AS "loanId",
            b.id AS "bookId",
            l.book_copy_id AS "bookCopyId",
            b.title AS "title",
            b.author AS "author",
            b.isbn AS "isbn",
            c.name AS "categoryName",
            l.created_at AS "createdAt",
            l.due_at AS "dueAt",
            l.returned_at AS "returnedAt"
        FROM loans l
        LEFT JOIN book_copies bc ON l.book_copy_id = bc.id
        LEFT JOIN book b ON bc.book_id = b.id
        LEFT JOIN categories c ON b.category_id = c.id
        WHERE l.user_id = :userId
          AND l.returned_at IS NOT NULL
        ORDER BY l.returned_at DESC
        """, nativeQuery = true)
    List<LoanSummary> findLoanHistory(@Param("userId") Long userId);


}