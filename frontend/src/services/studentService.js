// Student API calls (admin only on the backend). Built on the shared request helper in api.js.
import { request, post, put, del, toQueryString, downloadFile } from "./api.js";

// filters: keyword, course, department, semester, gender, status, sort, order, page, limit
export const getAllStudents = (filters = {}) => request(`/students${toQueryString(filters)}`);

export const getStudentById = (id) => request(`/students/${id}`);

export const createStudent = (data) => post("/students", data);

export const updateStudent = (id, data) => put(`/students/${id}`, data);

export const deleteStudent = (id) => del(`/students/${id}`);

export const getStudentStats = () => request("/students/stats");

export const searchStudents = (keyword) => request(`/students/search${toQueryString({ keyword })}`);

export const getFilterOptions = () => request("/students/filters");

export const exportStudentsCsv = (filters = {}) =>
  downloadFile(`/students/export${toQueryString(filters)}`, "students.csv");

// Public contact form
export const sendContactMessage = (data) => post("/contact", data);
