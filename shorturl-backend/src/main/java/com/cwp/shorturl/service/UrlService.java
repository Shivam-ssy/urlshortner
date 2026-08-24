package com.cwp.shorturl.service;

import com.cwp.shorturl.dto.ShortenRequest;
import com.cwp.shorturl.entity.UrlEntity;
import com.cwp.shorturl.repository.UrlRepository;
import com.cwp.shorturl.repository.UserRepository;
import com.cwp.shorturl.utility.Base62Encoder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class UrlService {

    private final UrlRepository urlRepository;
    private final UserRepository userRepository;
    private final StringRedisTemplate redisTemplate;
    private final Base62Encoder base62Encoder;

    @Value("${app.cache-expiry-seconds:60}")
    private long cacheExpirySeconds;

    @Value("${app.default-expiry-days:30}")
    private int defaultExpiryDays;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    // ── CREATE ────────────────────────────────────────────────────────────────

    @Transactional
    public String createShortUrl(ShortenRequest request, Authentication auth) {
        Long userId = resolveUserId(auth);

        int expiryDays = (request.getExpiryDays() != null) ? request.getExpiryDays() : defaultExpiryDays;
        LocalDateTime expiresAt = LocalDateTime.now().plusDays(expiryDays);

        String shortCode = generateUniqueShortCode();

        UrlEntity entity = UrlEntity.builder()
            .originalUrl(request.getOriginalUrl())
            .shortCode(shortCode)
            .userId(userId)
            .isPrivate(request.isPrivate())
            .clickCount(0)
            .expiresAt(expiresAt)
            .build();

        urlRepository.save(entity);

        // Cache it immediately
        redisTemplate.opsForValue().set(shortCode, request.getOriginalUrl(), cacheExpirySeconds, TimeUnit.SECONDS);

        log.info("Created short URL: {} → {}", shortCode, request.getOriginalUrl());
        return baseUrl + "/" + shortCode;
    }

    // ── REDIRECT ──────────────────────────────────────────────────────────────

    @Transactional
    public Optional<String> resolveAndTrack(String shortCode, Authentication auth) {
        // 1. Check Redis cache first
        String cached = redisTemplate.opsForValue().get(shortCode);
        if (cached != null) {
            incrementClickAsync(shortCode);
            return Optional.of(cached);
        }

        // 2. Cache miss — hit the DB
        Optional<UrlEntity> entityOpt = urlRepository.findByShortCode(shortCode);
        if (entityOpt.isEmpty()) return Optional.empty();

        UrlEntity entity = entityOpt.get();

        // 3. Check expiry
        if (entity.isExpired()) {
            log.info("Short URL {} has expired", shortCode);
            return Optional.empty();
        }

        // 4. Check private access
        if (entity.isPrivate()) {
            Long requestingUserId = resolveUserId(auth);
            if (requestingUserId == null || !requestingUserId.equals(entity.getUserId())) {
                throw new AccessDeniedException("This URL is private");
            }
        }

        // 5. Increment click count
        entity.setClickCount(entity.getClickCount() + 1);
        urlRepository.save(entity);

        // 6. Re-cache
        redisTemplate.opsForValue().set(shortCode, entity.getOriginalUrl(), cacheExpirySeconds, TimeUnit.SECONDS);

        return Optional.of(entity.getOriginalUrl());
    }

    // ── USER URLS ─────────────────────────────────────────────────────────────

    public List<UrlEntity> getUrlsForUser(Authentication auth) {
        Long userId = resolveUserId(auth);
        if (userId == null) return List.of();
        return urlRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    // ── ADMIN ─────────────────────────────────────────────────────────────────

    public List<UrlEntity> getAllUrls() {
        return urlRepository.findAll();
    }

    @Transactional
    public void deleteUrl(Long id, Authentication auth) {
        UrlEntity entity = urlRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("URL not found"));

        boolean isAdmin = auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        Long userId = resolveUserId(auth);
        if (!isAdmin && (entity.getUserId() == null || !entity.getUserId().equals(userId))) {
            throw new AccessDeniedException("You don't own this URL");
        }

        urlRepository.deleteById(id);
        redisTemplate.delete(entity.getShortCode());
        log.info("Deleted short URL: {}", entity.getShortCode());
    }

    // ── HELPERS ───────────────────────────────────────────────────────────────

    private String generateUniqueShortCode() {
        int maxRetries = 10;
        for (int i = 0; i < maxRetries; i++) {
            String code = base62Encoder.generateRandomCode(7);
            if (!urlRepository.existsByShortCode(code)) {
                return code;
            }
        }
        throw new RuntimeException("Failed to generate a unique short code after " + maxRetries + " attempts");
    }

    private Long resolveUserId(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || auth.getName().equals("anonymousUser")) return null;
        return userRepository.findByUsername(auth.getName())
            .map(u -> u.getId())
            .orElse(null);
    }

    private void incrementClickAsync(String shortCode) {
        // Fire-and-forget: update click count in DB for cached hits too
        urlRepository.findByShortCode(shortCode).ifPresent(entity -> {
            entity.setClickCount(entity.getClickCount() + 1);
            urlRepository.save(entity);
        });
    }
}
