package com.sliencean.aesthetics.dto;

import com.sliencean.aesthetics.entity.UniqueUnit;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(requiredProperties = {"name", "nameEn", "description", "icon"})
public record UniqueUnitResponse(String name, String nameEn, String description, String icon) {

    static UniqueUnitResponse from(UniqueUnit u) {
        return new UniqueUnitResponse(u.name(), u.nameEn(), u.description(), u.icon());
    }
}
