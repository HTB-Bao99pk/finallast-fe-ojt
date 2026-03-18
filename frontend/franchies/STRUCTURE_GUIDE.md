# Contract Management - Folder Structure & Files

```
src/
├── api/
│   └── axios.ts                           # API client (updated with interceptors)
│
├── constants/
│   └── apiEndPoint.ts                     # ✅ UPDATED: Added 6 contract endpoints
│
├── services/
│   ├── ContractService.ts                 # ✅ NEW: All 7 endpoint methods
│   ├── PromotionService.ts
│   ├── InvoiceService.ts
│   ├── loyaltyService.ts
│   ├── MomoService.ts
│   ├── NotificationService.ts
│   ├── PaymentService.ts
│   ├── PointsBalanceService.ts
│   ├── redemptionService.ts
│   └── rewardService.ts
│
├── pages/
│   └── admin/
│       ├── contract/
│       │   ├── ContractList.tsx           # ✅ UPDATED: Full API integration
│       │   └── ContractDetail.tsx         # ✅ UPDATED: Full API integration
│       ├── franchise/
│       ├── Compliance.tsx
│       ├── Dashboard.tsx
│       └── ... other pages
│
├── types/
│   └── ApiResponse.ts                     # Standard response wrapper
│
└── ... other directories
```

---

## Files Modified/Created

### 1️⃣  NEW: `/src/services/ContractService.ts`
**Purpose**: Central API service for all contract operations
- 7 main async methods
- TypeScript interfaces for requests/responses
- Error handling
- Pagination support

**Imports**:
```typescript
import api from "../api/axios";
import { CONTRACT_BASE_URL, ... } from "../constants/apiEndPoint";
import type { ApiResponse } from "../types/ApiResponse";
```

**Exports**:
- `contractService` - default export with all methods
- `Contract` interface
- Request interfaces: `CreateContractRequest`, `RenewContractRequest`, etc.

---

### 2️⃣ UPDATED: `/src/constants/apiEndPoint.ts`
**Added Lines**:
```typescript
// Franchise Service - Contract APIs
export const CONTRACT_BASE_URL = "/api/franchise-service/contracts";
export const CONTRACT_BY_ID_URL = (id: string) => `/api/franchise-service/contracts/${id}`;
export const CONTRACT_SEARCH_URL = "/api/franchise-service/contracts/search";
export const CONTRACT_ACTIVATE_URL = (id: string) => `/api/franchise-service/contracts/${id}/activate`;
export const CONTRACT_RENEW_URL = (id: string) => `/api/franchise-service/contracts/${id}/renew`;
export const CONTRACT_TERMINATE_URL = (id: string) => `/api/franchise-service/contracts/${id}/terminate`;
```

---

### 3️⃣ UPDATED: `/src/pages/admin/contract/ContractList.tsx`

**Changes:**
- Removed mock data (MOCK array)
- Added API service import
- Added state management (contracts, loading, error)
- Added useEffect for data fetching
- Added handleRefresh function
- Updated filtered data to use contracts state
- Integrated CreateContractModal with API
- Integrated ActivateDialog with API
- Integrated RenewDialog with API
- Integrated TerminateDialog with API
- Added error display
- Added loading spinner
- Pass onSuccess callbacks to modals

**Imports**:
```typescript
import contractService, { type Contract } from '../../../services/ContractService';
import type { CreateContractRequest, RenewContractRequest, TerminateContractRequest } from '../../../services/ContractService';
```

**Key Functions**:
- `useEffect()` - Fetch contracts on mount
- `handleRefresh()` - Reload contracts
- `handleSubmit()` in CreateContractModal - API call
- `handleActivate()` in ActivateDialog - API call
- `handleRenew()` in RenewDialog - API call
- `handleTerminate()` in TerminateDialog - API call

---

### 4️⃣ UPDATED: `/src/pages/admin/contract/ContractDetail.tsx`

