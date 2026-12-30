package com.sliencean.aesthetics.dto;

import com.sliencean.aesthetics.entity.Civilization;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(requiredProperties = {"slug", "name", "nameEn", "summary"})
public record CivilizationSummary(String slug, String name, String nameEn, String summary) {

    public static CivilizationSummary from(Civilization c) {
        return new CivilizationSummary(c.getSlug(), c.getName(), c.getNameEn(), c.getSummary());
    }
}
