INSERT INTO roles (id, name)
VALUES
    (1, 'ADMIN'),
    (2, 'USER');

INSERT INTO permissions (id, name)
VALUES
    (1, 'LOAN'),
    (2, 'RESERVE'),
    (3, 'DELETE_BOOK'),
    (4, 'ADD_BOOK'),
    (5, 'UPDATE_BOOK'),
    (6, 'EDIT_BOOK_COPY');

INSERT INTO role_permissions (id, role_id, permission_id)
VALUES
    (1, 1, 1),
    (2, 1, 2),
    (3, 1, 3),
    (4, 1, 4),
    (5, 1, 5),
    (6, 1, 6),
    (7, 2, 1),
    (8, 2, 2);