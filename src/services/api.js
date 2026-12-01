
import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

export const PAGE_SIZE = 20;

const MAX_PAGE_SIZE = 100;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ------------------------------------------
// AUTHENTICATION
// ------------------------------------------

export const clearAuth = () => {
  ["token", "refreshToken", "userId"].forEach((key) => {
    localStorage.removeItem(key);
  });
};

const saveAuth = (data) => {
  if (data.jwtToken) {
    localStorage.setItem("token", data.jwtToken);
  }

  if (data.refreshToken) {
    localStorage.setItem("refreshToken", data.refreshToken);
  }

  if (data.id != null) {
    localStorage.setItem("userId", String(data.id));
  }
};

export const login = async (credentials) => {
  clearAuth();

  const response = await api.post("/auth/login", credentials);

  saveAuth(response.data);

  return response.data;
};

export const logout = async () => {
  const refreshToken = localStorage.getItem("refreshToken");

  try {
    if (refreshToken) {
      await api.post("/auth/logout", {
        refreshToken,
      });
    }
  } finally {
    clearAuth();
  }
};

// ------------------------------------------
// TOKEN REFRESH
// ------------------------------------------

let refreshing = null;

const refreshTokens = () => {
  if (!refreshing) {
    const refreshToken = localStorage.getItem("refreshToken");

    if (!refreshToken) {
      return Promise.reject(
        new Error("No refresh token available")
      );
    }

    refreshing = axios
      .post(
        `${BASE_URL}/auth/refresh`,
        {
          refreshToken,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
      .then(({ data }) => {
        saveAuth(data);
      })
      .finally(() => {
        refreshing = null;
      });
  }

  return refreshing;
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;

    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      request.url?.includes("/auth/")
    ) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      await refreshTokens();

      return api(request);
    } catch (refreshError) {
      clearAuth();

      window.location.assign("/");

      return Promise.reject(refreshError);
    }
  }
);

// ------------------------------------------
// CUSTOMERS
// ------------------------------------------

export const getCustomers = (params = {}) => {
  const requestedPage = Number(params.page ?? 0);
  const requestedSize = Number(params.size ?? PAGE_SIZE);

  const page = Number.isFinite(requestedPage)
    ? Math.max(0, Math.floor(requestedPage))
    : 0;

  const size = Number.isFinite(requestedSize)
    ? Math.min(
        MAX_PAGE_SIZE,
        Math.max(1, Math.floor(requestedSize))
      )
    : PAGE_SIZE;

  return api.get("/customers", {
    params: {
      page,
      size,
      ...(params.search ? { search: params.search } : {}),
    },
  });
};

// Retrieve all customers through paginated requests.
export const getAllCustomers = async () => {
  const firstResponse = await getCustomers({
    page: 0,
    size: MAX_PAGE_SIZE,
  });

  const firstPage = firstResponse.data;

  if (Array.isArray(firstPage)) {
    return firstPage;
  }

  if (!Array.isArray(firstPage?.content)) {
    return [];
  }

  const customers = [...firstPage.content];

  const totalPages = Number(firstPage.totalPages || 0);

  for (let page = 1; page < totalPages; page += 1) {
    const response = await getCustomers({
      page,
      size: MAX_PAGE_SIZE,
    });

    const pageData = response.data;

    if (Array.isArray(pageData)) {
      customers.push(...pageData);
    } else if (Array.isArray(pageData?.content)) {
      customers.push(...pageData.content);
    }
  }

  return customers;
};

export const getCustomer = (id) => {
  return api.get(`/customers/${id}`);
};

export const createCustomer = (customer) => {
  return api.post("/customers", customer);
};

export const updateCustomer = (id, customer) => {
  return api.put(`/customers/${id}`, customer);
};

export const deleteCustomer = (id) => {
  return api.delete(`/customers/${id}`);
};

// ------------------------------------------
// CUSTOMER TRANSACTIONS
// ------------------------------------------

export const getCustomerTransactions = (
  id,
  page = 0,
  size = PAGE_SIZE
) => {
  const safePage = Math.max(
    0,
    Number(page) || 0
  );

  const safeSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number(size) || PAGE_SIZE)
  );

  return api.get(`/customers/${id}/transactions`, {
    params: {
      page: safePage,
      size: safeSize,
    },
  });
};

// ------------------------------------------
// SNAPSHOT DATE
// ------------------------------------------

// A date is optional. When supplied, it must be a non-empty string.
// No JavaScript calendar conversion is performed.
const getSnapshotPayload = (snapshotDate) => {
  if (
    snapshotDate === undefined ||
    snapshotDate === null ||
    snapshotDate === ""
  ) {
    return {};
  }

  return {
    snapshotDate: String(snapshotDate),
  };
};

// ------------------------------------------
// PREDICTIONS
// ------------------------------------------

// Predict one customer.
export const predictCustomer = (id, snapshotDate) => {
  if (id == null || id === "") {
    throw new Error("Customer ID is required.");
  }

  return api.post(
    `/customers/${id}/predict`,
    getSnapshotPayload(snapshotDate)
  );
};

// Predict all eligible customers.
export const predictAllCustomers = (snapshotDate) => {
  return api.post(
    "/customers/predict/all",
    getSnapshotPayload(snapshotDate),
    {
      timeout: 0,
    }
  );
};

// ------------------------------------------
// DEFAULT EXPORT
// ------------------------------------------

export default api;
