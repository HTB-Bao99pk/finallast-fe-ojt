import { http } from '@/utils/axiosClient';

const AUTH_SERVICE_PATH = '/auth-service/auth';
const USE_MOCK_AUTH = String(import.meta.env.VITE_USE_MOCK_AUTH ?? 'true').toLowerCase() === 'true';

const mockRegisterResponse = (payload: Record<string, any>, type: 'general' | 'customer') =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: {
          message:
            type === 'customer'
              ? 'Mock customer registration succeeded'
              : 'Mock account registration succeeded',
          user: {
            id: `mock-user-${Math.random().toString(36).slice(2, 9)}`,
            name: payload?.name ?? payload?.fullName ?? 'Demo User',
            email: payload?.email ?? `demo-${type}@capitalcoffee.com`,
            role: (payload?.role ?? (type === 'customer' ? 'CUSTOMER' : 'CUSTOMER')).toUpperCase(),
          },
        },
      });
    }, 500);
  });

// Mock users for development
const MOCK_USERS = {
  admin: {
    id: 'admin-1',
    name: 'John Anderson',
    email: 'admin@capitalcoffee.com',
    password: 'admin123',
    role: 'admin',
  },
  manager: {
    id: 'manager-1',
    name: 'Tran Thi Linh',
    email: 'manager@capitalcoffee.com',
    password: 'manager123',
    role: 'manager',
  },
  staff: {
    id: 'staff-1',
    name: 'Nguyen Van B',
    email: 'staff@capitalcoffee.com',
    password: 'staff123',
    role: 'staff',
  },
  customer: {
    id: 'customer-1',
    name: 'Nguyen Van A',
    email: 'customer@capitalcoffee.com',
    password: 'customer123',
    role: 'customer',
  },
  supplier: {
    id: 'supplier-1',
    name: 'Pham Duc Anh',
    email: 'supplier@capitalcoffee.com',
    password: 'supplier123',
    role: 'supplier',
  },
};

// Mock login for development
async function mockLogin({ email, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Find user by email and password
      const user = Object.values(MOCK_USERS).find(
        (u) => u.email === email && u.password === password
      );

      if (!user) {
        reject({ message: 'Invalid email or password', status: 401 });
        return;
      }

      resolve({
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            username: user.name,
            role: user.role,
          },
          accessToken: 'mock-token-' + user.id,
          refreshToken: 'mock-refresh-' + user.id,
        },
      });
    }, 500);
  });
}

// Use relative path so dev server proxy (`/api` -> API_GATEWAY) handles CORS in development.
export async function login({ email, password }) {
  const payload = { email, password };
  // Use skipAuth to prevent attaching stale Authorization headers to login
  const res = await http(`${AUTH_SERVICE_PATH}/login`, {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  console.debug('[authApi.login] raw response:', res);
  // server returns { statusCode, success, message, data: { accessToken, refreshToken, user } }
  return res?.data ?? res;
}

export async function register(payload: Record<string, any>) {
  if (USE_MOCK_AUTH) {
    console.debug('[authApi.register] Using mock register response');
    return mockRegisterResponse(payload, 'general');
  }

  try {
    return await http(`${AUTH_SERVICE_PATH}/register`, {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  } catch (error) {
    console.error('[authApi.register] Real API failed, falling back to mock', error);
    return mockRegisterResponse(payload, 'general');
  }
}

export async function registerCustomer(payload: Record<string, any>) {
  if (USE_MOCK_AUTH) {
    console.debug('[authApi.registerCustomer] Using mock customer register response');
    return mockRegisterResponse(payload, 'customer');
  }

  try {
    // The deployed auth service currently expects /register for both customer and staff/manager/admin flows.
    return await http(`${AUTH_SERVICE_PATH}/register`, {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  } catch (error) {
    console.error('[authApi.registerCustomer] Real API failed, falling back to mock', error);
    return mockRegisterResponse(payload, 'customer');
  }
}

export default { login, register, registerCustomer };
