CREATE TABLE civilization (
    slug    VARCHAR(100) PRIMARY KEY,
    name    VARCHAR(200) NOT NULL,
    name_en VARCHAR(200) NOT NULL,
    summary TEXT         NOT NULL
);

CREATE TABLE building (
    slug              VARCHAR(100) PRIMARY KEY,
    civilization_slug VARCHAR(100) NOT NULL REFERENCES civilization (slug),
    name              VARCHAR(200) NOT NULL,
    name_en           VARCHAR(200) NOT NULL,
    type              VARCHAR(50)  NOT NULL,
    location          VARCHAR(200) NOT NULL,
    period            VARCHAR(200) NOT NULL,
    summary           TEXT         NOT NULL,
    wikidata_id       VARCHAR(20)
);

CREATE INDEX idx_building_civilization ON building (civilization_slug);
CREATE INDEX idx_building_type ON building (type);

CREATE TABLE building_image (
    building_slug VARCHAR(100) NOT NULL REFERENCES building (slug),
    position      INTEGER      NOT NULL,
    url           TEXT         NOT NULL,
    alt           TEXT         NOT NULL,
    author        TEXT         NOT NULL,
    license       TEXT         NOT NULL,
    source_url    TEXT         NOT NULL,
    PRIMARY KEY (building_slug, position)
);
