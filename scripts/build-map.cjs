const fs = require("node:fs");
const sharp = require("sharp");
const world = JSON.parse(
  fs.readFileSync("public/assets/world-land.json", "utf8"),
);
const point = ([longitude, latitude]) =>
  [(longitude + 180) * 2, (90 - latitude) * 2]
    .map((n) => n.toFixed(1))
    .join(" ");
const paths = world.features.flatMap(({ geometry }) => {
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.map((polygon) =>
    polygon.map((ring) => "M" + ring.map(point).join("L") + "Z").join(""),
  );
});
const map =
  '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360"><g fill="#1c3763" stroke="#35527c" stroke-width=".7" fill-rule="evenodd">' +
  paths.map((path) => '<path d="' + path + '"/>').join("") +
  "</g></svg>";
sharp(Buffer.from(map), { density: 144 })
  .webp({ quality: 86 })
  .toFile("public/assets/world-map.webp")
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
