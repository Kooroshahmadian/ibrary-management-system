INSERT INTO categories (name)
VALUES
    ('Programming'),
    ('Software Engineering'),
    ('Database'),
    ('Artificial Intelligence'),
    ('Computer Networks')
    ON CONFLICT (name) DO NOTHING;


INSERT INTO book (title, author, category_id, isbn)
SELECT b.title, b.author, c.id, b.isbn
FROM (
         VALUES

             -- Programming
             ('Effective Java', 'Joshua Bloch',
              'Programming', '9780134685991'),

             ('Head First Java', 'Kathy Sierra',
              'Programming', '9781491910771'),

             ('Fluent Python', 'Luciano Ramalho',
              'Programming', '9781492056355'),

             ('The Go Programming Language', 'Alan Donovan',
              'Programming', '9780134190440'),

             -- Software Engineering
             ('Clean Code', 'Robert C. Martin',
              'Software Engineering', '9780132350884'),

             ('Clean Architecture', 'Robert C. Martin',
              'Software Engineering', '9780134494166'),

             ('Design Patterns', 'Erich Gamma',
              'Software Engineering', '9780201633610'),

             ('Refactoring', 'Martin Fowler',
              'Software Engineering', '9780134757599'),

             -- Database
             ('Database System Concepts', 'Abraham Silberschatz',
              'Database', '9780078022159'),

             ('Designing Data-Intensive Applications', 'Martin Kleppmann',
              'Database', '9781449373320'),

             ('SQL Antipatterns', 'Bill Karwin',
              'Database', '9781934356555'),

             ('PostgreSQL Up and Running', 'Regina Obe',
              'Database', '9781491963418'),

             -- Artificial Intelligence
             ('Artificial Intelligence: A Modern Approach', 'Stuart Russell',
              'Artificial Intelligence', '9780134610993'),

             ('Deep Learning', 'Ian Goodfellow',
              'Artificial Intelligence', '9780262035613'),

             ('Hands-On Machine Learning', 'Aurelien Geron',
              'Artificial Intelligence', '9781098125974'),

             ('Pattern Recognition and Machine Learning', 'Christopher Bishop',
              'Artificial Intelligence', '9780387310732'),

             -- Computer Networks
             ('Computer Networking: A Top-Down Approach', 'James Kurose',
              'Computer Networks', '9780136681557'),

             ('Computer Networks', 'Andrew Tanenbaum',
              'Computer Networks', '9780136764052'),

             ('TCP/IP Illustrated', 'Kevin Fall',
              'Computer Networks', '9780321336316'),

             ('Network Warrior', 'Gary Donahue',
              'Computer Networks', '9781449387860')

     ) AS b(title, author, category_name, isbn)
         JOIN categories c ON c.name = b.category_name
    ON CONFLICT (isbn) DO NOTHING;


-- Generate random copies between 1 and 8

DO $$
DECLARE
current_book RECORD;
    copy_count INTEGER;
BEGIN
FOR current_book IN
SELECT b.id
FROM book b
WHERE b.deleted_at IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM book_copies bc
    WHERE bc.book_id = b.id
)
    LOOP

        copy_count := FLOOR(RANDOM() * 8)::INTEGER + 1;

INSERT INTO book_copies (book_id, status)
SELECT current_book.id, 'AVAILABLE'
FROM generate_series(1, copy_count);

END LOOP;
END $$;