package com.sliencean.aesthetics.entity;

import jakarta.persistence.Embeddable;

@Embeddable
public record UniqueUnit(String name, String nameEn, String description, String icon) {
}
