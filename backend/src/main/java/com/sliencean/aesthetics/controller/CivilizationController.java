package com.sliencean.aesthetics.controller;

import com.sliencean.aesthetics.dto.CivilizationDetail;
import com.sliencean.aesthetics.dto.CivilizationSummary;
import com.sliencean.aesthetics.service.CivilizationService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/civilizations")
class CivilizationController {

    private final CivilizationService service;

    CivilizationController(CivilizationService service) {
        this.service = service;
    }

    @GetMapping
    List<CivilizationSummary> list() {
        return service.list();
    }

    @GetMapping("/{slug}")
    CivilizationDetail get(@PathVariable String slug) {
        return service.find(slug).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
