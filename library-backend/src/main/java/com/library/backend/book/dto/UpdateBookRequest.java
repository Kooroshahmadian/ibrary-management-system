package com.library.backend.book.dto;

public record UpdateBookRequest(
        String title,
        String author,
        String isbn,
        Long categoryId,
        Integer totalCopies
) {}