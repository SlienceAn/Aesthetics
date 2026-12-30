package com.sliencean.aesthetics.entity;

import jakarta.persistence.Embeddable;

@Embeddable
public record BuildingImage(String url, String alt, String author, String license, String sourceUrl) {
}
