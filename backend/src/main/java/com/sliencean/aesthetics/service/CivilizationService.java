package com.sliencean.aesthetics.service;

import com.sliencean.aesthetics.dto.BuildingResponse;
import com.sliencean.aesthetics.dto.CivilizationDetail;
import com.sliencean.aesthetics.dto.CivilizationSummary;
import com.sliencean.aesthetics.repository.BuildingRepository;
import com.sliencean.aesthetics.repository.CivilizationRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CivilizationService {

    private final CivilizationRepository civilizations;
    private final BuildingRepository buildings;

    CivilizationService(CivilizationRepository civilizations, BuildingRepository buildings) {
        this.civilizations = civilizations;
        this.buildings = buildings;
    }

    public List<CivilizationSummary> list() {
        return civilizations.findAllByOrderByNameEn().stream().map(CivilizationSummary::from).toList();
    }

    public Optional<CivilizationDetail> find(String slug) {
        return civilizations.findById(slug).map(c -> CivilizationDetail.from(
                c,
                buildings.findByCivilizationSlugOrderByNameEn(slug).stream()
                        .map(BuildingResponse::from)
                        .toList()));
    }
}
