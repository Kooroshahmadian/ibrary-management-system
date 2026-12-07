package com.library.backend.book.repository;

import com.library.backend.book.entity.BookCopy;
import com.library.backend.book.enums.BookCopyStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import java.util.Optional;

public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {

    long countByBook_IdAndStatusNot(
            Long bookId,
            BookCopyStatus status);

    List<BookCopy> findByBook_IdAndStatus(
            Long bookId,
            BookCopyStatus status);

    boolean existsByBook_IdAndStatus(
            Long bookId,
            BookCopyStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<BookCopy> findFirstByBook_IdAndStatusOrderByIdAsc(
            Long bookId,
            BookCopyStatus status);
}
