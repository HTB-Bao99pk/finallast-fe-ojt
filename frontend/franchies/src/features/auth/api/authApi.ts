import { http } from '../../../../src/utils/axiosClient';

/**
 * LOGIN API - Real Backend Only
 * POST /auth-service/login
 * 
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns Promise with user data, accessToken, refreshToken
 */
export async function login({ email, password }) {
  const payload = { email, password };

  try {
    console.log('[authApi.login] Calling real backend:', payload.email);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8084';
    console.log('[authApi.login] Backend URL:', apiUrl);
    
    // Use skipAuth to prevent attaching stale Authorization headers to login
    const res = await http('/auth-service/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
    
    console.log('[authApi.login] Response:', res);
    // server returns { statusCode, success, message, data: { accessToken, refreshToken, user } }
    return res?.data ?? res;
  } catch (error: any) {
    console.error('[authApi.login] Backend login failed:', error);
    
    // Provide helpful error messages
    const errorMsg = error?.message || 'Unknown error';
    
    if (errorMsg.includes('403')) {
      throw new Error(`Invalid credentials or endpoint not accessible. Email: ${email}`);
    }
    if (errorMsg.includes('404')) {
      throw new Error('Login endpoint not found on backend');
    }
    if (errorMsg.includes('CORS') || errorMsg.includes('ENOTFOUND')) {
      throw new Error('Cannot reach backend - check backend URL and if server is running');
    }
    
    throw error;
  }
}

export default { login };
