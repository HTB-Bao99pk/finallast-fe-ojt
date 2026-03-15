// Mock Admin User Service
// This will be replaced with real API calls later

const MOCK_USERS = [
  {
    id: 'user-001',
    name: 'John Anderson',
    email: 'john.anderson@capitalcoffee.com',
    phone: '+1 (555) 123-4567',
    address: 'New York, NY',
    status: 'ACTIVE',
    roles: [{ id: 'role-001', name: 'Admin' }],
    permissions: ['Full System Access', 'User Management', 'Financial Reports'],
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15',
  },
  {
    id: 'user-002',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@capitalcoffee.com',
    phone: '+1 (555) 234-5678',
    address: 'Los Angeles, CA',
    status: 'ACTIVE',
    roles: [{ id: 'role-002', name: 'Manager' }],
    permissions: ['View Store Data', 'Manage Staff', 'Sales Reports'],
    createdAt: '2024-01-20',
    updatedAt: '2024-01-20',
  },
  {
    id: 'user-003',
    name: 'Mike Chen',
    email: 'mike.chen@capitalcoffee.com',
    phone: '+1 (555) 345-6789',
    address: 'Chicago, IL',
    status: 'INACTIVE',
    roles: [{ id: 'role-003', name: 'Staff' }],
    permissions: ['View Shifts', 'Clock In/Out'],
    createdAt: '2024-01-25',
    updatedAt: '2024-01-25',
  },
];

// Get all users with pagination
export const getAllUsers = async (page = 0, size = 10, sortBy = 'name', sortDir = 'asc') => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const start = page * size;
      const end = start + size;
      const paginatedUsers = MOCK_USERS.sort((a, b) => {
        let aVal = a[sortBy];
        let bVal = b[sortBy];
        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return sortDir === 'asc' ? comparison : -comparison;
      }).slice(start, end);

      resolve({
        success: true,
        data: {
          content: paginatedUsers,
          totalElements: MOCK_USERS.length,
          totalPages: Math.ceil(MOCK_USERS.length / size),
          currentPage: page,
          pageSize: size,
        },
      });
    }, 500);
  });
};

// Get user detail
export const getUserDetail = async (userId) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        resolve({
          success: true,
          data: user,
        });
      } else {
        reject({
          response: {
            data: { message: 'Người dùng không tìm thấy' },
          },
        });
      }
    }, 300);
  });
};

// Create user
export const createUser = async (userData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newUser = {
        id: 'user-' + Math.random().toString(36).substr(2, 9),
        ...userData,
        status: 'ACTIVE',
        permissions: [],
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
      };
      MOCK_USERS.push(newUser);
      resolve({
        success: true,
        data: newUser,
        message: 'Người dùng được tạo thành công',
      });
    }, 500);
  });
};

// Reset password
export const resetPassword = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'Mật khẩu được đặt lại thành công. Mật khẩu tạm thời đã được gửi đến email.',
      });
    }, 500);
  });
};

// Activate user (enable account)
export const activateUser = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        user.status = 'ACTIVE';
        user.updatedAt = new Date().toISOString().split('T')[0];
      }
      resolve({
        success: true,
        message: 'Tài khoản được kích hoạt thành công',
        data: user,
      });
    }, 300);
  });
};

// Disable user
export const disableUser = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        user.status = 'INACTIVE';
        user.updatedAt = new Date().toISOString().split('T')[0];
      }
      resolve({
        success: true,
        message: 'Tài khoản được vô hiệu hóa thành công',
        data: user,
      });
    }, 300);
  });
};

// Delete user
export const deleteUser = async (userId) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = MOCK_USERS.findIndex(u => u.id === userId);
      if (index > -1) {
        MOCK_USERS.splice(index, 1);
        resolve({
          success: true,
          message: 'Người dùng được xóa thành công',
        });
      } else {
        reject({
          response: {
            data: { message: 'Người dùng không tìm thấy' },
          },
        });
      }
    }, 300);
  });
};

// Assign role to user
export const assignRole = async (userId, roleId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        user.roles = [{ id: roleId, name: roleId }];
        user.updatedAt = new Date().toISOString().split('T')[0];
      }
      resolve({
        success: true,
        message: 'Vai trò được chỉ định thành công',
        data: user,
      });
    }, 300);
  });
};

// Default export with all functions
const adminUserService = {
  getAllUsers,
  getUserDetail,
  createUser,
  resetPassword,
  activateUser,
  disableUser,
  deleteUser,
  assignRole,
};

export default adminUserService;
