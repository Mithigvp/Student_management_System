// Calls for the logged-in user (profile, notifications) and the student portal
import { request, put, patch, toQueryString } from "./api.js";

export const getProfile = () => request("/me/profile");
export const updateProfile = (data) => put("/me/profile", data);

export const getStudentDashboard = () => request("/me/dashboard");
export const getAcademicDetails = () => request("/me/academic");
export const getMyAnnouncements = (params) => request(`/me/announcements${toQueryString(params)}`);

export const getNotifications = (params) => request(`/notifications${toQueryString(params)}`);
export const getUnreadCount = () => request("/notifications/unread-count");
export const markNotificationRead = (id) => patch(`/notifications/${id}/read`, {});
export const markAllNotificationsRead = () => patch("/notifications/read-all", {});
