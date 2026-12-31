(() => {
  const data = document.getElementById("map-data");
  if (!data || !window.L) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bounds = L.latLngBounds(JSON.parse(data.dataset.bounds));
  const maxZoom = Number(data.dataset.maxZoom);

  const map = L.map("map", {
    scrollWheelZoom: false, // so scrolling the page doesn't get trapped in the map
    zoomAnimation: !reduceMotion,
    fadeAnimation: !reduceMotion,
    markerZoomAnimation: !reduceMotion,
  }).fitBounds(bounds);

  L.tileLayer(data.dataset.tiles, { attribution: data.dataset.attribution, maxZoom }).addTo(map);

  // Single-click panning, so dragging is never required (WCAG 2.5.7)
  const PanControl = L.Control.extend({
    options: { position: "topright" },
    onAdd() {
      const box = L.DomUtil.create("div", "leaflet-bar pan-control");
      [["north", "↑", [0, -120]], ["west", "←", [-120, 0]], ["east", "→", [120, 0]], ["south", "↓", [0, 120]]]
        .forEach(([name, arrow, offset]) => {
          const button = L.DomUtil.create("button", `pan-${name}`, box);
          button.type = "button";
          button.textContent = arrow;
          button.setAttribute("aria-label", `Move map ${name}`);
          button.addEventListener("click", () => map.panBy(offset, { animate: !reduceMotion }));
        });
      L.DomEvent.disableClickPropagation(box);
      return box;
    },
  });
  map.addControl(new PanControl());

  const cluster = L.markerClusterGroup({
    showCoverageOnHover: false,
    maxClusterRadius: 70, // wide enough that date pins don't cover each other
    animate: !reduceMotion,
    iconCreateFunction: (group) => {
      const count = group.getChildCount();
      return L.divIcon({
        className: "trip-cluster",
        // Sighted visitors see the number; screen readers hear the full sentence
        html: `<span aria-hidden="true">${count}</span><span class="visually-hidden">${count} trips close together. Select to zoom in.</span>`,
        iconSize: [44, 44],
      });
    },
  });

  const markers = new Map();
  const route = [];

  data.querySelectorAll("a").forEach((link) => {
    const { index, lat, lng, title, date, day, year, place } = link.dataset;
    const position = [Number(lat), Number(lng)];
    const marker = L.marker(position, {
      icon: L.divIcon({
        className: "trip-pin",
        html: `<span aria-hidden="true">${day}<br>${year}</span>`,
        iconSize: [64, 44],
        popupAnchor: [0, -22],
      }),
      title: `${title}, ${date}`,
    });
    // The label starts with the visible text so voice control users can say it
    marker.on("add", () => marker.getElement().setAttribute("aria-label", `${day} ${year}: ${title}`));

    const popup = document.createElement("div");
    const anchor = document.createElement("a");
    anchor.href = link.getAttribute("href");
    anchor.textContent = title;
    const heading = document.createElement("strong");
    heading.append(anchor);
    const details = document.createElement("p");
    details.textContent = `${date} · ${place}`;
    popup.append(heading, details);
    marker.bindPopup(popup);

    cluster.addLayer(marker);
    markers.set(index, marker);
    route.push(position);
  });

  if (data.dataset.route === "true" && route.length > 1) {
    L.polyline(route, { className: "trip-route", interactive: false }).addTo(map);
  }
  map.addLayer(cluster);

  const reset = document.getElementById("map-reset");
  reset.hidden = false;
  reset.addEventListener("click", () => {
    map.closePopup();
    map.fitBounds(bounds);
  });

  document.querySelectorAll(".show-on-map").forEach((button) => {
    const marker = markers.get(button.dataset.trip);
    if (!marker) return;
    button.hidden = false;
    button.addEventListener("click", () => {
      document.getElementById("map").scrollIntoView({ block: "center" });
      cluster.zoomToShowLayer(marker, () => {
        map.panTo(marker.getLatLng(), { animate: false });
        marker.openPopup();
        marker.getElement()?.focus({ preventScroll: true });
      });
    });
  });
})();
