// Real Auth API Template - Sử dụng khi BE ready
// Replace mockAuthApi imports với file này

import { http } from '../../../utils/axiosClient';

/**
 * Get user profile by role
 * TODO: Update endpoint khi có BE
 */
export async function fetchUserProfile(role: any) {
  try {
    const response = await http(`/auth/profile/${role}`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    return {
      success: false,
      message: (error as any).message || 'Failed to fetch profile',
      error,
    };
  }
}

/**
 * Update user profile
 * TODO: Update endpoint khi có BE
 */
export async function updateUserProfile(role: any, updates: any) {
  try {
    const response = await http(`/auth/profile/${role}`, { method: 'POST', body: JSON.stringify(updates) });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    return {
      success: false,
      message: (error as any).message || 'Failed to update profile',
      error,
    };
  }
}

/**
 * Get user by ID
 * TODO: Update endpoint khi có BE
 */
export async function fetchUserById(userId: any) {
  try {
    const response = await http(`/auth/user/${userId}`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    return {
      success: false,
      message: (error as any).message || 'Failed to fetch user',
      error,
    };
  }
}

/**
 * Get all users (admin only)
 * TODO: Update endpoint khi có BE
 */
export async function fetchAllUsers() {
  try {
    const response = await http('/auth/users');
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    return {
      success: false,
      message: (error as any)?.message || 'Failed to fetch users',
      error,
    };
  }
}

/**
 * Update password
 * TODO: Add khi cần
 */
export async function updatePassword(oldPassword: any, newPassword: any) {
  try {
    await http('/auth/change-password', { method: 'POST', body: JSON.stringify({ oldPassword, newPassword }) });
    return {
      success: true,
      message: 'Password updated successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      message: (error as any)?.message || 'Failed to update password',
      error,
    };
  }
}
