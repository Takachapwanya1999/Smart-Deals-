export const officeAddress =
  "Corporate 66 Office Park, 269 Von Willich Avenue, Die Hoewes, Centurion, South Africa";

export function officeLinks(address: string, map?: string) {
  const destination = encodeURIComponent(address);
  const embedded =
    map && /^https:\/\/www\.google\.com\/maps\/embed\?/.test(map);
  return {
    embed: embedded
      ? map
      : "https://www.google.com/maps?q=" + destination + "&z=16&output=embed",
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=" + destination,
    location: !embedded && map?.startsWith("https://") ? map : undefined,
    waze:
      address === officeAddress
        ? "https://www.waze.com/live-map/directions/corporate-66-office-park-von-willich-ave-269-die-hoewes%2C-centurion?to=place.w.18482693.184826935.771222"
        : undefined,
  };
}
