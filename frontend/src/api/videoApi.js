// src/api/videoApi.js
import axiosInstance from "./axiosInstance";

export const videoApi = {
  getAll:  ()      => axiosInstance.get("/api/video"),
  stream:  (id)    => axiosInstance.get(`/api/video/stream/${id}`),
  upload:  (form)  => axiosInstance.post("/api/video/upload", form),
  edit:    (id, d) => axiosInstance.put(`/api/video/edit/${id}`, d),
  delete:  (id)    => axiosInstance.delete(`/api/video/delete/${id}`),

  
  createPaymentOrder: (amount) =>
    axiosInstance.post("/api/subscription/paymentOrder", { amount }),

  verifyPayment: (data) =>
    axiosInstance.post("/api/subscription/verifyOrder", data),

  getSubscriptionStatus: () =>
    axiosInstance.get("/api/subscription/status"),

  getAiStatus: (id) =>
    axiosInstance.get(`/api/video/${id}/ai/status`),

  indexAi: (id, force = false) =>
    axiosInstance.post(`/api/video/${id}/ai/index`, { force }),

  askAi: (id, question, conversationId) =>
    axiosInstance.post(`/api/video/${id}/ai/chat`, {
      question,
      conversation_id: conversationId,
    }),

  aiFrameUrl: (id, frameId) =>
    `${axiosInstance.defaults.baseURL}/api/video/${id}/ai/frames/${frameId}.jpg`,

  fetchAiFrame: (id, frameId) =>
    axiosInstance.get(`/api/video/${id}/ai/frames/${frameId}.jpg`, {
      responseType: "blob",
    }),
};