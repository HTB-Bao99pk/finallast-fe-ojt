// Mock Auth API - To be replaced with real API
// TODO: Replace with real API endpoints when backend is ready

const MOCK_USERS = {
  admin: {
    id: 'admin-1',
    name: 'John Anderson',
    email: 'admin@capitalcoffee.com',
    password: 'admin123',
    role: 'admin',
    avatar: 'JA',
    department: 'Headquarters',
    phone: '0903123456',
    location: 'Capital Coffee HQ',
    franchiseId: 'franchise-1',
    permissions: ['Manage Users', 'Oversee Operations', 'Configure Store Settings'],
  },
  manager: {
    id: 'manager-1',
    name: 'Tran Thi Linh',
    email: 'manager@capitalcoffee.com',
    password: 'manager123',
    role: 'manager',
    avatar: 'TL',
    department: 'Store Operations',
    phone: '0932123456',
    location: 'Capital Coffee - District 1',
    storeId: 'store-1',
    storeName: 'Capital Coffee - District 1',
    hireDate: '2023-08-12',
    permissions: ['Approve Restock', 'Manage Staff Schedule', 'Review Sales Reports'],
  },
  supplier: {
    id: 'supplier-1',
    name: 'Pham Duc Anh',
    email: 'supplier@capitalcoffee.com',
    password: 'supplier123',
    role: 'supplier',
    avatar: 'PA',
    company: 'Coffee Bean Suppliers Inc',
  },
  customer: {
    id: 'customer-1',
    name: 'Nguyen Van A',
    email: 'customer@capitalcoffee.com',
    password: 'customer123',
    role: 'customer',
    avatar: 'NV',
    phone: '0912345678',
  },
  franchise: {
    id: 'franchise-1',
    name: 'Le Thi B',
    email: 'franchise@capitalcoffee.com',
    password: 'franchise123',
    role: 'franchise',
    avatar: 'LT',
    storeName: 'Capital Coffee - District 1',
  },
};

/**
 * Mock API: Get user profile by role
 * @param {string} role - User role (manager, supplier, customer, franchise)
 * @returns {Promise<Object>} User data
 */
export async function fetchUserProfile(role: any) {
  return new Promise((resolve, reject) => {
    // Simulate API delay
    setTimeout(() => {
      const userData = (MOCK_USERS as any)[role];
      if (userData) {
        resolve({ success: true, data: userData });
      } else {
        reject({ success: false, message: `Role ${role} not found in mock data` });
      }
    }, 300);
  });
}

/**
 * Mock API: Update user profile
 * @param {string} role - User role
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated user data
 */
export async function updateUserProfile(role: any, updates: any) {
  return new Promise((resolve) => {
    setTimeout(() => {
      (MOCK_USERS as any)[role] = { ...(MOCK_USERS as any)[role], ...updates };
      resolve({ success: true, data: (MOCK_USERS as any)[role] });
    }, 500);
  });
}

/**
 * Mock API: Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User data
 */
export async function fetchUserById(userId: any) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const userData = Object.values(MOCK_USERS).find((u) => u.id === userId);
      if (userData) {
        resolve({ success: true, data: userData });
      } else {
        reject({ success: false, message: `User ${userId} not found` });
      }
    }, 300);
  });
}

/**
 * Mock API: Get all users (for admin)
 * @returns {Promise<Array>} All users data
 */
export async function fetchAllUsers() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, data: Object.values(MOCK_USERS) });
    }, 300);
  });
}

/**
 * Mock API: Send forgot password email
 * @param {string} email - User email
 * @returns {Promise<Object>} Success message
 */
export async function sendForgotPasswordEmail(email: any) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Check if email exists in any user
      const userExists = Object.values(MOCK_USERS).some((u) => u.email === email);
      
      if (userExists) {
        // In real API, would send email with reset link
        console.log(`Reset password email would be sent to: ${email}`);
        resolve({ 
          success: true, 
          message: 'Password reset link has been sent to your email' 
        });
      } else {
        reject({ 
          success: false, 
          message: 'Email not found in our system' 
        });
      }
    }, 1000);
  });
}

/**
 * Mock API: Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Success message
 */
export async function resetPassword(token: any, newPassword: any) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // In real API, would validate token and update password
      if (token && newPassword) {
        resolve({ 
          success: true, 
          message: 'Password has been reset successfully' 
        });
      } else {
        reject({ 
          success: false, 
          message: 'Invalid token or password' 
        });
      }
    }, 1000);
  });
}
