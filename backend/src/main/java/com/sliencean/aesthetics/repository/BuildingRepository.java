package com.sliencean.aesthetics.repository;

import com.sliencean.aesthetics.entity.Building;
import java.util.List;
import org.springframework.data.repository.Repository;

public interface BuildingRepository extends Repository<Building, String> {

    List<Building> findAllByOrderByNameEn();

    List<Building> findByTypeOrderByNameEn(String type);

    List<Building> findByCivilizationSlugOrderByNameEn(String civilizationSlug);
}
