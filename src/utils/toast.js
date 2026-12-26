let lastId = 0;

// Every toast gets a new id, so the same message shown twice still appears again.
export function createToast(message, type = "info") {
  lastId += 1;
  return { id: lastId, message, type };
}
