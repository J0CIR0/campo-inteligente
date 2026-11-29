(() => {
  'use strict';

  const SCZ_CENTER = [-17.34, -63.12];
  const SCZ_DEFAULT_ZOOM = 9;

  class SantaCruzMapEngine {
    constructor({ containerId, offlineOverlayId, onSelectMunicipality, onSelectParcel, onPickCoordinates }) {
      this.containerId = containerId;
      this.offlineOverlayId = offlineOverlayId;
      this.onSelectMunicipality = onSelectMunicipality;
      this.onSelectParcel = onSelectParcel;
      this.onPickCoordinates = onPickCoordinates;

      this.map = null;
      this.baseLayers = {};
      this.activeBaseKey = 'satellite';
      this.labelsLayer = null;
      this.radarLayer = null;
      this.rainCellsGroup = null;
      this.radarEnabled = false;
      this.radarMeta = null;

      this.muniLayerGroup = null;
      this.parcelLayerGroup = null;
      this.riverLayerGroup = null;
      this.pickMarker = null;

      this.municipalities = [];
      this.parcels = [];
      this.selectedMuniSlug = 'all';
      this.selectedParcelId = null;
      this.isOffline = false;
      this.hasInitialFit = false;
      this.lang = 'es';
    }

    init() {
      const el = document.getElementById(this.containerId);
      if (!el || typeof window.L === 'undefined' || this.map) {
        return Boolean(this.map);
      }

      const L = window.L;
      this.map = L.map(el, {
        center: SCZ_CENTER,
        zoom: SCZ_DEFAULT_ZOOM,
        minZoom: 7,
        maxZoom: 17,
        zoomControl: false,
        attributionControl: true,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(this.map);

      this.baseLayers = {
        satellite: L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          { attribution: 'Esri World Imagery', maxZoom: 17, crossOrigin: true }
        ),
        osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 18,
        }),
        topo: L.tileLayer('https://a.tile.opentopomap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenTopoMap',
          maxZoom: 16,
        }),
      };

      this.labelsLayer = L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 17, opacity: 0.9 }
      );

      this.baseLayers.satellite.addTo(this.map);
      this.labelsLayer.addTo(this.map);

      this.riverLayerGroup = L.layerGroup().addTo(this.map);
      this.rainCellsGroup = L.layerGroup().addTo(this.map);
      this.parcelLayerGroup = L.layerGroup().addTo(this.map);
      this.muniLayerGroup = L.layerGroup().addTo(this.map);

      this.drawRivers();

      this.map.on('click', (ev) => {
        if (this.onPickCoordinates) {
          const lat = Number(ev.latlng.lat.toFixed(6));
          const lng = Number(ev.latlng.lng.toFixed(6));
          this.setPickedPin(lat, lng);
          this.onPickCoordinates(lat, lng);
        }
      });

      return true;
    }

    setLanguage(lang) {
      this.lang = lang === 'en' ? 'en' : 'es';
      this.renderLeafletMarkers();
      this.renderOfflineSvgFallback();
    }

    setBaseLayer(key) {
      if (!this.map || !this.baseLayers[key]) return;
      Object.values(this.baseLayers).forEach((layer) => {
        if (this.map.hasLayer(layer)) this.map.removeLayer(layer);
      });
      this.baseLayers[key].addTo(this.map);
      this.activeBaseKey = key;

      if (key === 'satellite') {
        if (!this.map.hasLayer(this.labelsLayer)) this.labelsLayer.addTo(this.map);
      } else if (this.map.hasLayer(this.labelsLayer)) {
        this.map.removeLayer(this.labelsLayer);
      }

      if (this.radarEnabled && this.radarLayer) {
        this.radarLayer.bringToFront();
      }
    }

    async toggleRadar(radarMeta) {
      if (!this.map || typeof window.L === 'undefined') return false;
      if (radarMeta) this.radarMeta = radarMeta;
      const legend = document.getElementById('sczRadarLegend');

      if (this.radarEnabled) {
        if (this.radarLayer && this.map.hasLayer(this.radarLayer)) {
          this.map.removeLayer(this.radarLayer);
        }
        this.rainCellsGroup?.clearLayers();
        legend?.classList.add('hidden');
        this.radarEnabled = false;
        return false;
      }

      if (!this.radarMeta?.available || !this.radarMeta?.tile_url) return false;

      if (this.radarLayer && this.map.hasLayer(this.radarLayer)) {
        this.map.removeLayer(this.radarLayer);
      }

      const L = window.L;
      this.radarLayer = L.tileLayer(this.radarMeta.tile_url, {
        maxNativeZoom: Number(this.radarMeta.max_native_zoom || 6),
        maxZoom: 18,
        opacity: 0.65,
        zIndex: 350,
        crossOrigin: true,
        attribution: `NASA GPM IMERG (${this.radarMeta.active_date || 'live'})`,
      });
      this.radarLayer.addTo(this.map);

      this.rainCellsGroup?.clearLayers();
      const cells = this.radarMeta.open_meteo_cells || [];
      const isEn = this.lang === 'en';
      cells.forEach((c) => {
        const lat = Number(c.latitude);
        const lon = Number(c.longitude);
        const mm24 = Number(c.rain_24h_mm || 0);
        const mm4 = Number(c.rain_4h_mm || 0);
        const prob4 = Number(c.rain_4h_prob || 0);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

        const color = mm24 >= 25 ? '#ef4444' : mm24 >= 12 ? '#f59e0b' : mm24 >= 5 ? '#3b82f6' : '#38bdf8';
        const radiusM = Math.max(9500, Math.min(26000, 9000 + mm24 * 850));

        L.circle([lat, lon], {
          radius: radiusM * 1.45,
          stroke: false,
          fillColor: color,
          fillOpacity: mm24 > 0.2 ? 0.18 : 0.08,
          interactive: false,
        }).addTo(this.rainCellsGroup);

        const core = L.circle([lat, lon], {
          radius: radiusM * 0.85,
          color,
          weight: 1.5,
          opacity: 0.85,
          fillColor: color,
          fillOpacity: mm24 > 0.2 ? 0.34 : 0.14,
        });
        core.bindTooltip(
          isEn
            ? `<strong>${c.name} — Live Rainfall (Open-Meteo)</strong><br>Now: <strong>${c.rain_now_mm} mm/h</strong> | Next 4h: <strong>${mm4} mm (${prob4}%)</strong><br>24h total: <strong>${mm24} mm</strong> | Clouds: ${c.cloud_cover_pct}%`
            : `<strong>${c.name} — Precipitación real (Open-Meteo)</strong><br>Ahora: <strong>${c.rain_now_mm} mm/h</strong> | Próx. 4 h: <strong>${mm4} mm (${prob4}%)</strong><br>Acumulado 24 h: <strong>${mm24} mm</strong> | Nubosidad: ${c.cloud_cover_pct}%`,
          { sticky: true, className: 'scz-map-tooltip' }
        );
        core.addTo(this.rainCellsGroup);
      });

      legend?.classList.remove('hidden');
      this.radarEnabled = true;
      return true;
    }

    setOfflineState(offline) {
      this.isOffline = Boolean(offline);
      const overlay = document.getElementById(this.offlineOverlayId);
      if (overlay) overlay.classList.toggle('hidden', !this.isOffline);
      if (!this.isOffline && this.map) {
        setTimeout(() => this.map.invalidateSize(), 120);
      }
    }

    drawRivers() {
      if (!this.riverLayerGroup || typeof window.L === 'undefined') return;
      const L = window.L;
      const rivers = window.SczData?.RIVER_PATHS || [];
      this.riverLayerGroup.clearLayers();
      rivers.forEach((river) => {
        const line = L.polyline(river.coords, {
          color: river.color,
          weight: 3,
          opacity: 0.8,
          dashArray: '6 5',
        });
        line.bindTooltip(river.name, { sticky: true, className: 'scz-map-tooltip' });
        line.addTo(this.riverLayerGroup);
      });
    }

    updateData({ municipalities = [], parcels = [], selectedMuniSlug = 'all', selectedParcelId = null }) {
      this.municipalities = municipalities;
      this.parcels = parcels;
      this.selectedMuniSlug = selectedMuniSlug;
      this.selectedParcelId = selectedParcelId;

      this.renderLeafletMarkers();
      this.renderOfflineSvgFallback();
      if (!this.hasInitialFit && this.municipalities.length && this.map) {
        this.hasInitialFit = true;
        this.fitAllMunicipalities(false);
      }
    }

    fitAllMunicipalities(animate = true) {
      if (!this.map || !this.municipalities.length || typeof window.L === 'undefined') return;
      const pts = this.municipalities
        .map((m) => [Number(m.latitude), Number(m.longitude)])
        .filter(([la, lo]) => Number.isFinite(la) && Number.isFinite(lo));
      if (!pts.length) return;
      const bounds = window.L.latLngBounds(pts);
      this.map.fitBounds(bounds, {
        paddingTopLeft: [80, 36],
        paddingBottomRight: [110, 36],
        maxZoom: 9,
        animate,
      });
    }

    renderLeafletMarkers() {
      if (!this.map || typeof window.L === 'undefined') return;
      const L = window.L;
      const isEn = this.lang === 'en';
      this.muniLayerGroup.clearLayers();
      this.parcelLayerGroup.clearLayers();

      this.parcels.forEach((p) => {
        const lat = Number(p.latitude);
        const lng = Number(p.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        const isSelected = Number(p.id) === Number(this.selectedParcelId);
        const ha = Math.max(10, Number(p.area_ha || 35));
        const sideDeg = Math.max(0.0045, Math.min(0.018, Math.sqrt(ha) * 0.0014));
        const bounds = [
          [lat - sideDeg * 0.6, lng - sideDeg * 0.85],
          [lat + sideDeg * 0.6, lng - sideDeg * 0.75],
          [lat + sideDeg * 0.55, lng + sideDeg * 0.85],
          [lat - sideDeg * 0.65, lng + sideDeg * 0.75],
        ];

        const stroke = isSelected ? '#ffffff' : p.crop === 'maiz' ? '#fbbf24' : '#c7df78';
        const fill = isSelected ? '#c7df78' : p.crop === 'maiz' ? '#d97706' : '#315d4b';

        const poly = L.polygon(bounds, {
          color: stroke,
          weight: isSelected ? 3 : 1.8,
          fillColor: fill,
          fillOpacity: isSelected ? 0.58 : 0.36,
        });

        poly.bindTooltip(
          `<strong>${p.name}</strong><br>${String(p.crop).toUpperCase()} · ${Number(p.area_ha).toFixed(0)} ha · ${p.phenology_stage}`,
          { className: 'scz-map-tooltip' }
        );
        poly.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          if (this.onSelectParcel) this.onSelectParcel(Number(p.id));
        });
        poly.addTo(this.parcelLayerGroup);
      });

      this.municipalities.forEach((m) => {
        const lat = Number(m.latitude);
        const lng = Number(m.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        const isSelected = this.selectedMuniSlug === m.slug;
        const wind = m.current_wind_kmh != null ? Number(m.current_wind_kmh) : null;
        const temp = m.current_temp_c != null ? Number(m.current_temp_c) : null;
        const statusCls = wind !== null && wind > 15 ? 'pin-danger' : m.flood_risk_level === 'alto' ? 'pin-warn' : 'pin-ok';
        const metricLine =
          temp !== null
            ? `${temp.toFixed(0)}° · ${wind.toFixed(0)} km/h`
            : `${m.parcel_count || 0} ${isEn ? 'lots' : 'lotes'}`;

        const icon = L.divIcon({
          className: 'scz-div-icon-wrap',
          html: `<div class="scz-map-pin ${statusCls} ${isSelected ? 'is-selected' : ''}" data-muni-pin="${m.slug}">
                   <span class="pin-dot"></span>
                   <span class="pin-name">${m.name}</span>
                   <span class="pin-meta">${metricLine}</span>
                 </div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([lat, lng], { icon, keyboard: true });
        const flowTxt =
          m.river_flood?.current_discharge_m3s != null
            ? `<br>${isEn ? 'Flow' : 'Caudal'} ${m.river_basin}: <strong>${m.river_flood.current_discharge_m3s} m³/s</strong>`
            : '';
        marker.bindTooltip(`<strong>${m.name}</strong> (${isEn && m.zone_en ? m.zone_en : m.zone})${flowTxt}`, {
          direction: 'top',
          offset: [0, -14],
          className: 'scz-map-tooltip',
        });
        marker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          if (this.onSelectMunicipality) this.onSelectMunicipality(m.slug);
        });
        marker.addTo(this.muniLayerGroup);
      });
    }

    focusMunicipality(slug) {
      if (!this.map) return;
      if (slug === 'all') {
        this.fitAllMunicipalities(true);
        return;
      }
      const m = this.municipalities.find((x) => x.slug === slug);
      if (m) this.map.flyTo([Number(m.latitude), Number(m.longitude)], 11, { duration: 0.6 });
    }

    focusParcel(parcel) {
      if (!this.map || !parcel) return;
      const lat = Number(parcel.latitude);
      const lng = Number(parcel.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        this.map.flyTo([lat, lng], 12, { duration: 0.65 });
      }
    }

    setPickedPin(lat, lng) {
      if (!this.map || typeof window.L === 'undefined') return;
      if (this.pickMarker && this.map.hasLayer(this.pickMarker)) {
        this.map.removeLayer(this.pickMarker);
      }
      this.pickMarker = window.L.circleMarker([lat, lng], {
        radius: 7,
        color: '#0d1714',
        weight: 2.5,
        fillColor: '#c7df78',
        fillOpacity: 1,
      })
        .bindTooltip(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`, { permanent: false })
        .addTo(this.map);
    }

    invalidateSize() {
      if (this.map) setTimeout(() => this.map.invalidateSize(), 100);
    }

    renderOfflineSvgFallback() {
      const layer = document.getElementById('sczMapNodes');
      if (!layer || !this.municipalities.length) return;
      layer.innerHTML = '';

      this.municipalities.forEach((m) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `muni-node ${this.selectedMuniSlug === m.slug ? 'selected' : ''}`);
        g.setAttribute('data-muni-slug', m.slug);
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', m.name);

        const x = Number(m.svg_x || 250);
        const y = Number(m.svg_y || 200);
        const wind = m.current_wind_kmh != null ? Number(m.current_wind_kmh) : null;
        const temp = m.current_temp_c != null ? Number(m.current_temp_c) : null;
        const coreColor = wind !== null && wind > 15 ? '#ff8a7a' : m.flood_risk_level === 'alto' ? '#fbbf24' : '#c7df78';

        const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ring.setAttribute('cx', String(x));
        ring.setAttribute('cy', String(y));
        ring.setAttribute('r', '17');
        ring.setAttribute('fill', 'rgba(199,223,120,0.08)');
        ring.setAttribute('stroke', coreColor);
        ring.setAttribute('stroke-width', '1.4');
        ring.setAttribute('stroke-dasharray', '3 2');

        const core = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        core.setAttribute('cx', String(x));
        core.setAttribute('cy', String(y));
        core.setAttribute('r', '8');
        core.setAttribute('fill', coreColor);
        core.setAttribute('stroke', '#0d1714');
        core.setAttribute('stroke-width', '2');

        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('class', 'muni-label');
        label.setAttribute('x', String(x));
        label.setAttribute('y', String(y - 16));
        label.setAttribute('text-anchor', 'middle');
        label.textContent = m.name;

        const tag = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        tag.setAttribute('class', 'muni-temp-tag');
        tag.setAttribute('x', String(x));
        tag.setAttribute('y', String(y + 27));
        tag.setAttribute('text-anchor', 'middle');
        tag.textContent =
          temp !== null
            ? `${temp.toFixed(0)}°C · ${wind.toFixed(0)} km/h`
            : `${m.parcel_count || 0} ${this.lang === 'en' ? 'lots' : 'lotes'}`;

        g.append(ring, core, label, tag);
        g.addEventListener('click', () => {
          if (this.onSelectMunicipality) this.onSelectMunicipality(m.slug);
        });
        layer.appendChild(g);
      });
    }
  }

  window.SczMapEngine = SantaCruzMapEngine;
})();
