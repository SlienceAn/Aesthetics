package com.sliencean.aesthetics.dto;

import com.sliencean.aesthetics.entity.Civilization;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(requiredProperties = {"slug", "name", "nameEn", "summary", "buildings"})
public record CivilizationDetail(
        String slug, String name, String nameEn, String summary, List<BuildingResponse> buildings) {

    public static CivilizationDetail from(Civilization c, List<BuildingResponse> buildings) {
        return new CivilizationDetail(c.getSlug(), c.getName(), c.getNameEn(), c.getSummary(), buildings);
    }
}
