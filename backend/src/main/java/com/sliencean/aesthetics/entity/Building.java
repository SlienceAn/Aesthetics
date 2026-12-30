package com.sliencean.aesthetics.entity;

import jakarta.persistence.CollectionTable;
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
public class Building {

    @Id
    private String slug;
    private String civilizationSlug;
    private String name;
    private String nameEn;
    private String type;
    private String location;
    private String period;
    private String summary;
    private String wikidataId;

    @ElementCollection
    @CollectionTable(name = "building_image", joinColumns = @JoinColumn(name = "building_slug"))
    @OrderColumn(name = "position")
    @BatchSize(size = 100)
    private List<BuildingImage> images = new ArrayList<>();

    protected Building() {
    }

    public String getSlug() {
        return slug;
    }

    public String getCivilizationSlug() {
        return civilizationSlug;
    }

    public String getName() {
        return name;
    }

    public String getNameEn() {
        return nameEn;
    }

    public String getType() {
        return type;
    }

    public String getLocation() {
        return location;
    }

    public String getPeriod() {
        return period;
    }

    public String getSummary() {
        return summary;
    }

    public String getWikidataId() {
        return wikidataId;
    }

    public List<BuildingImage> getImages() {
        return images;
    }
}
