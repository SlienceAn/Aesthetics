package com.sliencean.aesthetics.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.BatchSize;

/** 唯讀：資料由 scripts 的 import-to-db 寫入。 */
@Entity
public class Civilization {

    @Id
    private String slug;
    private String name;
    private String nameEn;
    private String summary;
    private String emblem;
    private String focus;
    private String teamBonus;
    private String region;
    private String wonder;

    @ElementCollection
    @CollectionTable(name = "civilization_bonus", joinColumns = @JoinColumn(name = "civilization_slug"))
    @OrderColumn(name = "position")
    @Column(name = "text")
    private List<String> bonuses = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "unique_unit", joinColumns = @JoinColumn(name = "civilization_slug"))
    @OrderColumn(name = "position")
    @BatchSize(size = 100)
    private List<UniqueUnit> uniqueUnits = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "unique_tech", joinColumns = @JoinColumn(name = "civilization_slug"))
    @OrderColumn(name = "position")
    private List<UniqueTech> uniqueTechs = new ArrayList<>();

    protected Civilization() {
    }

    public String getSlug() {
        return slug;
    }

    public String getName() {
        return name;
    }

    public String getNameEn() {
        return nameEn;
    }

    public String getSummary() {
        return summary;
    }

    public String getEmblem() {
        return emblem;
    }

    public String getFocus() {
        return focus;
    }

    public String getTeamBonus() {
        return teamBonus;
    }

    public String getRegion() {
        return region;
    }

    public String getWonder() {
        return wonder;
    }

    public List<String> getBonuses() {
        return bonuses;
    }

    public List<UniqueUnit> getUniqueUnits() {
        return uniqueUnits;
    }

    public List<UniqueTech> getUniqueTechs() {
        return uniqueTechs;
    }
}
