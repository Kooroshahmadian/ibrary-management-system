package com.library.backend.book.repository;

import com.library.backend.book.projection.BookSummary;
import org.springframework.data.jpa.repository.Query;
import com.library.backend.book.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Long>{
    @Query(value = """
    SELECT
        b.id,
        b.title,
        b.author,
        b.isbn,
        c.name AS category,
         COUNT(bc.id) AS "totalCopies",
                                              COUNT(bc.id) FILTER (
                                                  WHERE bc.status = 'AVAILABLE'
                                              ) AS "availableCopies"
                                      
                                          FROM book b
                                          JOIN categories c ON b.category_id = c.id
                                          LEFT JOIN book_copies bc ON b.id = bc.book_id
                                      
                                          WHERE b.deleted_at IS NULL
                              
                              AND (
                                  :search IS NULL
                                  OR b.title ILIKE CONCAT('%', :search, '%')
                                  OR b.author ILIKE CONCAT('%', :search, '%')
                              )
                              
                              AND (
                                  :categoryId IS NULL
                                  OR b.category_id = :categoryId
                              )
                              
                              AND (
                                  :availableOnly = false
                                  OR EXISTS (
                                      SELECT 1
                                      FROM book_copies bc
                                      WHERE bc.book_id = b.id
                                      AND bc.status = 'AVAILABLE'
                                  )
                              )
    GROUP BY b.id, c.name
    ORDER BY b.id
    """,
            countQuery = """
    SELECT COUNT(*)
    FROM book b
    WHERE b.deleted_at IS NULL

    AND (
        :search IS NULL
        OR b.title ILIKE CONCAT('%', :search, '%')
        OR b.author ILIKE CONCAT('%', :search, '%')
    )

    AND (
        :categoryId IS NULL
        OR b.category_id = :categoryId
    )

    AND (
        :availableOnly = false
        OR EXISTS (
            SELECT 1
            FROM book_copies bc
            WHERE bc.book_id = b.id
            AND bc.status = 'AVAILABLE'
        )
    )
    """, nativeQuery = true)
    Page<BookSummary> findAllBooks(
            @Param("search") String search,
            @Param("categoryId") Long categoryId,
            @Param("availableOnly") boolean availableOnly,
            Pageable pageable
    );
    Optional<Book> findByIdAndDeletedAtIsNull(Long id);
}
