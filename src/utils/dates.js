function twoDigits(value) {
  return String(value).padStart(2, "0");
}

// The web service expects datesave as yyyy-MM-dd HH:mm:ss.
export function formatDateTime(date) {
  const day = `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
  const time = `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}:${twoDigits(date.getSeconds())}`;
  return `${day} ${time}`;
}

export function sortByDateSave(moves) {
  return [...moves].sort((a, b) => String(a.datesave).localeCompare(String(b.datesave)));
}
