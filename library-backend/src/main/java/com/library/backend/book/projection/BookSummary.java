package com.library.backend.book.projection;

public interface BookSummary {

    Long getId();

    String getTitle();

    String getAuthor();

    String getIsbn();

    String getCategory();

    Long getTotalCopies();

    Long getAvailableCopies();
}