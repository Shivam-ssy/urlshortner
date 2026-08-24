-- Password is 'admin123' BCrypt-encoded
INSERT INTO users (username, email, password, role)
VALUES ('admin', 'admin@shorturl.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        'ROLE_ADMIN');
