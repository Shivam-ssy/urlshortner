package com.cwp.shorturl.controller;

import com.cwp.shorturl.service.UrlService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UrlService urlService;

    @GetMapping("/urls")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUrls() {
        return ResponseEntity.ok(urlService.getAllUrls());
    }
}
