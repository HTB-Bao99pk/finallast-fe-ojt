/**
 * ForgotPasswordService.ts
 * Service layer for password reset operations with OTP verification
 * 
 * Flow:
 * 1. User enters email -> forgotPassword() sends OTP
 * 2. User enters OTP -> verifyOTP() validates OTP
 * 3. User enters new password -> resetPassword() resets password
 * 
 * Pattern: Service → Components (follows STRUCTURE_GUIDE)
 */

import * as authApi from '../features/auth/api/authApi';

// ================= TYPES =================

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface VerifyOTPResponse {
  message: string;
  token?: string;
  resetToken?: string;
  success: boolean;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
  success: boolean;
}

// ================= SERVICE =================

class ForgotPasswordService {
  /**
   * Send OTP to user's email
   * POST /api/auth-service/password/forgot
   */
  async forgotPassword(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    console.log('[ForgotPasswordService] Requesting OTP for:', payload.email);

    const response = await authApi.forgotPassword(payload.email);
    
    const result: ForgotPasswordResponse = {
      message: response?.message || 'OTP đã được gửi tới email của bạn',
    };

    console.log('[ForgotPasswordService] ✅ OTP sent successfully');
    return result;
  }

  /**
   * Verify OTP entered by user
   * POST /api/auth-service/password/verify-otp
   */
  async verifyOTP(payload: VerifyOTPRequest): Promise<VerifyOTPResponse> {
    try {
      if (!payload.email || !payload.otp) {
        throw new Error('Email và OTP là bắt buộc');
      }

      if (payload.otp.length !== 6 || !/^\d+$/.test(payload.otp)) {
        throw new Error('OTP phải là 6 chữ số');
      }

      console.log('[ForgotPasswordService.verifyOTP] Verifying OTP');

      const response = await authApi.verifyOTP(payload.email, payload.otp);

      const result: VerifyOTPResponse = {
        message: response?.message || 'OTP verified successfully',
        success: true,
        token: response?.token,
        resetToken: response?.resetToken,
      };

      console.log('[ForgotPasswordService.verifyOTP] ✅ OTP verified successfully');
      return result;
    } catch (error: any) {
      const message = error?.message || 'OTP verification failed. Please try again.';
      console.error('[ForgotPasswordService.verifyOTP] ❌ Error:', message);
      throw new Error(message);
    }
  }

  /**
   * Reset password with email
   * POST /api/auth-service/password/reset
   */
  async resetPassword(payload: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    try {
      // Validate password strength
      if (payload.newPassword.length < 6) {
        throw new Error('Mật khẩu phải có ít nhất 6 ký tự');
      }

      console.log('[ForgotPasswordService.resetPassword] Resetting password with resetToken');

      // Call real API
      const response = await authApi.resetPassword(payload.resetToken, payload.newPassword);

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
}

export default new ForgotPasswordService();
