## Auth Profile Implementation Guide

### ✅ Hoàn thành

1. **Mock API Setup** - [src/features/auth/api/mockAuthApi.js](src/features/auth/api/mockAuthApi.js)
   - Mock data cho tất cả roles: admin, manager, supplier, customer, franchise, staff
   - API functions: `fetchUserProfile()`, `updateUserProfile()`, `fetchUserById()`, `fetchAllUsers()`
   - Simulate network delay (300-500ms)

2. **Profile Component Updates** - [src/components/Profile.jsx](src/components/Profile.jsx)
   - Thêm `useEffect` để load user data
   - Thêm loading state + spinner
   - Thêm error handling
   - Thêm save functionality (update profile)
   - Support cho 3 roles: Admin, Manager, Customer

### 🧪 Cách Test

1. **Chuyển sang Admin role**: Truy cập `/admin/profile`
   - Hiển thị admin mock data
   - Có thể edit thông tin
   - Click Save để update

2. **Chuyển sang Manager role**: Truy cập `/manager/profile`
   - Hiển thị manager mock data (Michael Chen)
   - Edit mode hoạt động

3. **Chuyển sang Customer role**: Truy cập `/customer/profile` hoặc `/profile`
   - Hiển thị customer mock data (Sarah Johnson)
   - Edit mode + password change section

### 🔄 Swap từ Mock API → Real API

Khi có BE ready, chỉ cần thay đổi imports trong Profile component:

**Hiện tại:**
```javascript
import { fetchUserProfile, updateUserProfile } from '../features/auth/api/mockAuthApi';
```

**Swap thành real API:**
```javascript
import { fetchUserProfile, updateUserProfile } from '../features/auth/api/authApi';
```

Sau đó tạo file `authApi.js` thực sự gọi BE (tương tự interface của mockAuthApi).

### 📝 Mock Data Fields

Mỗi user profile chứa:
- **Basic Info**: id, name, email, phone, role
- **Work Info**: department, location, franchiseId/storeId (tùy role)
- **Permissions**: array of permission strings (không editable)
- **Status**: lastLogin, status, createdAt
- **Metadata**: joinDate, roles array, avatar initials

### ⚠️ Data Persistence

Hiện tại mock data được lưu trong state của component. Nếu refresh page sẽ reset về mock data ban đầu.

Khi swap sang real API, data sẽ persist trên BE.

### 🎯 Next Steps

1. Test xong →
2. Tạo real API endpoints trên BE (GET /api/auth/profile, POST /api/auth/profile)
3. Tạo `authApi.js` sử dụng axios/fetch
4. Update import ở Profile component
