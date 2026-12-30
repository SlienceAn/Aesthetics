package com.sliencean.aesthetics.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.sliencean.aesthetics.entity.Civilization;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(requiredProperties = {"slug", "name", "nameEn"})
@JsonInclude(JsonInclude.Include.NON_NULL)
public record CivilizationSummary(
        String slug, String name, String nameEn, String summary, String emblem, String focus) {

    public static CivilizationSummary from(Civilization c) {
        return new CivilizationSummary(
                c.getSlug(), c.getName(), c.getNameEn(), c.getSummary(), c.getEmblem(), c.getFocus());
    }
}
