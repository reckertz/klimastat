export function voronoi(options = {}) {
    const cfg = {
        interval: 500, maxRadius: 30, heightRatio: 0.8,
        reference: [1950, 1979], backgroundLabel: 'Temperatur',
        backgroundUnit: '°C', outerLabel: 'Niederschlag', outerUnit: 'mm',
        innerLabel: 'Schnee', innerUnit: 'mm', ...options
    };
    let projection = null;
    let yearChangeHook = null;
    let stations = [], cells = [], root, canvas, ctx, controls, observer;
    let width = 0, height = 0, requestedWidth, timer = null, index = 0;
    let years = [], bg = {}, inner = {}, outer = {}, means = {};
    let mode = 'absolute', scales = {}, interval = cfg.interval;
    const valid = v => typeof v === 'number' && Number.isFinite(v);
    const read = (obj, key, i) => {
        const v = obj?.[key]?.[i];
        return v == null || (typeof v === 'string' && !v.trim()) ? null :
            (typeof v === 'number' || typeof v === 'string') && valid(Number(v)) ? Number(v) : null;
    };
    const el = (tag, text) => { const e = document.createElement(tag); if (text != null) e.textContent = text; return e; };
    function createVoronoi(stationcontrol, divContainer, w) {
        destroy();
        const host = typeof divContainer === 'string' ? document.getElementById(divContainer) : divContainer?.jquery ? divContainer[0] : divContainer;
        if (!host) throw new Error('Voronoi: Container fehlt');
        stations = Object.entries(stationcontrol).map(([key, s]) => ({ key, name: s.stationname ?? key, lat: Number(s.latitude), lon: Number(s.longitude) }));
        if (!stations.length || stations.some(s => !valid(s.lat) || !valid(s.lon) || Math.abs(s.lat) > 90 || Math.abs(s.lon) > 180)) throw new Error('Voronoi: ungültige Stationskoordinaten');
        if (new Set(stations.map(s => `${s.lat},${s.lon}`)).size !== stations.length) throw new Error('Voronoi: identische Stationskoordinaten');
        requestedWidth = Number(w) > 0 ? Number(w) : null;
        root = el('div'); root.style.cssText = 'width:100%;box-sizing:border-box;font:14px system-ui,sans-serif;';
        canvas = el('canvas'); canvas.style.cssText = 'display:block;width:100%;border:1px solid #aaa;box-sizing:border-box;';
        root.append(canvas); host.append(root); ctx = canvas.getContext('2d');
        resize();
        if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(resize); observer.observe(root); }
        return api;
    }
    function resize() {
        if (!root) return;
        const available = root.clientWidth || requestedWidth || 320;
        const w = Math.max(1, Math.min(available, requestedWidth || available));
        const h = Math.max(160, Math.round(w * cfg.heightRatio));
        if (w === width && h === height) return;
        width = w; height = h;
        const dpr = window.devicePixelRatio || 1;
        canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
        geometry(); draw();
    }
    // Area centroid of the clipped polygon (canvas coordinates).
    function polygonCentroid(poly, fallback) {
        let area2 = 0, cx = 0, cy = 0;
        for (let i = 0; i < poly.length; i++) {
            const [x0, y0] = poly[i];
            const [x1, y1] = poly[(i + 1) % poly.length];
            const cross = x0 * y1 - x1 * y0;
            area2 += cross;
            cx += (x0 + x1) * cross;
            cy += (y0 + y1) * cross;
        }
        return Math.abs(area2) > 1e-8
            ? { x: cx / (3 * area2), y: cy / (3 * area2) }
            : { x: fallback.x, y: fallback.y };
    }
    function geometry() {
        const lat0 = stations.reduce((a, s) => a + s.lat, 0) / stations.length;
        const lon0 = stations[0].lon;
        const factor = Math.max(1e-8, Math.cos(lat0 * Math.PI / 180));
        const pts = stations.map(s => ({ x: (((s.lon - lon0 + 540) % 360) - 180) * factor, y: -(s.lat - lat0) }));
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
        const pad = Math.min(cfg.maxRadius + 8, width / 4, height / 4);
        const scale = Math.min((width - 2 * pad) / Math.max(xmax - xmin, 1e-8), (height - 2 * pad) / Math.max(ymax - ymin, 1e-8));
        projection = {
            lat0, lon0, factor, scale, centerX: (xmin + xmax) / 2,
            centerY: (ymin + ymax) / 2, width, height
        };
        stations.forEach((s, i) => { s.x = width / 2 + (pts[i].x - (xmin + xmax) / 2) * scale; s.y = height / 2 + (pts[i].y - (ymin + ymax) / 2) * scale; });
        cells = stations.map((s, i) => {
            let poly = [[0, 0], [width, 0], [width, height], [0, height]];
            stations.forEach((t, j) => {
                if (i === j) return;
                const a = 2 * (t.x - s.x), b = 2 * (t.y - s.y), c = t.x * t.x + t.y * t.y - s.x * s.x - s.y * s.y;
                const next = [];
                poly.forEach((p, k) => {
                    const q = poly[(k + 1) % poly.length], f = a * p[0] + b * p[1] - c, g = a * q[0] + b * q[1] - c;
                    if (f <= 0) next.push(p);
                    if ((f <= 0) !== (g <= 0)) { const u = f / (f - g); next.push([p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]); }
                }); poly = next;
            });
            s.centroid = polygonCentroid(poly, s);
            return poly;
        });
    }
    // Inverse of the exact local projection used by geometry().
    // Longitudes remain unwrapped relative to lon0 for contiguous regional maps.
    function toGeo(x, y) {
        const p = projection;
        return [p.lat0 - (p.centerY + (y - p.height / 2) / p.scale),
        p.lon0 + (p.centerX + (x - p.width / 2) / p.scale) / p.factor];
    }
    function getBoundingBox() {
        if (!projection) return null;
        const [north, west] = toGeo(0, 0);
        const [south, east] = toGeo(width, height);
        return { west, east, south, north };
    }
    // Leaflet order: [latitude, longitude]. Rings are open.
    function getPolygons() {
        if (!projection) return {};
        return Object.fromEntries(stations.map((s, i) => [s.key, {
            stationkey: s.key, stationname: s.name,
            station: toGeo(s.x, s.y),
            centroid: toGeo(s.centroid.x, s.centroid.y),
            polygon: cells[i].map(([x, y]) => toGeo(x, y))
        }]));
    }
    // GeoJSON order: [longitude, latitude]. Exterior rings closed, CCW.
    function getGeoJSON() {
        const features = Object.values(getPolygons()).filter(p => p.polygon.length >= 3).map(p => {
            const swap = ([lat, lon]) => [lon, lat];
            const ring = p.polygon.map(swap).reverse();
            ring.push([...ring[0]]);
            return {
                type: 'Feature', properties: {
                    stationkey: p.stationkey,
                    stationname: p.stationname, station: swap(p.station),
                    centroid: swap(p.centroid)
                }, geometry: { type: 'Polygon', coordinates: [ring] }
            };
        });
        return { type: 'FeatureCollection', features };
    }
    function configData(backgroundData, innerCircleData, outerCircleData, yearArray) {
        pause(); bg = backgroundData || {}; inner = innerCircleData || {}; outer = outerCircleData || {};
        const n = Math.max(0, ...[bg, inner, outer].flatMap(o => Object.values(o).map(a => a?.length || 0)));
        years = yearArray ? Array.from(yearArray, Number) : Array.from({ length: n }, (_, i) => 1950 + i);
        if (years.some(y => !Number.isInteger(y)) || new Set(years).size !== years.length) throw new Error('Voronoi: ungültiges yearArray');
        index = 0; means = {};
        for (const s of stations) { const v = years.map((y, i) => y >= cfg.reference[0] && y <= cfg.reference[1] ? read(bg, s.key, i) : null).filter(valid); means[s.key] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
        calculateScales(); sync(); draw(); return api;
    }
    function backgroundValue(s, i) { const v = read(bg, s.key, i); return mode === 'absolute' ? v : valid(v) && valid(means[s.key]) ? v - means[s.key] : null; }
    function calculateScales() {
        const values = stations.flatMap(s => years.map((_, i) => backgroundValue(s, i))).filter(valid);
        let min = values.length ? Math.min(...values) : 0, max = values.length ? Math.max(...values) : 1;
        if (mode === 'anomaly') { max = Math.max(Math.abs(min), Math.abs(max), 0.01); min = -max; }
        else if (min === max) { min -= 0.5; max += 0.5; }
        const maximum = o => Math.max(0, ...stations.flatMap(s => years.map((_, i) => read(o, s.key, i))).filter(valid));
        scales = { min, max, inner: maximum(inner), outer: maximum(outer) };
    }
    const colorStops = [[49, 105, 175], [245, 245, 225], [190, 48, 38]];
    const missingColor = '#b5b5b5';
    const rgb = a => `rgb(${a.join(',')})`;
    function color(v) {
        if (!valid(v) || !valid(scales.min) || !valid(scales.max)) return missingColor;
        const t = Math.max(0, Math.min(1, (v - scales.min) / (scales.max - scales.min)));
        const i = t < 0.5 ? 0 : 1, u = t * 2 - i;
        return rgb(colorStops[i].map((x, j) => Math.round(x + (colorStops[i + 1][j] - x) * u)));
    }
    function getColor(value) { return color(read({ v: [value] }, 'v', 0)); }
    function getColorScale() {
        if (!years.length || !valid(scales.min) || !valid(scales.max)) return null;
        const { min, max } = scales;
        return {
            mode, label: cfg.backgroundLabel, unit: cfg.backgroundUnit, min, max,
            reference: [...cfg.reference], missingColor, interpolation: 'rgb',
            stops: colorStops.map((c, i) => ({ offset: i / 2, value: min + (max - min) * i / 2, color: rgb(c) }))
        };
    }
    function getColorPalette(steps = 10) {
        if (!Number.isInteger(steps) || steps < 1 || steps > 4096) throw new RangeError('Voronoi: steps muss zwischen 1 und 4096 liegen');
        const scale = getColorScale(); if (!scale) return [];
        const { min, max } = scale;
        return Array.from({ length: steps }, (_, i) => {
            const from = min + (max - min) * i / steps, to = min + (max - min) * (i + 1) / steps;
            const value = (from + to) / 2;
            return { from, to, value, color: color(value) };
        });
    }
    function radius(v, max) { return valid(v) && v > 0 && max > 0 ? Math.min(cfg.maxRadius, width / 4, height / 4) * Math.sqrt(v / max) : 0; }
    function draw() {
        if (!ctx) return; ctx.clearRect(0, 0, width, height);
        cells.forEach((p, i) => { if (!p.length) return; ctx.beginPath(); p.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = color(backgroundValue(stations[i], index)); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); });
        function circles(data, max, fill, stroke) { stations.forEach(s => { const r = radius(read(data, s.key, index), max); if (!r) return; ctx.beginPath(); ctx.arc(s.centroid.x, s.centroid.y, r, 0, 2 * Math.PI); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }); }
        circles(outer, scales.outer, 'rgba(24,105,190,0.75)', '#15528c');
        circles(inner, scales.inner, 'rgba(255,255,255,0.82)', '#8795a0');
        stations.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, 2 * Math.PI); ctx.fillStyle = '#222'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); });
        sync();
    }
    function sync() { if (!controls) return; controls.year.textContent = years[index] ?? '–'; controls.slider.max = Math.max(0, years.length - 1); controls.slider.value = index; const playLabel = timer !== null ? 'Ⅱ Pause' : index > 0 && index < years.length - 1 ? '▶ Weiter' : '▶ Start'; controls.play.textContent = playLabel; controls.play.setAttribute('aria-label', playLabel); controls.mode.value = mode; controls.legend.textContent = Number.isFinite(scales.min) ? `${cfg.backgroundLabel}: ${scales.min.toFixed(1)} bis ${scales.max.toFixed(1)} ${cfg.backgroundUnit} | Blau: ${cfg.outerLabel}, max. ${scales.outer} ${cfg.outerUnit} | Weiß: ${cfg.innerLabel}, max. ${scales.inner} ${cfg.innerUnit}` : ''; }
    function showVoronoi() {
        if (!root) throw new Error('Zuerst createVoronoi aufrufen');
        if (controls) { draw(); return api; }
        const bar = el('div'); bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0;';
        const button = (text, label, fn) => { const b = el('button', text); b.type = 'button'; b.setAttribute('aria-label', label); b.style.cssText = 'min-width:36px;min-height:36px;cursor:pointer;'; b.onclick = fn; bar.append(b); return b; };
        button('⏮', 'Erstes Jahr', () => { pause(); showIndex(0); }); button('◀', 'Vorheriges Jahr', () => { pause(); showIndex(index - 1); });
        const play = button('▶ Start', 'Start', () => timer === null ? startVoronoiAnimation() : pause()); play.style.minWidth = '100px';
        button('↺ Reset', 'Zurück zum ersten Jahr', () => { pause(); showIndex(0); }); button('▶|', 'Nächstes Jahr', () => { pause(); showIndex(index + 1); }); button('⏭', 'Letztes Jahr', () => { pause(); showIndex(years.length - 1); });
        const year = el('strong'); year.style.fontSize = '20px'; bar.append(year);
        const slider = el('input'); slider.type = 'range'; slider.min = 0; slider.step = 1; slider.style.cssText = 'flex:1 1 100%;width:100%'; slider.setAttribute('aria-label', 'Jahr'); slider.oninput = () => { pause(); showIndex(Number(slider.value)); }; bar.append(slider);
        const select = (items, label, fn) => { const s = el('select'); s.setAttribute('aria-label', label); items.forEach(([v, t]) => { const o = el('option', t); o.value = v; s.append(o); }); s.onchange = () => fn(s.value); bar.append(s); return s; };
        const modeSelect = select([['absolute', 'Absolut'], ['anomaly', 'Abweichung']], 'Temperaturmodus', setMode);
        const speed = select([[250, '250 ms/Jahr'], [500, '500 ms/Jahr'], [1000, '1 s/Jahr'], [2000, '2 s/Jahr']], 'Geschwindigkeit', v => setIntervalMs(Number(v))); speed.value = String(interval);
        const legend = el('div'); legend.style.cssText = 'font-size:12px;line-height:1.5;'; root.append(bar, legend);
        controls = { bar, year, slider, play, mode: modeSelect, legend }; draw(); return api;
    }
    function getYear() { return years[index] ?? null; }
    function onYearChange(callback) {
        if (callback != null && typeof callback !== 'function') throw new TypeError('Voronoi: callback muss eine Funktion sein');
        yearChangeHook = callback ?? null;
        return api;
    }
    function showIndex(i, notify = true) {
        if (!years.length) return;
        const previousYear = getYear();
        index = Math.max(0, Math.min(years.length - 1, i));
        draw();
        const year = getYear();
        if (notify && year !== previousYear && yearChangeHook) {
            try { yearChangeHook(year, previousYear); }
            catch (error) { console.error('Voronoi: onYearChange', error); }
        }
    }
    function setYear(y, notify = true) {
        const i = years.indexOf(Number(y));
        if (i >= 0) showIndex(i, notify);
        return api;
    }
    function showYear(y) { return setYear(y); }
    function pause() { if (timer !== null) { clearInterval(timer); timer = null; } sync(); return api; }
    function startVoronoiAnimation() { if (!root || !years.length || timer !== null) return api; if (index === years.length - 1) showIndex(0); timer = setInterval(() => { if (index >= years.length - 1) { pause(); return; } showIndex(index + 1); if (index === years.length - 1) pause(); }, interval); sync(); return api; }
    function setIntervalMs(ms) { if (!valid(ms) || ms < 50) return api; const running = timer !== null; pause(); interval = ms; if (running) startVoronoiAnimation(); return api; }
    function setMode(m) { if (!['absolute', 'anomaly'].includes(m)) return api; mode = m; calculateScales(); draw(); return api; }
    function destroy() { pause(); yearChangeHook = null; observer?.disconnect(); observer = null; root?.remove(); root = canvas = ctx = controls = null; width = height = 0; stations = []; cells = []; projection = null; years = []; bg = {}; inner = {}; outer = {}; means = {}; scales = {}; index = 0; return api; }
    const api = { createVoronoi, configData, showVoronoi, startVoronoiAnimation, pause, showYear, setYear, getYear, onYearChange, setMode, setInterval: setIntervalMs, getBoundingBox, getPolygons, getGeoJSON, getColorScale, getColorPalette, getColor, destroy };
    return api;
}
