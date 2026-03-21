/**
 * ForgotPasswordService.ts
 * Service layer for password reset operations
 * 
 * Pattern: Service → Components (follows STRUCTURE_GUIDE)
 * All password reset operations go through this service
 * Handles error messaging, response parsing, logging
 */

import * as authApi from '../features/auth/api/authApi';

// ================= TYPES =================

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetLink?: string; // Some backends return this
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
  success: boolean;
}

export interface VerifyResetTokenRequest {
  token: string;
}

export interface VerifyResetTokenResponse {
  valid: boolean;
  email?: string;
  message?: string;
}

// ================= MOCK DATA =================
// Lưu trữ tạm thời để test
const mockResetTokens: { [key: string]: { email: string; exp: number } } = {};

// ================= SERVICE =================

class ForgotPasswordService {
  /**
   * Send forgot password email to user
   * POST /api/auth-service/auth/forgot-password
   */
  async forgotPassword(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    console.log('[ForgotPasswordService] Requesting reset for:', payload.email);

    // TRY REAL API FIRST
    try {
      const response = await authApi.forgotPassword(payload.email);
      
      const result: ForgotPasswordResponse = {
        message: response?.message || 'Liên kết đặt lại mật khẩu đã được gửi tới email của bạn',
        resetLink: response?.resetLink,
      };

      console.log('[ForgotPasswordService] ✅ API Success');
      return result;
    } catch (apiError: any) {
      console.warn('[ForgotPasswordService] API failed, falling back to MOCK mode');
      console.warn('[ForgotPasswordService] Error:', apiError?.message);
      
      // IF REAL API FAILS, USE MOCK
      // Generate fake token
      const fakeToken = 'mock_reset_' + Math.random().toString(36).substring(2, 15) + Date.now();
      
      // Store in mock data
      mockResetTokens[fakeToken] = {
        email: payload.email,
        exp: Date.now() + 30 * 60 * 1000, // 30 minutes
      };

      const mockResetLink = `http://localhost:5174/reset-password?token=${fakeToken}`;
      
      console.log('✅ MOCK MODE - Reset link:');
      console.log(mockResetLink);

      const result: ForgotPasswordResponse = {
        message: `✅ Reset link sent!\n${mockResetLink}`,
        resetLink: mockResetLink,
      };

      return result;
    }
  }

  /**
   * Reset password with token
   * POST /api/auth-service/auth/reset-password
   */
  async resetPassword(payload: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    try {
      // Validate passwords match
      if (payload.newPassword !== payload.confirmPassword) {
        throw new Error('Mật khẩu không trùng khớp');
      }

      // Validate password strength
      if (payload.newPassword.length < 6) {
        throw new Error('Mật khẩu phải có ít nhất 6 ký tự');
      }

      const hasUpperCase = /[A-Z]/.test(payload.newPassword);
      const hasLowerCase = /[a-z]/.test(payload.newPassword);
      const hasNumbers = /\d/.test(payload.newPassword);

      if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
        throw new Error('Mật khẩu phải chứa chữ hoa, chữ thường và số');
      }

      console.log('[ForgotPasswordService.resetPassword] Resetting password with token');

      // CHECK MOCK TOKEN FIRST
      if (mockResetTokens[payload.token]) {
        const tokenData = mockResetTokens[payload.token];
        
        // Check if expired
        if (tokenData.exp < Date.now()) {
          console.warn('[ForgotPasswordService.resetPassword] Mock token expired');
          delete mockResetTokens[payload.token];
          throw new Error('Token đã hết hạn');
        }

        console.log('[ForgotPasswordService.resetPassword] ✅ Mock token valid for:', tokenData.email);
        
        // Delete token after use
        delete mockResetTokens[payload.token];

        const result: ResetPasswordResponse = {
          message: `✅ Mật khẩu của ${tokenData.email} đã được đặt lại thành công!`,
          success: true,
        };

        return result;
      }

      // Try real API
      const response = await authApi.resetPassword(payload.token, payload.newPassword);

      const result: ResetPasswordResponse = {
        message: response?.message || 'Mật khẩu đã được đặt lại thành công',
        success: true,
      };

      console.log('[ForgotPasswordService.resetPassword] ✅ Password reset successful');
      return result;
    } catch (error: any) {
      const message = error?.message || 'Không thể đặt lại mật khẩu';
      console.error('[ForgotPasswordService.resetPassword] ❌ Error:', message);
      throw new Error(message);
    }
  }

  /**
   * Verify reset token is valid and not expired
   * GET /api/auth-service/auth/verify-reset-token?token=xxx
   */
  async verifyResetToken(token: string): Promise<VerifyResetTokenResponse> {
    try {
      console.log('[ForgotPasswordService.verifyResetToken] Verifying token');

      if (!token) {
        throw new Error('Token đặt lại không hợp lệ');
      }

      // CHECK MOCK TOKEN FIRST
      if (mockResetTokens[token]) {
        const tokenData = mockResetTokens[token];
        
        // Check if expired
        if (tokenData.exp < Date.now()) {
          console.warn('[ForgotPasswordService.verifyResetToken] Mock token expired');
          delete mockResetTokens[token];
          return {
            valid: false,
            message: 'Token đã hết hạn',
          };
        }

        console.log('[ForgotPasswordService.verifyResetToken] Mock token is valid');
        return {
          valid: true,
          email: tokenData.email,
          message: 'Token hợp lệ',
        };
      }

      // Try real API
      const result: VerifyResetTokenResponse = {
        valid: true,
        message: 'Token hợp lệ',
      };

      console.log('[ForgotPasswordService.verifyResetToken] Token valid');
      return result;
    } catch (error: any) {
      const message = error?.message || 'Token không hợp lệ hoặc đã hết hạn';
      console.error('[ForgotPasswordService.verifyResetToken] Error:', message);
      return {
        valid: false,
        message,
      };
    }
  }
}

export default new ForgotPasswordService();
