import axios from "axios";

const API_BASE = "http://localhost:8000";

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Wrapper for API calls
const apiCall = async (method, url, data = null, params = null) => {
  try {
    const config = {
      method,
      url: `${API_BASE}${url}`,
      headers: getAuthHeaders(),
    };

    if (data) config.data = data;
    if (params) config.params = params;

    const response = await axios(config);
    return { ok: true, data: response.data };
  } catch (error) {
    console.error(`API Error [${method} ${url}]:`, error);
    return {
      ok: false,
      error: error.response?.data?.detail || error.message,
      data: error.response?.data
    };
  }
};

/* ================= AUTH ================= */
export const registerAPI = (userData) =>
  apiCall("POST", "/api/auth/register", userData);

export const loginAPI = (credentials) =>
  apiCall("POST", "/api/auth/login", credentials);

/* ================= BOOKS ================= */
export const fetchBooksAPI = () =>
  apiCall("GET", "/api/books");

export const addBookAPI = (bookData) =>
  apiCall("POST", "/api/books", bookData);

export const updateBookAPI = (bookId, updates) =>
  apiCall("PUT", `/api/books/${bookId}`, updates);

export const deleteBookAPI = (bookId) =>
  apiCall("DELETE", `/api/books/${bookId}`);

/* ================= PUBLIC ================= */
export const searchBooksAPI = (query) =>
  apiCall("GET", "/api/public/search", null, { q: query });

export const getPublicBooksAPI = () =>
  apiCall("GET", "/api/public/books");

/* ================= BORROW / RETURN ================= */
export const borrowBookAPI = (bookId) =>
  apiCall("POST", `/api/borrow/${bookId}`);

export const returnBookAPI = (bookId) =>
  apiCall("POST", `/api/return/${bookId}`);

export const fetchBorrowedAPI = () =>
  apiCall("GET", "/api/borrowed");

export const fetchHistoryAPI = () =>
  apiCall("GET", "/api/history");

/* ================= ISSUE BOOK (ADMIN) ================= */
export const issueBookAPI = (membershipNumber, bookId, issueDate, returnDate, remarks = "") =>
  apiCall("POST", "/api/issue-book", null, {
    membership_number: membershipNumber,
    book_id: bookId,
    issue_date: issueDate,
    return_date: returnDate,
    remarks
  });

export const validateUserAPI = (membershipNumber) =>
  apiCall("GET", `/api/validate-user/${membershipNumber}`);

/* ================= MEMBERSHIPS ================= */
export const createMembershipAPI = (membershipData) =>
  apiCall("POST", "/api/memberships", membershipData);

export const fetchMembershipsAPI = () =>
  apiCall("GET", "/api/memberships");

export const updateMembershipAPI = (membershipId, updates) =>
  apiCall("PUT", `/api/memberships/${membershipId}`, updates);

export const sendMembershipRequestAPI = (membershipData) =>
  apiCall("POST", "/api/sendmembershiprequest", membershipData);

export const checkMembershipStatusAPI = () =>
  apiCall("GET", "/api/checkmembershipstatus");

export const fetchMembershipRequestsAPI = () =>
  apiCall("GET", "/api/MembershipRequests");

export const approveMembershipAPI = (membershipId) =>
  apiCall("POST", `/api/approve-membership/${membershipId}`);

export const rejectMembershipAPI = (membershipId) =>
  apiCall("POST", `/api/reject-membership/${membershipId}`);

/* ================= FINES ================= */
export const createFineAPI = (fineData) =>
  apiCall("POST", "/api/fines", fineData);

export const fetchFinesAPI = () =>
  apiCall("GET", "/api/fines");

/* 🔥 NEW: ADMIN – MARK FINE AS PAID */
export const markFinePaidAPI = (fineId) =>
  apiCall("PUT", `/api/fines/${fineId}/pay`);

/* ================= MOVIES ================= */
export const createMovieAPI = (movieData) =>
  apiCall("POST", "/api/movies", movieData);

export const fetchMoviesAPI = () =>
  apiCall("GET", "/api/movies");

/* ================= ISSUE REQUESTS ================= */
export const createIssueRequestAPI = (requestData) =>
  apiCall("POST", "/api/issue-requests", requestData);

export const fetchIssueRequestsAPI = () =>
  apiCall("GET", "/api/issue-requests");

export const issueBookRequestAPI = (requestData) =>
  apiCall("POST", "/api/issue-book-request", requestData);

export const approveIssueRequestAPI = (requestId) =>
  apiCall("POST", `/api/approve-issue-request/${requestId}`);

/* ================= REPORTS ================= */
export const fetchOverdueReturnsAPI = () =>
  apiCall("GET", "/api/reports/overdue");

export const fetchActiveIssuesAPI = () =>
  apiCall("GET", "/api/reports/active-issues");

/* ================= UTILITY ================= */
export const setAuthToken = (token) => {
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
};

export const getAuthToken = () =>
  localStorage.getItem("token");

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export default {
  registerAPI,
  loginAPI,
  fetchBooksAPI,
  addBookAPI,
  updateBookAPI,
  deleteBookAPI,
  searchBooksAPI,
  getPublicBooksAPI,
  borrowBookAPI,
  returnBookAPI,
  fetchBorrowedAPI,
  fetchHistoryAPI,
  issueBookAPI,
  validateUserAPI,
  createMembershipAPI,
  fetchMembershipsAPI,
  updateMembershipAPI,
  sendMembershipRequestAPI,
  checkMembershipStatusAPI,
  fetchMembershipRequestsAPI,
  approveMembershipAPI,
  rejectMembershipAPI,
  createFineAPI,
  fetchFinesAPI,
  markFinePaidAPI,
  createMovieAPI,
  fetchMoviesAPI,
  createIssueRequestAPI,
  fetchIssueRequestsAPI,
  issueBookRequestAPI,
  approveIssueRequestAPI,
  fetchOverdueReturnsAPI,
  fetchActiveIssuesAPI,
  setAuthToken,
  getAuthToken,
  logout
};
