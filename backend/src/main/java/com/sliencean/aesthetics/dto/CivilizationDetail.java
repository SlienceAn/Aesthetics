package com.sliencean.aesthetics.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.sliencean.aesthetics.entity.Civilization;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(requiredProperties = {
    "slug", "name", "nameEn", "bonuses", "uniqueUnits", "uniqueTechs", "buildings"
})
@JsonInclude(JsonInclude.Include.NON_NULL)
public record CivilizationDetail(
        String slug,
        String name,
        String nameEn,
        String summary,
        String emblem,
        String focus,
        String region,
        String wonder,
        List<String> bonuses,
        String teamBonus,
        List<UniqueUnitResponse> uniqueUnits,
        List<UniqueTechResponse> uniqueTechs,
        List<BuildingResponse> buildings) {

    public static CivilizationDetail from(Civilization c, List<BuildingResponse> buildings) {
        return new CivilizationDetail(
                c.getSlug(),
                c.getName(),
                c.getNameEn(),
                c.getSummary(),
                c.getEmblem(),
                c.getFocus(),
                c.getRegion(),
                c.getWonder(),
                List.copyOf(c.getBonuses()),
                c.getTeamBonus(),
                c.getUniqueUnits().stream().map(UniqueUnitResponse::from).toList(),
                c.getUniqueTechs().stream().map(UniqueTechResponse::from).toList(),
                buildings);
    }
}
