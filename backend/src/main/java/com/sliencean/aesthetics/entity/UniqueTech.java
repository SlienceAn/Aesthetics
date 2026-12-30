package com.sliencean.aesthetics.entity;

import jakarta.persistence.Embeddable;

@Embeddable
public record UniqueTech(String name, String nameEn, String description) {
}
