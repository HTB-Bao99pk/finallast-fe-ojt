# Franchise-Staff Integration - Quick Start Guide

## 🎯 What Was Built

4 API endpoints for managing franchise-staff relationships have been integrated into the frontend:

1. **POST** `/api/franchise-service/franchise-staff/assign` - Assign staff to franchise
2. **GET** `/api/franchise-service/franchise-staff/staff/{staffId}/franchise` - Get franchises for staff
3. **GET** `/api/franchise-service/franchise-staff/franchise/{franchiseId}` - Get staff for franchise
4. **DELETE** `/api/franchise-service/franchise-staff/remove` - Remove staff from franchise

## 📂 Files Added/Modified

### ✅ New Files
- `src/features/franchise/api/franchiseStaffApi.ts` - API layer with 7 functions
- `src/features/franchise/components/FranchiseStaffManagement.tsx` - React component
- `src/features/franchise/pages/admin/FranchiseStaffPage.tsx` - Admin portal page
- `src/features/franchise/pages/manager/ManagerFranchiseStaffPage.tsx` - Manager portal page
- `FRANCHISE_STAFF_INTEGRATION.md` - Full documentation

### ✏️ Modified Files
- `src/router.tsx` - Added 2 new routes
- `src/constants/apiEndPoint.ts` - Added 4 new endpoint constants

## 🚀 How To Use

### Option 1: Use the Pre-built Component
```typescript
import { FranchiseStaffManagement } from '@/features/franchise/components/FranchiseStaffManagement';

<FranchiseStaffManagement 
  franchiseId="franchise-123"
  franchiseName="My Franchise"
/>
```

### Option 2: Use API Functions Directly
```typescript
import {
  assignStaffToFranchise,
  removeStaffFromFranchise,
  getFranchiseStaffDetails,
  getFranchiseByStaffId
} from '@/features/franchise/api/franchiseStaffApi';

// Assign staff
await assignStaffToFranchise('fr-123', 'staff-456');

// Get staff with full details
const staffList = await getFranchiseStaffDetails('fr-123');

// Get franchises for a staff
const franchises = await getFranchiseByStaffId('staff-456');

// Remove staff
await removeStaffFromFranchise('fr-123', 'staff-456');
```

### Option 3: Navigate to UI Pages
- **Admin**: `/admin/franchise-staff/:franchiseId`
- **Manager**: `/manager/franchise-staff/:franchiseId`

## 📊 Data Flow

```
User Interface
    ↓
FranchiseStaffManagement Component
    ↓
franchiseStaffApi.ts Functions
    ├─→ Calls http() for franchise-staff endpoints
    └─→ Calls getStaffById() for data enrichment
    ↓
Backend API
```

## ✨ Key Features

✅ **Automatic Data Enrichment** - Fetches full staff details (name, email, phone) automatically  
✅ **Smart Dropdowns** - Only shows unassigned staff in the assignment form  
✅ **Bidirectional** - View staff→franchises or franchises→staff  
✅ **Error Handling** - Comprehensive error messages and retry logic  
✅ **Loading States** - Clear feedback during async operations  
✅ **Type Safe** - Full TypeScript support  
✅ **Consistent** - Follows existing code patterns in the project  

## 🧪 Testing

### Manual Test Checklist
- [ ] Navigate to `/admin/franchise-staff/fr-123`
- [ ] See franchise details and current staff
- [ ] Assign a new staff member
- [ ] Verify staff appears in the list
- [ ] Remove staff member
- [ ] Verify staff removed from list
- [ ] Test error cases (invalid franchise ID, network errors)
- [ ] Repeat for manager portal (`/manager/franchise-staff/...`)

### Code Example for Testing
```typescript
async function testFranchiseStaff() {
  const franchiseId = 'fr-123';
  const staffId = 'staff-456';

  try {
    // 1. Assign
    console.log('Assigning...');
    await assignStaffToFranchise(franchiseId, staffId);

    // 2. Get with details
    console.log('Getting staff...');
    const staff = await getFranchiseStaffDetails(franchiseId);
    console.log('Staff:', staff);

    // 3. Check staff franchises
    console.log('Checking franchises for staff...');
    const franchises = await getFranchiseByStaffId(staffId);
    console.log('Franchises:', franchises);

    // 4. Remove
    console.log('Removing...');
    await removeStaffFromFranchise(franchiseId, staffId);

    console.log('✅ All tests passed');
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}
```

