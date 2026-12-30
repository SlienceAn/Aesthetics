package com.sliencean.aesthetics.controller;

import com.sliencean.aesthetics.dto.BuildingResponse;
import com.sliencean.aesthetics.service.BuildingService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/buildings")
class BuildingController {

    private final BuildingService service;

    BuildingController(BuildingService service) {
        this.service = service;
    }

    @GetMapping
    List<BuildingResponse> list(@RequestParam(required = false) String type) {
        return service.list(type);
    }
}
