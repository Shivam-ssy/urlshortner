package com.cwp.shorturl.controller;

import com.cwp.shorturl.dto.ShortenRequest;
import com.cwp.shorturl.service.UrlService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Map;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
public class UrlController {

    private final UrlService urlService;

    // Create a short URL (authenticated users only)
    @PostMapping("/api/urls")
    public ResponseEntity<?> shorten(@Valid @RequestBody ShortenRequest request, Authentication auth) {
        String shortUrl = urlService.createShortUrl(request, auth);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("shortUrl", shortUrl));
    }

    // Redirect — public (but private URLs require auth)
    @GetMapping("/{shortCode}")
    public ResponseEntity<Void> redirect(@PathVariable String shortCode, Authentication auth) {
        Optional<String> original = urlService.resolveAndTrack(shortCode, auth);
        if (original.isEmpty()) {
            return ResponseEntity.status(HttpStatus.GONE).build(); // 410 = expired or not found
        }
        return ResponseEntity.status(HttpStatus.FOUND)
            .location(URI.create(original.get()))
            .build();
    }

    // List current user's URLs
    @GetMapping("/api/urls/me")
    public ResponseEntity<?> myUrls(Authentication auth) {
        return ResponseEntity.ok(urlService.getUrlsForUser(auth));
    }

    // Delete a URL (owner or admin)
    @DeleteMapping("/api/urls/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, Authentication auth) {
        urlService.deleteUrl(id, auth);
        return ResponseEntity.ok(Map.of("message", "Deleted successfully"));
    }
}
