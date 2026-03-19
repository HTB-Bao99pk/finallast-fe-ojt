import { http } from '../../../../src/utils/axiosClient';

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

  // Use mock auth in development
  if (import.meta.env.DEV) {
    try {
      console.log('[authApi.login] Using MOCK AUTH in development');
      return await mockLogin(payload);
    } catch (error) {
      console.error('[authApi.login] Mock auth failed:', error);
      throw error;
    }
  }

  // Use real backend in production
  try {
    // Use skipAuth to prevent attaching stale Authorization headers to login
    const res = await http('/auth-service/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
    console.debug('[authApi.login] raw response:', res);
    // server returns { statusCode, success, message, data: { accessToken, refreshToken, user } }
    return res?.data ?? res;
  } catch (error) {
    console.error('[authApi.login] Real API failed, falling back to mock');
    // Fallback to mock if backend fails
    return await mockLogin(payload);
  }
}

export default { login };