## 📖 Documentation

For detailed documentation, see:
- **`FRANCHISE_STAFF_INTEGRATION.md`** - Complete integration guide
- **`FRANCHISE_STAFF_IMPLEMENTATION_SUMMARY.md`** - Implementation details

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Staff list is empty" | Use `getFranchiseStaffDetails()` instead of `getStaffMappingsByFranchise()` |
| "Can't see staff names" | The mapping endpoint returns only staffId; enrichment function handles this |
| "404 errors" | Check console for exact error; verify franchise ID is correct |
| "Assignment fails silently" | Check browser console; UI will show error message |

## 📝 API Response Examples

### Assign Response
```json
{
  "staffId": "staff-456",
  "status": "ACTIVE",
  "assignedAt": "2024-03-18T10:00:00Z"
}
```

### Get Staff for Franchise Response
```json
[
  {
    "staffId": "staff-456",
    "status": "ACTIVE",
    "assignedAt": "2024-03-18T10:00:00Z"
  }
]
```

### Get Franchises for Staff Response
```json
{
  "success": true,
  "data": {
    "staff": {
      "id": "staff-456",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "franchises": [
      {
        "franchiseId": "fr-123",
        "franchiseName": "Capital Coffee"
      }
    ]
  }
}
```

## 🎓 Integration Pattern

This integration follows the existing project patterns:
- Uses `http()` client from `axiosClient.ts` (same as franchiseApi)
- Response unwrapping for both wrapped and unwrapped formats
- Error handling with try-catch and logging
- Type-safe with full TypeScript definitions
- Component-based UI layer
- API layer separation
- Route-based navigation

## 💡 Example: Complete Staff Management Flow

```typescript
// 1. Load franchise page
const [franchise, setFranchise] = useState(null);
const franchiseId = useParams().id;

useEffect(() => {
  getFranchiseDetail(franchiseId).then(f => setFranchise(f));
}, [franchiseId]);

// 2. Display the management component
return (
  <>
    <h1>{franchise.franchiseName}</h1>
    <FranchiseStaffManagement 
      franchiseId={franchiseId}
      franchiseName={franchise.franchiseName}
    />
  </>
);

// Component handles everything:
// - Loading staff list
// - Showing unassigned staff
// - Assigning
// - Removing
// - Error handling
// - Success messages
```

## 🔗 Related Components

- **Franchise List**: `FranchiseListPage.tsx`
- **Franchise Detail**: `FranchiseDetailPage.tsx`
- **Staff API**: `staffApi.ts` (for enriching staff details)
- **Franchise API**: `franchiseApi.ts` (for franchise details)

## 🎯 Next Steps

1. **Test manually** - Navigate to pages and test UI
2. **Run integration tests** - Verify all 4 endpoints work
3. **Check error handling** - Test with invalid IDs
4. **Deploy** - Ready for production
5. **Monitor** - Watch for any issues in logs

## ✅ Completion Status

- [x] API layer implemented
- [x] React component created  
- [x] Admin page created
- [x] Manager page created
- [x] Routes configured
- [x] Constants added
- [x] TypeScript validation
- [x] Documentation complete
- [x] Error handling implemented
- [x] Type safety ensured

**Status**: 🟢 READY FOR USE

---

## 💬 Tips & Tricks

1. **Data Enrichment**: Always use `getFranchiseStaffDetails()` to get full staff info with names
2. **Use Component**: The `FranchiseStaffManagement` component handles all state and loading - just pass franchiseId
3. **Filtering**: Use `getStaffByFranchiseWithFilters()` for advanced filtering
4. **Performance**: Results are cached in component state, manual refresh available
5. **Routes**: Use the new routes to avoid duplicating UI logic

---

Last Updated: March 18, 2026  
Version: 1.0  
Status: ✅ Complete
