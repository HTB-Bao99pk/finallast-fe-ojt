import { http } from '../../../../src/utils/axiosClient';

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

export default { login };
