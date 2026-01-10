const BASE_URL = import.meta.env.VITE_API_URL
console.log(BASE_URL);

export async function apiRequest(endpoint, options = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  // console.log(response);
  
  if (!response.ok) {
    const errorData = await response.text()
    throw new Error(errorData || "Something went wrong")
  }

  if (response.status === 204) return {}

  // Check content type
  const contentType = response.headers.get("content-type")
  if (contentType && contentType.includes("application/json")) {
    return response.json()
  } else {
    return response.text()
  }
}
