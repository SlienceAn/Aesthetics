package com.sliencean.aesthetics.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.sliencean.aesthetics.entity.Civilization;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.stream.Stream;

@Schema(requiredProperties = {"slug", "name", "nameEn", "uniqueUnitNames"})
@JsonInclude(JsonInclude.Include.NON_NULL)
public record CivilizationSummary(
        String slug,
        String name,
        String nameEn,
        String emblem,
        String focus,
        String region,
        String wonder,
        @Schema(description = "特殊單位的中英文名稱，供搜尋用") List<String> uniqueUnitNames) {

    public static CivilizationSummary from(Civilization c) {
        return new CivilizationSummary(
                c.getSlug(),
                c.getName(),
                c.getNameEn(),
                c.getEmblem(),
                c.getFocus(),
                c.getRegion(),
                c.getWonder(),
                c.getUniqueUnits().stream().flatMap(u -> Stream.of(u.name(), u.nameEn())).toList());
    }
}
