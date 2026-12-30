package com.sliencean.aesthetics.dto;

import com.sliencean.aesthetics.entity.UniqueTech;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(requiredProperties = {"name", "nameEn", "description"})
public record UniqueTechResponse(String name, String nameEn, String description) {

    static UniqueTechResponse from(UniqueTech u) {
        return new UniqueTechResponse(u.name(), u.nameEn(), u.description());
    }
}
