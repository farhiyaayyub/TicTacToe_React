import { ERRORS } from "../constants/text.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

const STATUS_MESSAGES = Object.freeze({
  400: ERRORS.BAD_REQUEST,
  404: ERRORS.NOT_FOUND,
  409: ERRORS.CONFLICT,
  500: ERRORS.SERVER_ERROR,
});

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// Every error from the web service has the body {"msg": "...", "errors": ["..."]}.
function toErrorMessage(status, data) {
  if (!data || !data.msg) {
    return STATUS_MESSAGES[status] || ERRORS.UNEXPECTED;
  }
  const reason = Array.isArray(data.errors) && data.errors.length > 0 ? ` ${data.errors[0]}` : "";
  return `${data.msg}${reason}`;
}

// Never throws: returns { ok, status, data, msg } so every screen can show the error in the UI.
export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      headers: { Accept: "application/json", ...options.headers },
    });
  } catch {
    return { ok: false, status: 0, data: null, msg: ERRORS.SERVER_DOWN };
  }
  const data = await readJson(response);
  if (!response.ok) {
    return { ok: false, status: response.status, data, msg: toErrorMessage(response.status, data) };
  }
  return { ok: true, status: response.status, data, msg: data && data.msg ? data.msg : "" };
}

export function postJson(body) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}
