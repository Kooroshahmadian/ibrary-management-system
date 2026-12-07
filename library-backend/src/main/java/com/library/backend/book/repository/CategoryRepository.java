package com.library.backend.book.repository;

import com.library.backend.book.entity.Categories;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository
        extends JpaRepository<Categories, Long> {
}
