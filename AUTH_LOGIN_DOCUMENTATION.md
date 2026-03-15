# Auth & Login Implementation Documentation

## ✅ Hoàn thành (Completed)

### 1. **AuthContext Updated** - [src/context/AuthContext.jsx](src/context/AuthContext.jsx)
   - ✅ `login(email, password)` - validates against all user roles in mock API
   - ✅ `logout()` - clears user data
   - ✅ `user` - stores full user profile after login
   - ✅ Redirects to `/login` if accessing protected routes without auth

### 2. **Login Page Enhanced** - [src/pages/auth/Login.jsx](src/pages/auth/Login.jsx)
   - ✅ Removed role selection (auto-detect from email/password)
   - ✅ Added error message display
   - ✅ Loading spinner during login
   - ✅ Updated test credentials display
   - ✅ Redirects to appropriate role portal after successful login

### 3. **MainLayout Updated** - [src/components/layout/MainLayout.jsx](src/components/layout/MainLayout.jsx)
   - ✅ Displays logged-in user info (name, role, avatar)
   - ✅ User dropdown menu with:
     - Profile info
     - My Profile link
     - Settings link
     - **Sign Out button** (calls logout from context)
   - ✅ Protects routes (redirects to login if not authenticated)

### 4. **Layout Components Updated**
   - ✅ [CustomerLayout](src/components/layout/CustomerLayout.jsx) - uses auth user
   - ✅ [ManagerLayout](src/components/layout/ManagerLayout.jsx) - uses auth user
   - ✅ [SupplierLayout](src/components/layout/SupplierLayout.jsx) - uses auth user
   - Removed hardcoded user data, now pulls from AuthContext

### 5. **Profile Component** - [src/components/Profile.jsx](src/components/Profile.jsx)
   - ✅ Edit functionality
   - ✅ Save changes (updates mock data)
   - ✅ Loading states
   - ✅ Error handling

---

## 🧪 Testing

### Test Credentials:

| Role | Email | Password |
|------|-------|----------|
| **Customer** | sarah.johnson@email.com | customer123 |
| **Manager** | michael.chen@capitalcoffee.com | manager123 |
| **Supplier** | robert.williams@supplierco.com | supplier123 |
| **Franchise** | emily.rodriguez@capitalcoffee.com | franchise123 |

### Test Flow:

1. **Go to Login Page** → `/login`
2. **Enter credentials** (choose one from above)
3. **Click Sign In** → Auto-detects role
4. **Redirected to Portal** with:
   - User info displayed in header
   - "Sign Out" button visible
5. **Click User Avatar** → Dropdown menu appears with:
   - User name & email
   - "My Profile" link
   - "Settings" link
   - **"Sign Out" button**
6. **Click Sign Out** → Logged out, redirected to `/login`
7. **Access Profile** → `/customer/profile`, `/manager/profile`, etc.
   - View profile info
   - Edit & save changes

---

## 🔄 User Flow

```
Login Page (/login)
    ↓
    Enter email & password
    ↓
AuthContext.login(email, password)
    ↓
    Validate credentials ✓
    ↓
setUser(userData) + navigate to role portal
    ↓
Protected Portal (e.g., /customer/profile)
    ↓
    [Header shows user info + Sign Out button]
    ↓
    Edit & manage profile
    ↓
Click Sign Out → logout() → navigate(/login)
```

---

## 🔐 Authentication Structure

### Context Authentication:
```javascript
const { user, login, logout, loading } = useAuth();

// Login
const result = await login(email, password);
if (result.success) {
  // Redirect to portal
}

// Logout
logout(); // Clears user state
```

### Protected Layout:
```javascript
// MainLayout checks if user exists
if (!user) {
  navigate('/login');
  return null;
}
```

---

## 💾 Data Persistence

**Current Status:** Mock data only  
- Login data stored in React state (AuthContext)
- Profile changes update mock data in memory
- **Data resets on page refresh** (expected for mock)

**When Backend Ready:**
- Replace mock API calls with real backend API
- Data will persist on server
- No code changes needed in AuthContext (same interface)

---

## 📝 Next Steps

1. ✅ Tested login with all 4 roles
2. ✅ Verified user info displays in header
3. ✅ Tested Sign Out button
4. ✅ Checked profile edit functionality
5. **Optional:** Create backend API matching mock API interface
6. **Optional:** Swap mock API imports with real API

---

## 🚀 Features Implemented

- [x] Email/Password login authentication
- [x] Role auto-detection from credentials
- [x] Session management (user state)
- [x] Protected routes (redirect to login if not auth)
- [x] User header display (name, role, avatar)
- [x] Sign Out button with confirmation
- [x] Profile view & edit
- [x] Error handling & messages
- [x] Loading states
- [x] Responsive layout

---

## ⚙️ Configuration Files Modified

1. `src/context/AuthContext.jsx` - Added real login logic
2. `src/pages/auth/Login.jsx` - Integrated auth context
3. `src/components/layout/MainLayout.jsx` - Added auth checks & logout
4. `src/components/layout/CustomerLayout.jsx` - Uses context user
5. `src/components/layout/ManagerLayout.jsx` - Uses context user
6. `src/components/layout/SupplierLayout.jsx` - Uses context user
7. `src/features/auth/api/mockAuthApi.js` - Has test credentials

---

## 💡 Tips

- Login keeps user data in memory (auth context)
- Logout clears everything and redirects to login
- Protected portals automatically redirect unauthenticated users
- Profile edits update the mock data but don't persist on refresh
- All role portals have the same authentication flow
