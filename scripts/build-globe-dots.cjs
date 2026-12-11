const fs = require("node:fs");

const world = JSON.parse(
  fs.readFileSync("public/assets/world-land.json", "utf8"),
);

function inRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const crosses = yi > lat !== yj > lat;
    if (crosses && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function onLand(lon, lat, feature) {
  if (!feature.bbox) return false;
  const [minLon, minLat, maxLon, maxLat] = feature.bbox;
  if (lon < minLon || lon > maxLon || lat < minLat || lat > maxLat) {
    return false;
  }

  const geometry = feature.geometry;
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(
    ([outer, ...holes]) =>
      inRing(lon, lat, outer) && !holes.some((hole) => inRing(lon, lat, hole)),
  );
}

const spacing = 1.8;
const dots = [];
let row = 0;
for (let lat = -58; lat <= 80; lat += spacing) {
  const latRad = (lat * Math.PI) / 180;
  const count = Math.max(1, Math.round((360 * Math.cos(latRad)) / spacing));
  const lonStep = 360 / count;
  const offset = row % 2 ? lonStep / 2 : 0;
  for (let i = 0; i < count; i += 1) {
    const lon = -180 + i * lonStep + offset;
    if (world.features.some((feature) => onLand(lon, lat, feature))) {
      dots.push([Math.round(lon * 10), Math.round(lat * 10)]);
    }
  }
  row += 1;
}

fs.writeFileSync("public/assets/globe-dots.json", JSON.stringify(dots));

const mapWidth = 720;
const mapHeight = 360;
const minMapLat = -58;
const maxMapLat = 80;
const mapProject = (lonTenths, latTenths) => ({
  x: ((lonTenths / 10 + 180) / 360) * mapWidth,
  y: ((maxMapLat - latTenths / 10) / (maxMapLat - minMapLat)) * mapHeight,
});
const flatLandDots = dots
  .map(([lon, lat]) => {
    const point = mapProject(lon, lat);
    const latitude = (lat / 10) * (Math.PI / 180);
    const opacity = (0.42 + Math.cos(latitude) * 0.4).toFixed(2);
    return `<circle cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="1.08" fill="#071d49" fill-opacity="${opacity}"/>`;
  })
  .join("");
const flatRoutes = [
  [-105, 35, -15, 48],
  [-105, 35, 25, -20],
  [-15, 48, 25, -20],
]
  .map(([lonA, latA, lonB, latB]) => {
    const a = mapProject(lonA * 10, latA * 10);
    const b = mapProject(lonB * 10, latB * 10);
    const controlX = (a.x + b.x) / 2;
    const controlY = Math.min(a.y, b.y) - 34;
    return `<path d="M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${controlX.toFixed(1)},${controlY.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}" fill="none" stroke="#0057a8" stroke-opacity=".38" stroke-width="1.25"/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="2.8" fill="#d4af37"/><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="2.8" fill="#d4af37"/>`;
  })
  .join("");
const mapPoster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mapWidth} ${mapHeight}" role="presentation">${flatLandDots}${flatRoutes}</svg>`;
fs.writeFileSync("public/assets/world-map.svg", mapPoster);

const size = 600;
const center = size / 2;
const radius = 280;
const rotation = -0.16;
const project = (lonTenths, latTenths) => {
  const lon = ((lonTenths / 10 + (rotation * 180) / Math.PI) * Math.PI) / 180;
  const lat = ((latTenths / 10) * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return {
    x: center + cosLat * Math.sin(lon) * radius * 0.97,
    y: center - Math.sin(lat) * radius * 0.97,
    z: cosLat * Math.cos(lon),
  };
};
const landDots = dots
  .map(([lon, lat]) => {
    const point = project(lon, lat);
    if (point.z <= 0.012) return "";
    return `<circle cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="${point.z > 0.72 ? 1.05 : 0.78}" fill="#071d49" fill-opacity="${(0.28 + point.z * 0.66).toFixed(2)}"/>`;
  })
  .join("");
const arcs = [
  [-105, 35, -15, 48],
  [-105, 35, 25, -20],
  [-15, 48, 25, -20],
]
  .map(([lonA, latA, lonB, latB]) => {
    const a = project(lonA * 10, latA * 10);
    const b = project(lonB * 10, latB * 10);
    if (a.z <= 0 || b.z <= 0) return "";
    return `<path d="M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${((a.x + b.x) / 2).toFixed(1)},${(Math.min(a.y, b.y) - radius * 0.23).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}" fill="none" stroke="#0057a8" stroke-opacity=".55" stroke-width="1.05"/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="3.1" fill="#d4af37"/><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="3.1" fill="#d4af37"/>`;
  })
  .join("");
const poster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="presentation"><defs><radialGradient id="globe" cx="42%" cy="38%" r="68%"><stop offset="0" stop-color="#f4f8fc"/><stop offset=".72" stop-color="#dceaf5"/><stop offset=".94" stop-color="#9bbbd4"/><stop offset="1" stop-color="#0057a8" stop-opacity=".16"/></radialGradient><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="17"/></filter></defs><circle cx="${center}" cy="${center}" r="${radius + 7}" fill="#0057a8" opacity=".13" filter="url(#glow)"/><circle cx="${center}" cy="${center}" r="${radius}" fill="url(#globe)" stroke="#0057a8" stroke-opacity=".35" stroke-width="1.1"/>${arcs}${landDots}<circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="#0057a8" stroke-opacity=".45" stroke-width="1.1"/></svg>`;
fs.writeFileSync("public/assets/globe-poster.svg", poster);
console.log(`Wrote ${dots.length} land dots from Natural Earth.`);
console.log("Wrote the initial globe poster.");
console.log("Wrote the dotted route map poster.");
