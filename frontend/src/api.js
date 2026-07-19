const BASE_URL = import.meta.env.VITE_API_URL || "/api";

function getToken() {
  return localStorage.getItem("kunnafoni_token");
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const resp = await fetch(BASE_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || "Une erreur est survenue.");
  }
  return data;
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload, auth: false }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload, auth: false }),
  me: () => request("/auth/me"),

  listCourses: () => request("/courses", { auth: false }),
  getCourse: (id) => request(`/courses/${id}`, { auth: false }),
  getCourseVideos: (id) => request(`/courses/${id}/videos`),
  getStreamInfo: (videoId) => request(`/courses/videos/${videoId}/stream-info`),

  createCourse: (payload) => request("/courses", { method: "POST", body: payload }),
  updateCourse: (id, payload) => request(`/courses/${id}`, { method: "PUT", body: payload }),
  deleteCourse: (id) => request(`/courses/${id}`, { method: "DELETE" }),
  adminListVideos: (courseId) => request(`/courses/${courseId}/videos/admin`),
  addVideoUrl: (courseId, payload) =>
    request(`/courses/${courseId}/videos/url`, { method: "POST", body: payload }),
  deleteVideo: (videoId) => request(`/courses/videos/${videoId}`, { method: "DELETE" }),
  listSubscribers: (courseId) => request(`/courses/${courseId}/subscribers`),

  initiatePayment: (courseId) =>
    request("/payments/orange-money/initiate", { method: "POST", body: { courseId } }),
  checkPaymentStatus: (orderId) => request(`/payments/orange-money/status/${orderId}`),
  mySubscriptions: () => request("/payments/my-subscriptions"),
};

export async function uploadVideoFile(courseId, formData) {
  const token = getToken();
  const resp = await fetch(`${BASE_URL}/courses/${courseId}/videos/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data.error || "Échec de l'envoi du fichier.");
  return data;
}

export { getToken };
