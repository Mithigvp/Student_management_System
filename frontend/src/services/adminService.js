// Admin-only API calls (the backend checks the admin role on every one of them)
import { request, post, put, patch, del, toQueryString } from "./api.js";

// Dashboard / reports / logs / users
export const getAdminStats = () => request("/admin/stats");
export const getReports = () => request("/admin/reports");
export const getActivityLogs = (params) => request(`/admin/activity${toQueryString(params)}`);
export const getUsers = (params) => request(`/admin/users${toQueryString(params)}`);
export const setUserStatus = (id, isActive) => patch(`/admin/users/${id}/status`, { isActive });

// Courses
export const getCourses = (params) => request(`/courses${toQueryString(params)}`);
export const getCourse = (id) => request(`/courses/${id}`);
export const createCourse = (data) => post("/courses", data);
export const updateCourse = (id, data) => put(`/courses/${id}`, data);
export const deleteCourse = (id) => del(`/courses/${id}`);
export const assignStudentsToCourse = (id, studentIds) => post(`/courses/${id}/assign`, { studentIds });

// Departments
export const getDepartments = (params) => request(`/departments${toQueryString(params)}`);
export const getDepartment = (id) => request(`/departments/${id}`);
export const createDepartment = (data) => post("/departments", data);
export const updateDepartment = (id, data) => put(`/departments/${id}`, data);
export const deleteDepartment = (id) => del(`/departments/${id}`);
export const assignCoursesToDepartment = (id, courseIds) => put(`/departments/${id}/courses`, { courseIds });

// Announcements
export const getAnnouncements = (params) => request(`/announcements${toQueryString(params)}`);
export const createAnnouncement = (data) => post("/announcements", data);
export const updateAnnouncement = (id, data) => put(`/announcements/${id}`, data);
export const deleteAnnouncement = (id) => del(`/announcements/${id}`);

// Contact messages
export const getMessages = (params) => request(`/contact${toQueryString(params)}`);
export const getMessage = (id) => request(`/contact/${id}`);
export const markMessageRead = (id) => patch(`/contact/${id}/read`, {});
export const deleteMessage = (id) => del(`/contact/${id}`);
