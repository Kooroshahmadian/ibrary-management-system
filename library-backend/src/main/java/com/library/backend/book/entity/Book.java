package com.library.backend.book.entity;

import jakarta.persistence.*;

import java.time.Instant;


@Entity
@Table(name = "book")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String author;

    @ManyToOne
    @JoinColumn(name = "category_id", nullable = false)
    private Categories category;

    @Column(nullable = false, unique = true)
    private String isbn;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    protected Book() {}

    public Book(String title, String author, String isbn, Categories category) {
        this.title = title;
        this.author = author;
        this.isbn = isbn;
        this.category = category;
    }

    public void updateDetails(String title, String author, String isbn, Categories category) {
        this.title = title;
        this.author = author;
        this.isbn = isbn;
        this.category = category;
    }

    public void softDelete() {
        this.deletedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }
}
