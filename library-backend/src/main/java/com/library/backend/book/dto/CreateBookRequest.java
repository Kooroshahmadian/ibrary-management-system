package com.library.backend.book.dto;

public record CreateBookRequest(
        String title,
        String author,
        String isbn,
        Long categoryId,
        Integer initialCopies
) {}
