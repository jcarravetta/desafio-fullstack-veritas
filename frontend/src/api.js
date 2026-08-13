const API_URL = "http://localhost:8080";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    let message = "Ocorreu um erro na API.";
    try {
      const data = await response.json();
      message = data.error || message;
    } catch {
      // resposta sem JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getTasks: () => request("/tasks"),
  createTask: (task) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify(task)
    }),
  updateTask: (id, task) =>
    request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(task)
    }),
  deleteTask: (id) =>
    request(`/tasks/${id}`, {
      method: "DELETE"
    })
};
