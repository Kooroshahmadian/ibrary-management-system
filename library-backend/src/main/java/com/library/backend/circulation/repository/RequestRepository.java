package com.library.backend.circulation.repository;

import com.library.backend.circulation.entity.Request;
import com.library.backend.circulation.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RequestRepository extends JpaRepository<Request, Long> {

    boolean existsByUserIdAndBookIdAndStatus(
            Long userId, Long bookId, RequestStatus status);

    Optional<Request> findFirstByBookIdAndStatusOrderByCreatedAtAscIdAsc(
            Long bookId, RequestStatus status);

    List<Request> findByUserIdAndStatus(
            Long userId, RequestStatus status);
}