import { GAME_ID_NAMESPACE } from "../constants/game.js";

const UUID_BYTES = 16;
const GROUPS = [8, 4, 4, 4, 12];

function uuidToBytes(uuid) {
  const hex = uuid.replaceAll("-", "");
  return Uint8Array.from({ length: UUID_BYTES }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16));
}

function bytesToUuid(bytes) {
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  let start = 0;
  return GROUPS.map((length) => {
    const group = hex.slice(start, start + length);
    start += length;
    return group;
  }).join("-");
}

// A UUID version 5 made from the round key, so both players save to the same gameid without
// asking the server, and the same room and round always give the same gameid.
export async function gameIdFor(key) {
  const name = new TextEncoder().encode(key);
  const namespace = uuidToBytes(GAME_ID_NAMESPACE);
  const data = new Uint8Array(namespace.length + name.length);
  data.set(namespace);
  data.set(name, namespace.length);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-1", data)).slice(0, UUID_BYTES);
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  return bytesToUuid(hash);
}
