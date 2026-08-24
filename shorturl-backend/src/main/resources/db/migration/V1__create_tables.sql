CREATE TABLE IF NOT EXISTS users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    email      VARCHAR(100) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(20)  NOT NULL DEFAULT 'ROLE_USER',
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS short_urls (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    original_url  VARCHAR(2048) NOT NULL,
    short_code    VARCHAR(20)   NOT NULL,
    user_id       BIGINT,
    is_private    BOOLEAN       NOT NULL DEFAULT FALSE,
    click_count   BIGINT        NOT NULL DEFAULT 0,
    expires_at    TIMESTAMP     NULL,
    created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_short_code (short_code),
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
