package com.sliencean.aesthetics.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.sliencean.aesthetics.entity.Building;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(requiredProperties = {
    "slug", "civilizationSlug", "name", "nameEn", "type", "location", "period", "summary", "images"
})
@JsonInclude(JsonInclude.Include.NON_NULL)
public record BuildingResponse(
        String slug,
        String civilizationSlug,
        String name,
        String nameEn,
        String type,
        String location,
        String period,
        String summary,
        String wikidataId,
        List<ImageResponse> images) {

    public static BuildingResponse from(Building b) {
        return new BuildingResponse(
                b.getSlug(),
                b.getCivilizationSlug(),
                b.getName(),
                b.getNameEn(),
                b.getType(),
                b.getLocation(),
                b.getPeriod(),
                b.getSummary(),
                b.getWikidataId(),
                b.getImages().stream().map(ImageResponse::from).toList());
    }
}
