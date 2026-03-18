# Franchise-Staff Mapping Integration Guide

## Overview

This document describes the integration of 4 franchise-staff mapping endpoints in the frontend application. These endpoints handle the assignment and management of staff members to franchises.

## Endpoints Integrated

### 1. POST /api/franchise-service/franchise-staff/assign
**Purpose**: Assign a staff member to a franchise

**Request**:
```typescript
{
  "franchiseId": "uuid",
  "staffId": "string"
}
```

**Response**:
```
{
  "staffId": "string",
  "status": "ACTIVE",
  "assignedAt": "2024-01-01T10:00:00Z",
  "franchise": "franchise-id",
  ...
}
```

**Frontend Function**: `assignStaffToFranchise(franchiseId, staffId)`
**Location**: `src/features/franchise/api/franchiseStaffApi.ts`

---

### 2. GET /api/franchise-service/franchise-staff/staff/{staffId}/franchise
**Purpose**: Get all franchises for a specific staff member

**Request**: 
- `staffId` (path parameter)

**Response**:
```typescript
{
  "success": true,
  "data": {
    "staff": {
      "id": "string",
      "name": "string",
      "email": "string",
      "phone": "string",
      "staffCode": "string",
      ...
    },
    "franchises": [
      {
        "franchiseId": "uuid",
        "franchiseName": "string",
        "franchiseCode": "string",
        "address": "string",
        "region": "string",
        "status": "string"
      }
    ]
  }
}
```

**Frontend Function**: `getFranchiseByStaffId(staffId)`
**Location**: `src/features/franchise/api/franchiseStaffApi.ts`

---

### 3. GET /api/franchise-service/franchise-staff/franchise/{franchiseId}
**Purpose**: Get all staff mapped to a specific franchise

**Request**:
- `franchiseId` (path parameter)

**Response**:
```typescript
[
  {
    "staffId": "string",
    "status": "ACTIVE",
    "assignedAt": "2024-01-01T10:00:00Z",
    "unassignedAt": null,
    ...
  }
]
```

**Frontend Function**: `getStaffMappingsByFranchise(franchiseId)`
**Location**: `src/features/franchise/api/franchiseStaffApi.ts`

**Important Note**: This endpoint returns only `staffId` (no full staff details like name, email, phone). To display full staff information, you need to:
1. Call this endpoint to get the mappings
2. For each `staffId`, call `getStaffById(staffId)` endpoint from staff API
3. Merge the results

**Helper Function**: `getFranchiseStaffDetails(franchiseId)` automatically does this enrichment.

---

### 4. DELETE /api/franchise-service/franchise-staff/remove?franchiseId=...&staffId=...
**Purpose**: Remove a staff assignment from a franchise

**Request**:
- Query parameters:
  - `franchiseId`: uuid
  - `staffId`: string

**Response**:
```typescript
{
  "success": true,
  "data": "message or operation status"
}
```

**Frontend Function**: `removeStaffFromFranchise(franchiseId, staffId)`
**Location**: `src/features/franchise/api/franchiseStaffApi.ts`

---

## Frontend Implementation Files

### API Layer
- **File**: `src/features/franchise/api/franchiseStaffApi.ts`
- **Functions**:
  - `assignStaffToFranchise(franchiseId, staffId)` — POST assign
  - `getFranchiseByStaffId(staffId)` — GET franchises for staff
  - `getStaffMappingsByFranchise(franchiseId)` — GET staff for franchise
  - `removeStaffFromFranchise(franchiseId, staffId)` — DELETE remove
  - `getActiveStaffMappingsByFranchise(franchiseId)` — Filter active mappings
  - `getFranchiseStaffDetails(franchiseId)` — Enriched staff data with full details
  - `getStaffByFranchiseWithFilters(franchiseId, options)` — Filtered staff list

### UI Component
- **File**: `src/features/franchise/components/FranchiseStaffManagement.tsx`
- **Features**:
  - Display current staff assignments
  - Assign new staff to franchise
  - Remove staff from franchise
  - Loading and error states
  - Success/error notifications

### Pages
- **Admin Page**: `src/features/franchise/pages/admin/FranchiseStaffPage.tsx`
  - Route: `/admin/franchise-staff/:id`
  - Role: Admin portal
  
- **Manager Page**: `src/features/franchise/pages/manager/ManagerFranchiseStaffPage.tsx`
  - Route: `/manager/franchise-staff/:id`
  - Role: Manager portal

---

## Usage Examples

