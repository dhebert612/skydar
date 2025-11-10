export function adjustTimeByHours(date, hours) {
  const newDate = new Date(date);
  newDate.setHours(newDate.getHours() + hours);
  return newDate;
}

export function toISODate(date) {
  return date.toISOString();
}

export function getCurrentTimeISO() {
  return new Date().toISOString();
}
