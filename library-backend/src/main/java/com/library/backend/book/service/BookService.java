package com.library.backend.book.service;

import com.library.backend.book.dto.CreateBookRequest;
import com.library.backend.book.entity.Book;
import com.library.backend.book.entity.BookCopy;
import com.library.backend.book.entity.Categories;
import com.library.backend.book.projection.BookSummary;
import com.library.backend.book.repository.BookCopyRepository;
import com.library.backend.book.repository.BookRepository;
import com.library.backend.book.repository.CategoryRepository;
import com.library.backend.circulation.service.loanService;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.library.backend.book.dto.UpdateBookRequest;
import com.library.backend.book.enums.BookCopyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.ArrayList;
import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final BookCopyRepository BookCopyRepository;
    private final loanService loans;

    public BookService(
            BookRepository bookRepository,
            CategoryRepository categoryRepository,
            BookCopyRepository bookCopyRepository,
            loanService loans
    ) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.BookCopyRepository = bookCopyRepository;
        this.loans = loans;
    }

    public Page<BookSummary> getAllBooks(
            String search,
            Long categoryId,
            boolean availableOnly,
            Pageable pageable
    ) {
        if (search != null) {
            search = search.trim();

            if (search.isEmpty()) {
                search = null;
            }
        }

        return bookRepository.findAllBooks(
                search,
                categoryId,
                availableOnly,
                pageable
        );
    }
    @Transactional
    @PreAuthorize("hasAuthority('ADD_BOOK')")
    public void createBook(CreateBookRequest request) {
        Integer initialCopies = request.initialCopies();

        if (initialCopies == null || initialCopies < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Initial copies must be at least 1");
        }

        if (request.categoryId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Category is required");
        }

        Categories category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Category does not exist"));

        Book book = new Book(request.title(), request.author(), request.isbn(), category);
        Book savedBook = bookRepository.save(book);

        List<BookCopy> copies = new ArrayList<>();
        for (int i = 0; i < initialCopies; i++) {
            copies.add(new BookCopy(savedBook));
        }

        BookCopyRepository.saveAll(copies);
    }

    @Transactional
    @PreAuthorize("hasAuthority('UPDATE_BOOK')")
    public void updateBook(Long id, UpdateBookRequest request) {

        Book book = bookRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Book not found"));

        if (request.totalCopies() == null || request.totalCopies() < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Total copies must be at least 1");
        }

        if (request.categoryId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Category is required");
        }

        Categories category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Category does not exist"));

        book.updateDetails(
                request.title(),
                request.author(),
                request.isbn(),
                category
        );

        long currentCopies =
                BookCopyRepository.countByBook_IdAndStatusNot(
                        id, BookCopyStatus.REMOVED);
        long difference = request.totalCopies() - currentCopies;

        if (difference > 0) {
            List<BookCopy> copies = new ArrayList<>();

            for (int i = 0; i < difference; i++) {
                copies.add(new BookCopy(book));
            }

            List<BookCopy> savedCopies = BookCopyRepository.saveAll(copies);
            for (BookCopy copy : savedCopies) {
                if (!loans.allocateReturnedBook(copy)) {
                    break;
                }
            }
        }

        if (difference < 0) {
            List<BookCopy> availableCopies =
                    BookCopyRepository.findByBook_IdAndStatus(
                            id, BookCopyStatus.AVAILABLE);

            int removeCount = Math.toIntExact(-difference);

            if (availableCopies.size() < removeCount) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Not enough available copies to remove");
            }

            availableCopies.subList(0, removeCount)
                    .forEach(BookCopy::remove);
        }
    }

    @Transactional
    @PreAuthorize("hasAuthority('DELETE_BOOK')")
    public void deleteBook(Long id) {

        Book book = bookRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Book not found"));

        if (BookCopyRepository.existsByBook_IdAndStatus(id, BookCopyStatus.BORROWED)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cannot delete a book with borrowed copies");
        }
        BookCopyRepository.findByBook_IdAndStatus(id, BookCopyStatus.AVAILABLE)
                .forEach(BookCopy::remove);


        book.softDelete();
    }

}