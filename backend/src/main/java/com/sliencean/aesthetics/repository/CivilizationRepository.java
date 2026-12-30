package com.sliencean.aesthetics.repository;

import com.sliencean.aesthetics.entity.Civilization;
import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.Repository;

public interface CivilizationRepository extends Repository<Civilization, String> {

    List<Civilization> findAllByOrderByNameEn();

    Optional<Civilization> findById(String slug);
}
