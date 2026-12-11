import { Delaunay } from "d3-delaunay";
import intersect from "@turf/intersect";
import bbox from "@turf/bbox";
//import polygon from "@turf/polygon";
import { polygon, featureCollection } from "@turf/helpers";

/**
 * Extrahiert das Germany-Polygon aus Natural Earth
 */
/*
function getGermanyFeature(countriesGeoJSON) {

    let features = countriesGeoJSON.features;
    let germany = countriesGeoJSON.features.find(f => f.properties && f.properties.ADMIN === "Germany");

    const feature = countriesGeoJSON.features.find(f =>
        f.properties.ADMIN === "Germany" ||
        f.properties.NAME === "Germany" ||
        f.properties.NAME_EN === "Germany"
    );
    if (!feature) {
        throw new Error("Germany not found in countries GeoJSON");
    }
    return feature;
}
*/


function getGermanyFeature(countriesGeoJSON) {
    if (countriesGeoJSON.type !== "FeatureCollection") {
        throw new Error("Expected FeatureCollection");
    }

    const feature = countriesGeoJSON.features.find(f =>
        f.properties?.ADMIN === "Germany" ||
        f.properties?.NAME === "Germany" ||
        f.properties?.NAME_EN === "Germany"
    );

    if (!feature?.geometry) {
        throw new Error("Germany feature has no geometry");
    }

    return feature;
}


function getCountryFeature(countryname, countriesGeoJSON) {
    if (countriesGeoJSON.type !== "FeatureCollection") {
        throw new Error("Expected FeatureCollection");
    }

    const feature = countriesGeoJSON.features.find(f =>
        f.properties?.ADMIN === countryname ||
        f.properties?.NAME === countryname ||
        f.properties?.NAME_EN === countryname
    );

    if (!feature?.geometry) {
        throw new Error(countryname + ": feature has no geometry");
    }
    return feature;
}



function closeRing(coords) {
    const first = coords[0];
    const last = coords[coords.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
        coords.push(first);
    }
    return coords;
}

// Hilfsfunktion zur Isolation von Kolonien und Konzentration auf das Kernland
function polygonArea(coords) {
    let area = 0;
    for (let i = 0; i < coords.length - 1; i++) {
        const [x1, y1] = coords[i];
        const [x2, y2] = coords[i + 1];
        area += (x1 * y2 - x2 * y1);
    }
    return Math.abs(area / 2);
}

// Auswahl des Kernlands
function getMainlandPolygon(feature) {
    if (feature.geometry.type === "Polygon") {
        return feature.geometry.coordinates;
    }

    if (feature.geometry.type === "MultiPolygon") {
        let maxArea = 0;
        let mainPoly = null;

        for (const poly of feature.geometry.coordinates) {
            const outerRing = poly[0]; // nur Außenring
            const area = polygonArea(outerRing);

            if (area > maxArea) {
                maxArea = area;
                mainPoly = poly;
            }
        }
        feature.geometry.coordinates = [];
        feature.geometry.coordinates.push(mainPoly);
        //for (let i = feature.geometry.coordinates.length - 1; i >= 1; i--) {
        //    feature.geometry.coordinates[i].pop();
        //}
        return feature;
    }

    throw new Error("Unsupported geometry type");
}


/**
 * Hauptfunktion
 */
export function getVoronois(countryname, stations, countriesGeoJSON) {
    if (!stations?.length) return [];

    // --- Germany-Feature ---
    //const germany = getGermanyFeature(countriesGeoJSON);
    let countryMainland = null;
    const countryshape = getCountryFeature(countryname, countriesGeoJSON);
    // Kernland filtern für Länder mit Kolonien
    let criticalCountries = ["France", "Spain", "Portugal", "Netherlands", "Denmark", "UK"];
    if (criticalCountries.includes(countryname)) {
        countryMainland = getMainlandPolygon(countryshape);
        // → exakt das kontinentale Frankreich
    } else {
        countryMainland = countryshape;
    }

    // --- Bounding Box für Voronoi ---
    //const [minLonG, minLatG, maxLonG, maxLatG] = bbox(germany);
    const [minLon, minLat, maxLon, maxLat] = bbox(countryMainland);
    // --- Delaunay / Voronoi ---
    const delaunay = Delaunay.from(
        stations,
        s => s.lon,
        s => s.lat
    );

    const voronoi = delaunay.voronoi([
        minLon,
        minLat,
        maxLon,
        maxLat
    ]);

    // --- Zellen berechnen ---
    const results = [];

    stations.forEach((station, i) => {
        const cell = voronoi.cellPolygon(i);
        if (!cell) return;

        // d3 → turf Polygon
        //const cellPoly = polygon([cell]);
        // Absicherung Ringe schließen
        //const ring = closeRing(cell.map(c => [c[0], c[1]]));
        //const cellPoly = polygon([ring]);
        const ring = closeRing(cell.map(([x, y]) => [x, y]));
        if (ring.length < 4) {
            return;
        }

        const cellPoly = polygon([ring]);

        // Clipping auf Germany
        const clipped = intersect(
            featureCollection([cellPoly, countryMainland])
        );
        if (!clipped) return;

        results.push({
            stationId: station.stationkey ?? i,
            lon: station.lon,
            lat: station.lat,
            polygon: clipped.geometry
        });
    });

    return {
        meta: {
            country: countryname,
            bbox: [minLon, minLat, maxLon, maxLat],
            stationCount: stations.length,
            cellCount: results.length,
            method: "d3-delaunay + turf intersect",
            created: new Date().toISOString()
        },
        country: countryMainland,
        cells: results
    };
}
