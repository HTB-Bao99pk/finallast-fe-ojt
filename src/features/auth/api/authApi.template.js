// Real Auth API Template - Sử dụng khi BE ready
// Replace mockAuthApi imports với file này

import axiosClient from '../../../utils/axiosClient';

/**
 * Get user profile by role
 * TODO: Update endpoint khi có BE
 */
export async function fetchUserProfile(role) {
  try {
    const response = await axiosClient.get(`/api/auth/profile/${role}`);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Failed to fetch profile',
      error,
    };
  }
}

/**
 * Update user profile
 * TODO: Update endpoint khi có BE
 */
export async function updateUserProfile(role, updates) {
  try {
    const response = await axiosClient.post(`/api/auth/profile/${role}`, updates);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Failed to update profile',
      error,
    };
  }
}

/**
 * Get user by ID
 * TODO: Update endpoint khi có BE
 */
export async function fetchUserById(userId) {
  try {
    const response = await axiosClient.get(`/api/auth/user/${userId}`);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Failed to fetch user',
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
    const response = await axiosClient.get('/api/auth/users');
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Failed to fetch users',
      error,
    };
  }
}

/**
 * Update password
 * TODO: Add khi cần
 */
export async function updatePassword(oldPassword, newPassword) {
  try {
    const response = await axiosClient.post('/api/auth/change-password', {
      oldPassword,
      newPassword,
    });
    return {
      success: true,
      message: 'Password updated successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Failed to update password',
      error,
    };
  }
}
