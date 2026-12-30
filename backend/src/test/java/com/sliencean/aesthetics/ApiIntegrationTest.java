package com.sliencean.aesthetics;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** 需要 PostgreSQL（docker compose up -d db）。每個測試結束後會 rollback，不影響既有資料。 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ApiIntegrationTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcTemplate jdbc;

    @BeforeEach
    void insertData() {
        jdbc.update("INSERT INTO civilization VALUES ('test-civ', '測試', 'Test', '摘要')");
        jdbc.update("INSERT INTO civilization_bonus VALUES ('test-civ', 0, '加成一'), ('test-civ', 1, '加成二')");
        jdbc.update("INSERT INTO unique_unit VALUES ('test-civ', 0, '單位', 'Unit', '說明', '/aoe2/units/1.png')");
        jdbc.update("INSERT INTO unique_tech VALUES ('test-civ', 0, '科技', 'Tech', '說明')");
        insertBuilding("test-abbey", "test-type");
        insertBuilding("test-castle", "test-other");
        insertImage(0, "https://example.com/first.jpg");
        insertImage(1, "https://example.com/second.jpg");
    }

    @Test
    void listsCivilizations() throws Exception {
        mvc.perform(get("/api/civilizations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.slug == 'test-civ')].name").value("測試"))
                .andExpect(jsonPath("$[?(@.slug == 'test-civ')].uniqueUnitNames[*]").value(contains("單位", "Unit")));
    }

    @Test
    void returnsCivilizationWithBuildingsAndOrderedImages() throws Exception {
        mvc.perform(get("/api/civilizations/test-civ"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.buildings.length()").value(2))
                .andExpect(jsonPath("$.buildings[0].slug").value("test-abbey"))
                .andExpect(jsonPath("$.buildings[0].images[0].url").value("https://example.com/first.jpg"))
                .andExpect(jsonPath("$.buildings[0].images[1].url").value("https://example.com/second.jpg"));
    }

    @Test
    void returnsCivilizationGameData() throws Exception {
        mvc.perform(get("/api/civilizations/test-civ"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bonuses[0]").value("加成一"))
                .andExpect(jsonPath("$.bonuses[1]").value("加成二"))
                .andExpect(jsonPath("$.uniqueUnits[0].icon").value("/aoe2/units/1.png"))
                .andExpect(jsonPath("$.uniqueTechs[0].name").value("科技"))
                .andExpect(jsonPath("$.focus").doesNotExist());
    }

    @Test
    void returns404ForUnknownCivilization() throws Exception {
        mvc.perform(get("/api/civilizations/does-not-exist")).andExpect(status().isNotFound());
    }

    @Test
    void filtersBuildingsByType() throws Exception {
        mvc.perform(get("/api/buildings").param("type", "test-type"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].slug").value("test-abbey"));
    }

    private void insertBuilding(String slug, String type) {
        jdbc.update(
                "INSERT INTO building VALUES (?, 'test-civ', '建築', ?, ?, '地點', '年代', '摘要', NULL)",
                slug, slug, type);
    }

    private void insertImage(int position, String url) {
        jdbc.update(
                "INSERT INTO building_image VALUES ('test-abbey', ?, ?, '說明', '作者', 'CC0', 'https://example.com')",
                position, url);
    }
}
