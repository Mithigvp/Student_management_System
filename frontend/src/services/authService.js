import { request, post, put } from "./api.js";

export const login = (data) => post("/auth/login", data);
export const registerAccount = (data) => post("/auth/register", data);
export const logoutRequest = () => post("/auth/logout", {});
export const getMe = () => request("/auth/me");
export const forgotPassword = (email) => post("/auth/forgot-password", { email });
export const resetPassword = (token, data) => post(`/auth/reset-password/${token}`, data);
export const changePassword = (data) => put("/auth/change-password", data);

// Public lists for the registration dropdowns
export const getPublicCourses = () => request("/public/courses");
export const getPublicDepartments = () => request("/public/departments");