### Example 1: Display Staff of a Franchise
```typescript
import { FranchiseStaffManagement } from '../components/FranchiseStaffManagement';

export const MyComponent = () => {
  return (
    <FranchiseStaffManagement 
      franchiseId="fr-123"
      franchiseName="Capital Coffee Hanoi"
    />
  );
};
```

### Example 2: Assign Staff Programmatically
```typescript
import { assignStaffToFranchise, getFranchiseStaffDetails } from '../api/franchiseStaffApi';

async function handleAssign(franchiseId: string, staffId: string) {
  try {
    const result = await assignStaffToFranchise(franchiseId, staffId);
    console.log('Assigned:', result);
    
    // Reload list
    const updated = await getFranchiseStaffDetails(franchiseId);
    console.log('Updated list:', updated);
  } catch (error) {
    console.error('Failed to assign:', error);
  }
}
```

### Example 3: Get Staff with Details
```typescript
import { getFranchiseStaffDetails } from '../api/franchiseStaffApi';

async function loadStaff(franchiseId: string) {
  const staffList = await getFranchiseStaffDetails(franchiseId);
  
  staffList.forEach(mapping => {
    console.log(`${mapping.staff?.name} - ${mapping.staff?.email}`);
  });
}
```

### Example 4: Remove Staff
```typescript
import { removeStaffFromFranchise } from '../api/franchiseStaffApi';

async function handleRemove(franchiseId: string, staffId: string) {
  if (confirm('Remove this staff?')) {
    try {
      await removeStaffFromFranchise(franchiseId, staffId);
      console.log('Staff removed');
    } catch (error) {
      console.error('Failed to remove:', error);
    }
  }
}
```

### Example 5: Check if Staff is Already Assigned
```typescript
import { getFranchiseByStaffId } from '../api/franchiseStaffApi';

async function checkStaffAssignment(staffId: string) {
  const result = await getFranchiseByStaffId(staffId);
  
  if (result?.franchises && result.franchises.length > 0) {
    console.log(`Staff is assigned to: ${result.franchises.map(f => f.franchiseName).join(', ')}`);
  } else {
    console.log('Staff is not assigned to any franchise');
  }
}
```

---

## Type Definitions

### FranchiseStaffMapping
```typescript
export type FranchiseStaffMapping = {
  id?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
  staffId: string;
  status: string;
  assignedAt?: string;
  unassignedAt?: string | null;
  franchise?: string;
};
```

### Staff
```typescript
export type Staff = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  branchId?: string;
  status?: string;
  dateOfBirth?: string;
  createdAt?: string;
  staffCode?: string;
  gender?: string;
};
```

### FranchiseStaffDetail
```typescript
export type FranchiseStaffDetail = FranchiseStaffMapping & {
  staff?: Staff | null;
};
```

---

## Navigation & Routes

### Admin Portal
- **List Franchises**: `/admin/franchises`
- **Manage Franchise Staff**: `/admin/franchise-staff/:franchiseId`

### Manager Portal
- **List Franchises**: `/manager/franchises`
- **Manage Franchise Staff**: `/manager/franchise-staff/:franchiseId`

---

## Common Use Cases

### Use Case 1: Manager views all staff in a franchise
1. Navigate to: `/manager/franchise-staff/:franchiseId`
2. Component loads and displays:
   - Franchise information
   - Current staff assignments with full details
   - Option to assign more staff
   - Option to remove staff

### Use Case 2: Assign staff during onboarding
1. In franchise management page, click "Manage Staff"
2. Select staff from dropdown (only unassigned staff shown)
3. Click "Assign Staff"
4. System validates and creates the mapping
5. List refreshes automatically

### Use Case 3: Transfer staff between franchises
1. Get staff current franchises: `getFranchiseByStaffId(staffId)`
2. Show manager current assignments
3. Remove from old franchise: `removeStaffFromFranchise(oldFranchiseId, staffId)`
4. Assign to new franchise: `assignStaffToFranchise(newFranchiseId, staffId)`

### Use Case 4: View which franchises a staff member belongs to
1. Call: `getFranchiseByStaffId(staffId)`
2. Display list of franchises in staff detail page
3. Allow manager to modify assignments

---

## Error Handling

All functions include try-catch and proper error propagation. The UI component (`FranchiseStaffManagement`) shows error messages automatically.

```typescript
try {
  await assignStaffToFranchise(franchiseId, staffId);
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error('Assignment failed:', message);
  // Display to user via state
}
```

---

## Loading States

