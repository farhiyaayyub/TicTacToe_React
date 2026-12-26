let lastId = 0;

export function createToast(message, type = "info") {
  lastId += 1;
  return { id: lastId, message, type };
}
