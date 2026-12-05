import { apiFetch } from './client';

export function getBlogposts(signal) {
  return apiFetch('/api/blogposts', { signal });
}

export function getBlogpostById(id, signal) {
  return apiFetch(`/api/blogposts/${id}`, { signal });
}

export function createBlogpost(dto) {
  return apiFetch('/api/blogposts', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function updateBlogpost(id, dto) {
  return apiFetch(`/api/blogposts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

export function deleteBlogpost(id) {
  return apiFetch(`/api/blogposts/${id}`, {
    method: 'DELETE',
  });
}
