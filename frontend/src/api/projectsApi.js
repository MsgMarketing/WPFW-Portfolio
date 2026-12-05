import { apiFetch } from './client';

export function getProjects(signal) {
  return apiFetch('/api/projects', { signal });
}

export function getProjectById(id, signal) {
  return apiFetch(`/api/projects/${id}`, { signal });
}

export function createProject(dto) {
  return apiFetch('/api/projects', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function updateProject(id, dto) {
  return apiFetch(`/api/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

export function deleteProject(id) {
  return apiFetch(`/api/projects/${id}`, {
    method: 'DELETE',
  });
}
