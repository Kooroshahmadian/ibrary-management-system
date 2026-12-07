WITH admin_user AS (
INSERT INTO users (name, last_name, phone_number, password_hash)
VALUES (
    'Admin',
    'Adminian',
    '09127654321',
    '$2a$10$NVRKSdVgkw4W/zq6PxTibOS/5Mjx6WNbpTar5nFwJGgz1N.tgK8H2'
    )
ON CONFLICT (phone_number) DO NOTHING
    RETURNING id
    )
INSERT INTO user_roles (user_id, role_id)
SELECT id, 1 FROM admin_user;