**Changes:**
- Removed mock data (MOCK_CONTRACTS, DEFAULT_CONTRACT)
- Added API service import
- Added state management (contract, loading, error)
- Added useEffect for fetching by ID
- Added handleRefresh function
- Integrated ActivateDialog with API
- Integrated RenewDialog with API
- Integrated TerminateDialog with API
- Added error boundary with retry
- Added loading state
- Pass onSuccess callbacks to modals
- Added refresh button

**Key Functions**:
- `useEffect()` - Fetch contract by ID
- `handleRefresh()` - Reload contract details
- Dialog handlers call API and refresh on success

---

## Import Pattern

All components follow this pattern:

```typescript
// 1. Import service
import contractService, { type Contract } from '../../../services/ContractService';

// 2. Use in component
const [contracts, setContracts] = useState<Contract[]>([]);

// 3. Call service methods
const response = await contractService.getContractList();
const data = response.data.data; // Unwrap ApiResponse wrapper

// 4. Handle errors
catch (err) {
  setError((err as any)?.message || 'Failed to load');
}
```

---

## Navigation Flow

```
/admin/contracts
    ↓ (List page)
    ├─→ Click "View" → /admin/contract-detail?id={contractId}
    ├─→ Click "Create" → Modal opens
    ├─→ Click "Activate" → Modal opens
    ├─→ Click "Renew" → Modal opens
    └─→ Click "Terminate" → Modal opens

/admin/contract-detail?id={contractId}
    ├─→ Back button → /admin/contracts
    ├─→ Click "Activate" → Modal opens
    ├─→ Click "Renew" → Modal opens
    └─→ Click "Terminate" → Modal opens
```

---

## API Response Format

Expected format from backend:

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {
    // Contract object or paginated response
  }
}
```

For list endpoints with pagination:
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {
    "content": [...],
    "totalElements": 100,
    "totalPages": 10,
    "currentPage": 0,
    "pageSize": 10
  }
}
```

---

## Component Hierarchy

```
AdminDashboard
└── ContractList (List Page)
    ├── CreateContractModal
    ├── ActivateDialog
    ├── RenewDialog
    └── TerminateDialog

AdminDashboard
└── ContractDetail (Detail Page)
    ├── Display contract info
    ├── Display event history
    ├── ActivateDialog
    ├── RenewDialog
    └── TerminateDialog
```

---

## State Management Architecture

### Contract List Page
```
State:
├── contracts: Contract[] - List of contracts
├── loading: boolean - API loading state
├── error: string - Error message
├── search: string - Search filter
├── statusFilter: string - Status tab
├── sortKey: string - Sort column
├── sortDir: string - ASC/DESC
├── page: number - Current page
├── showCreate: boolean - Modal visibility
├── activateTarget: Contract | null
├── renewTarget: Contract | null
└── terminateTarget: Contract | null

Computed:
├── filtered: Contract[] - From useMemo
└── paged: Contract[] - Sliced filtered
```

### Contract Detail Page
```
State:
├── contract: Contract | null - Current contract
├── loading: boolean - Loading state
├── error: string - Error message
├── showActivate: boolean - Modal visibility
├── showRenew: boolean - Modal visibility
└── showTerminate: boolean - Modal visibility
```

---

## Error Handling Flow

```
API Call
  ↓
Success ✅
  └─→ Update state
  └─→ Show success message
  └─→ Auto-refresh

Error ❌
  └─→ Catch exception
  └─→ Extract message
  └─→ setError(message)
  └─→ Display error popup
  └─→ Show "Try again" button
```

---

## Loading State Indicators

1. **Full Page Load**: 
   - Shows spinner + "Loading contract..." text
   
2. **API Call (Modal)**:
   - Button shows spinner
   - Button becomes disabled
   - Color changes to indicate loading
   
3. **List Search/Filter**:
   - Input disabled during load
   - Table shows skeleton or spinner

---
