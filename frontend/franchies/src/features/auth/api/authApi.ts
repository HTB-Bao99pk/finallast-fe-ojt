import { AUTH_SERVICE_URL } from '../../../constants/api';

/**
 * ===== AUTH SERVICE API FUNCTIONS =====
 * All functions call real API from: https://auth-service-wq2a.onrender.com
 * Endpoint base: /api/auth-service/auth/
 */

// ===== 1. LOGIN =====
export async function login({ email, password }) {
  const payload = { email, password };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/login`;
  
  try {
    console.log('[authApi.login] Calling:', url, 'with email:', email);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[authApi.login] Error:', errorData);
      throw new Error(errorData.message || `Login failed: ${response.status}`);
    }

    const result = await response.json();
    console.debug('[authApi.login] Raw Response:', result);
    
    // Extract data layer - backend returns { statusCode, success, message, data: {...} }
    const dataLayer = result?.data ?? result;
    console.debug('[authApi.login] Data Layer:', dataLayer);
    console.debug('[authApi.login] AccessToken:', dataLayer?.accessToken ? '✓ Found' : '❌ Not found');
    console.debug('[authApi.login] User:', dataLayer?.user ? '✓ Found' : '❌ Not found');
    
    return dataLayer;
  } catch (error) {
    console.error('[authApi.login] Error:', error);
    throw error;
  }
}

// ===== 2. REGISTER =====
export async function register({ email, password, fullName, role = 'CUSTOMER' }) {
  const payload = { email, password, fullName, role };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/register`;
  
  try {
    console.log('[authApi.register] Calling:', url);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Register failed: ${response.status}`);
    }

    const result = await response.json();
    console.debug('[authApi.register] Success');
    return result?.data ?? result;
  } catch (error) {
    console.error('[authApi.register] Error:', error);
    throw error;
  }
}

// ===== 3. REFRESH TOKEN =====
export async function refreshToken(refreshToken: string) {
  const payload = { refreshToken };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/refresh`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error('Refresh failed');
    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.refreshToken] Error:', error);
    throw error;
  }
}

// ===== 4. LOGOUT =====
export async function logout(token: string) {
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/logout`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error('Logout failed');
    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.logout] Error:', error);
    throw error;
  }
}

// ===== 5. GET PROFILE =====
export async function getProfile(token: string) {
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/profile`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error('Get profile failed');
    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.getProfile] Error:', error);
    throw error;
  }
}

// ===== 6. VERIFY TOKEN =====
export async function verifyToken(token: string) {
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/verify`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) return false;
    console.debug('[authApi.verifyToken] Token is valid');
    return true;
  } catch (error) {
    console.error('[authApi.verifyToken] Error:', error);
    return false;
  }
}

// ===== 7. FORGOT PASSWORD - SEND OTP =====
export async function forgotPassword(email: string) {
  const payload = { email };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/password/forgot`;
  
  try {
    console.log('[authApi.forgotPassword] Calling:', url);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error('Forgot password failed');
    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.forgotPassword] Error:', error);
    throw error;
  }
}

// ===== 7.5 VERIFY OTP =====
export async function verifyOTP(email: string, otp: string) {
  const payload = { email, otp };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/password/verify-otp`;
  
  try {
    console.log('[authApi.verifyOTP] Calling:', url);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'OTP verification failed');
    }
    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.verifyOTP] Error:', error);
    throw error;
  }
}

// ===== 8. RESET PASSWORD =====
export async function resetPassword(resetToken: string, newPassword: string) {
  const payload = { resetToken, newPassword };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/password/reset`;
  
  try {
    console.log('[authApi.resetPassword] Calling:', url);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Reset password failed');
    }
    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.resetPassword] Error:', error);
    throw error;
  }
}

// ===== 9. CHANGE PASSWORD =====
export async function changePassword(token: string, oldPassword: string, newPassword: string) {
  const payload = { token, oldPassword, newPassword };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/password/reset`;
  
  try {
    console.log('[authApi.changePassword] Calling:', url);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Change password failed');
    }

    const data = await response.json();
    return data?.data ?? data;
  } catch (error) {
    console.error('[authApi.changePassword] Error:', error);
    throw error;
  }
}

// ===== 10. REGISTER CUSTOMER =====
export async function registerCustomer({ name, email, password, address, phone, role, franchiseId }) {
  const payload = { name, email, password, address, phone, franchiseId };
  const url = `${AUTH_SERVICE_URL}/api/auth-service/auth/register`;
  
  try {
    console.log('[authApi.registerCustomer] Calling:', url);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      // Handle duplicate phone error specifically
      const errorMessage = errorData.message || `Register failed: ${response.status}`;
      if (errorMessage.includes('users_phone_key') || errorMessage.includes('duplicate key')) {
        throw new Error('Số điện thoại này đã được đăng ký. Vui lòng sử dụng số điện thoại khác.');
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.debug('[authApi.registerCustomer] Success');
    return result?.data ?? result;
  } catch (error) {
    console.error('[authApi.registerCustomer] Error:', error);
    throw error;
  }
}

// ===== 11. CHECK PHONE UNIQUENESS =====
export async function checkPhoneExists(phone: string) {
  try {
    // This is a local validation - in production, you might want to call a backend endpoint
    // For now, we'll rely on the backend error handling
    if (!phone || phone.length < 10) {
      return false;
    }
    return true;
  } catch (error) {
    console.error('[authApi.checkPhoneExists] Error:', error);
    return false;
  }
}

export default { login, register, registerCustomer, checkPhoneExists, refreshToken, logout, getProfile, verifyToken, forgotPassword, resetPassword, changePassword };
