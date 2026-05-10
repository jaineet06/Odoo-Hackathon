import api from "@/lib/api.js";

function data(res) {
  return res.data?.data ?? res.data;
}

export async function getPosts(params) {
  const res = await api.get("/community/posts", { params });
  return data(res);
}

export async function getPost(id) {
  const res = await api.get(`/community/posts/${id}`);
  return data(res);
}

export async function createPost(body) {
  const res = await api.post("/community/posts", body);
  return data(res);
}

export async function updatePost(id, body) {
  const res = await api.put(`/community/posts/${id}`, body);
  return data(res);
}

export async function deletePost(id) {
  const res = await api.delete(`/community/posts/${id}`);
  return data(res);
}

export async function togglePostLike(id) {
  const res = await api.post(`/community/posts/${id}/like`);
  return data(res);
}

export async function getComments(postId) {
  const res = await api.get(`/community/posts/${postId}/comments`);
  return data(res);
}

export async function createComment(postId, body) {
  const res = await api.post(`/community/posts/${postId}/comments`, body);
  return data(res);
}

export async function updateComment(id, content) {
  const res = await api.put(`/community/comments/${id}`, { content });
  return data(res);
}

export async function deleteComment(id) {
  const res = await api.delete(`/community/comments/${id}`);
  return data(res);
}

export async function toggleCommentLike(id) {
  const res = await api.post(`/community/comments/${id}/like`);
  return data(res);
}

export async function toggleFollow(userId) {
  const res = await api.post(`/community/follow/${userId}`);
  return data(res);
}

export async function getUserCommunityProfile(userId) {
  const res = await api.get(`/community/users/${userId}/profile`);
  return data(res);
}

export async function getCommunityFollowers(userId, params) {
  const res = await api.get(`/community/users/${userId}/followers`, { params });
  return data(res);
}

export async function getCommunityFollowing(userId, params) {
  const res = await api.get(`/community/users/${userId}/following`, { params });
  return data(res);
}

export async function searchTags(q) {
  const res = await api.get("/community/tags", { params: { search: q || "" } });
  return data(res);
}

export async function getTrending() {
  const res = await api.get("/community/trending");
  return data(res);
}
