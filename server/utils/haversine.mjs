// Haversine formula for calculating distance between two latitude/longitude points (in kilometers)
// Reference: https://en.wikipedia.org/wiki/Haversine_formula
export function haversineDistance(lat1, lon1, lat2, lon2) {
  // Radius of the Earth in kilometers
  const R = 6371;

  // Helper function to convert degrees to radians
  const toRad = (deg) => deg * Math.PI / 180;

  // Differences in latitude and longitude (in radians)
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  // Apply the Haversine formula
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Return the distance in kilometers
  return R * c;
}
