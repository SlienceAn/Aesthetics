package com.sliencean.aesthetics.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/** 唯讀：資料由 scripts 的 import-to-db 寫入。 */
@Entity
public class Civilization {

    @Id
    private String slug;
    private String name;
    private String nameEn;
    private String summary;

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
}
