package com.sliencean.aesthetics.dto;

import com.sliencean.aesthetics.entity.BuildingImage;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(requiredProperties = {"url", "alt", "author", "license", "sourceUrl"})
public record ImageResponse(String url, String alt, String author, String license, String sourceUrl) {

    static ImageResponse from(BuildingImage i) {
        return new ImageResponse(i.url(), i.alt(), i.author(), i.license(), i.sourceUrl());
    }
}
