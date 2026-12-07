package com.library.backend.fine.repository;

import com.library.backend.fine.entity.Fines;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface FineRepository extends JpaRepository<Fines, Long> {

    @Query(value = "SELECT calculate_user_fine(:userId)",
            nativeQuery = true)
    BigDecimal calculateUserFine(@Param("userId") Long userId);
}