The component handles three loading states:
- `idle`: Initial state
- `loading`: Data being fetched
- `error`: Failed to fetch
- `success`: Data loaded successfully

Individual actions also have loading states:
- `assigningStaffId`: Shows which staff is being assigned
- `removingStaffId`: Shows which staff is being removed

---

## API Constants

All endpoint constants are defined in `src/constants/apiEndPoint.ts`:

```typescript
export const FRANCHISE_STAFF_ASSIGN_URL = "/api/franchise-service/franchise-staff/assign";
export const FRANCHISE_STAFF_BY_STAFF_URL = (staffId: string) => 
  `/api/franchise-service/franchise-staff/staff/${staffId}/franchise`;
export const FRANCHISE_STAFF_BY_FRANCHISE_URL = (franchiseId: string) => 
  `/api/franchise-service/franchise-staff/franchise/${franchiseId}`;
export const FRANCHISE_STAFF_REMOVE_URL = "/api/franchise-service/franchise-staff/remove";
```

---

## Important Notes

1. **Data Enrichment**: When fetching staff for a franchise, the BE returns only `staffId`. To display full staff info (name, email, phone), use `getFranchiseStaffDetails()` which automatically enriches the data by calling the staff API.

2. **Active Status**: By default, the component shows only `ACTIVE` staff. Use `getStaffMappingsByFranchise()` to get all statuses including inactive assignments.

3. **Unassigned Staff**: The assignment form only shows staff that are NOT already assigned to the current franchise.

4. **Bidirectional Relationship**: 
   - From franchise perspective: `getStaffMappingsByFranchise()` → staff list
   - From staff perspective: `getFranchiseByStaffId()` → franchise list

5. **Delete Behavior**: The DELETE endpoint removes the mapping, possibly marking it as `unassignedAt` rather than permanent deletion.

---

## Testing

### Test Assign Staff
```typescript
test('Assign staff to franchise', async () => {
  const result = await assignStaffToFranchise('fr-123', 'staff-456');
  expect(result.staffId).toBe('staff-456');
  expect(result.status).toBe('ACTIVE');
});
```

### Test Get Franchise by Staff
```typescript
test('Get franchises for staff', async () => {
  const result = await getFranchiseByStaffId('staff-456');
  expect(result?.franchises).toBeDefined();
  expect(Array.isArray(result?.franchises)).toBe(true);
});
```

### Test Get Staff by Franchise
```typescript
test('Get staff for franchise', async () => {
  const result = await getStaffMappingsByFranchise('fr-123');
  expect(Array.isArray(result)).toBe(true);
});
```

### Test Remove Staff
```typescript
test('Remove staff from franchise', async () => {
  const result = await removeStaffFromFranchise('fr-123', 'staff-456');
  expect(result).toBeDefined();
});
```

---

## Troubleshooting

### Issue: Staff list is empty after assigning
**Solution**: Call `getFranchiseStaffDetails()` again to refresh. The component does this automatically.

### Issue: Can't see full staff name/email
**Solution**: Make sure you're using `getFranchiseStaffDetails()` instead of `getStaffMappingsByFranchise()`. The former enriches data with full staff details.

### Issue: Getting 404 errors
**Solution**: 
1. Verify franchiseId and staffId are correct
2. Check if backend endpoints are deployed
3. Ensure API gateway is routing `/api/franchise-service/...` correctly

### Issue: Assignment fails silently
**Solution**: Check browser console for error messages. The UI should display error alerts.

---

## Related Files

- API: `src/features/franchise/api/franchiseStaffApi.ts`
- Component: `src/features/franchise/components/FranchiseStaffManagement.tsx`
- Admin Page: `src/features/franchise/pages/admin/FranchiseStaffPage.tsx`
- Manager Page: `src/features/franchise/pages/manager/ManagerFranchiseStaffPage.tsx`
- Types: `src/features/franchise/api/franchiseStaffApi.ts` (type definitions)
- Constants: `src/constants/apiEndPoint.ts`
- Routes: `src/router.tsx` (routes configuration)

---

## Summary

The franchise-staff mapping integration provides:
✅ Assign staff to franchises  
✅ Get franchises for a staff member  
✅ Get staff assignments for a franchise  
✅ Remove staff from franchises  
✅ Automatic data enrichment with full staff details  
✅ Dedicated UI component with full state management  
✅ Admin and Manager portal pages  
✅ Comprehensive error handling and loading states  
✅ TypeScript support with full type safety  
✅ API constants for consistency  

