ALTER TABLE civilization ALTER COLUMN summary DROP NOT NULL;
ALTER TABLE civilization ADD COLUMN emblem TEXT;
ALTER TABLE civilization ADD COLUMN focus TEXT;
ALTER TABLE civilization ADD COLUMN team_bonus TEXT;

CREATE TABLE civilization_bonus (
    civilization_slug VARCHAR(100) NOT NULL REFERENCES civilization (slug),
    position          INTEGER      NOT NULL,
    text              TEXT         NOT NULL,
    PRIMARY KEY (civilization_slug, position)
);

CREATE TABLE unique_unit (
    civilization_slug VARCHAR(100) NOT NULL REFERENCES civilization (slug),
    position          INTEGER      NOT NULL,
    name              TEXT         NOT NULL,
    name_en           TEXT         NOT NULL,
    description       TEXT         NOT NULL,
    icon              TEXT         NOT NULL,
    PRIMARY KEY (civilization_slug, position)
);

CREATE TABLE unique_tech (
    civilization_slug VARCHAR(100) NOT NULL REFERENCES civilization (slug),
    position          INTEGER      NOT NULL,
    name              TEXT         NOT NULL,
    name_en           TEXT         NOT NULL,
    description       TEXT         NOT NULL,
    PRIMARY KEY (civilization_slug, position)
);
