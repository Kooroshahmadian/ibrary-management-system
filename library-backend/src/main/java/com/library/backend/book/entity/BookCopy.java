package com.library.backend.book.entity;

import com.library.backend.book.enums.BookCopyStatus;
import jakarta.persistence.*;

@Entity
@Table(name = "book_copies")
public class BookCopy {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookCopyStatus status = BookCopyStatus.AVAILABLE;

    protected BookCopy() {}

    public BookCopy(Book book) {
        this.book = book;
    }
    public void remove() {
        this.status = BookCopyStatus.REMOVED;
    }

    public Long getId() {
        return id;
    }

    public void setStatus(BookCopyStatus status) {
        this.status = status;
    }

    public Long getBookId() {
        return book.getId();


    }
}
