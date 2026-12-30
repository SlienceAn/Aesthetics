package com.sliencean.aesthetics.service;

import com.sliencean.aesthetics.dto.BuildingResponse;
import com.sliencean.aesthetics.repository.BuildingRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BuildingService {

    private final BuildingRepository buildings;

    BuildingService(BuildingRepository buildings) {
        this.buildings = buildings;
    }

    /** type 為 null 時回傳全部建築。 */
    public List<BuildingResponse> list(String type) {
        var found = type == null
                ? buildings.findAllByOrderByNameEn()
                : buildings.findByTypeOrderByNameEn(type);
        return found.stream().map(BuildingResponse::from).toList();
    }
}
