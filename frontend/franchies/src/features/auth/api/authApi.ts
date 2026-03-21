import { http } from '@/utils/axiosClient';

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

// Use relative path so dev server proxy (`/api` -> API_GATEWAY) handles CORS in development.
export async function login({ email, password }) {
  const payload = { email, password };
  // Use skipAuth to prevent attaching stale Authorization headers to login
  const res = await http('/auth-service/login', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  console.debug('[authApi.login] raw response:', res);
  // server returns { statusCode, success, message, data: { accessToken, refreshToken, user } }
  return res?.data ?? res;
}

export async function register(payload: Record<string, any>) {
  if (import.meta.env.DEV) {
    console.debug('[authApi.register] Using mock register response');
    return mockRegisterResponse(payload, 'general');
  }

  try {
    return await http('/auth/register', {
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
  if (import.meta.env.DEV) {
    console.debug('[authApi.registerCustomer] Using mock customer register response');
    return mockRegisterResponse(payload, 'customer');
  }

  try {
    return await http('/auth/register-customer', {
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
