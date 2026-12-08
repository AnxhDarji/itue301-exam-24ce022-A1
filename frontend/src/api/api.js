const API_BASE_URL = "http://localhost:7001/api/v1";

async function request(path, { method = "GET", body, token } = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error(
      "Cannot connect to the MediSlot API. Make sure the backend is running on port 7001.",
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(
      data.message || `The request failed with status ${response.status}.`,
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  get(path, token) {
    return request(path, { method: "GET", token });
  },
  post(path, body, token) {
    return request(path, { method: "POST", body, token });
  },
  patch(path, body, token) {
    return request(path, { method: "PATCH", body, token });
  },
};
