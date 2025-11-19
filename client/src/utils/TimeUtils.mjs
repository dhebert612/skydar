/**
 * Returns a new Date shifted forward or backward by a number of hours.
 *
 * @function adjustTimeByHours
 *
 * @param {Date|string|number} date
 *   A Date object or any value accepted by the Date constructor.
 *
 * @param {number} hours
 *   Number of hours to add (negative to subtract).
 *
 * @returns {Date}
 *   A new Date object representing the adjusted time.
 *
 * @example
 * adjustTimeByHours(new Date(), 2);  // adds 2 hours
 * adjustTimeByHours("2025-01-01T00:00:00Z", -5); // subtracts 5 hours
 */
export function adjustTimeByHours(date, hours) {
  const newDate = new Date(date);
  newDate.setHours(newDate.getHours() + hours);
  return newDate;
}

/**
 * Converts a Date to an ISO 8601 string.
 *
 * @function toISODate
 *
 * @param {Date} date - The date to convert.
 * @returns {string} ISO formatted string (e.g. `"2025-11-18T19:42:10.123Z"`).
 *
 * @example
 * toISODate(new Date());
 */
export function toISODate(date) {
  return date.toISOString();
}

/**
 * Gets the current time as an ISO 8601 string.
 *
 * @function getCurrentTimeISO
 *
 * @returns {string}
 *   Current UTC timestamp in ISO format.
 *
 * @example
 * getCurrentTimeISO();
 * // → "2025-11-18T19:45:00.555Z"
 */
export function getCurrentTimeISO() {
  return new Date().toISOString();
}
