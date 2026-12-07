package com.library.backend.circulation.projection;

import java.time.Instant;

public interface LoanSummary {

    Long getLoanId();

    Long getBookId();

    Long getBookCopyId();

    String getTitle();

    String getAuthor();

    String getIsbn();

    String getCategoryName();

    Instant getCreatedAt();

    Instant getDueAt();

    Instant getReturnedAt();
}