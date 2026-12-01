
// Core API helper used by every service file.

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Convert query parameters into URL string
export function toQueryString(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      query.append(key, value);
    }
  });

  const str = query.toString();
  return str ? `?${str}` : "";
}

export async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch (err) {
    throw new Error(
      "Cannot connect to the server. Is the backend running?"
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    // A 401 from /auth/me during initial loading is normal
    // when the user is not logged in.
    const isAuthCheck = path === "/auth/me";

    const isLoginRequest = path.startsWith("/auth/login");

    if (response.status === 401 && !isAuthCheck && !isLoginRequest) {
      window.dispatchEvent(new Event("auth:expired"));
    }

    const error = new Error(
      result.message || "Something went wrong"
    );

    error.status = response.status;
    throw error;
  }

  return result;
}

export const get = (path) => request(path);

export const post = (path, data) =>
  request(path, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const put = (path, data) =>
  request(path, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const patch = (path, data) =>
  request(path, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const del = (path) =>
  request(path, {
    method: "DELETE",
  });

// Download CSV or other files
export async function downloadFile(path, filename) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
    });
  } catch (err) {
    throw new Error(
      "Cannot connect to the server. Is the backend running?"
    );
  }

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || "Download failed");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;

  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}
