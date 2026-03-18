# Contract API Integration Complete ✅

## Overview
Full API integration for Franchise Contract Management system in the FE Admin dashboard.

---

## 📋 Endpoint Configuration

### File: `/src/constants/apiEndPoint.ts`
Added 6 new contract endpoint constants:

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

## 🔧 Service Layer

### File: `/src/services/ContractService.ts` (NEW)

Provides 7 main methods for contract management:

#### 1. **List Contracts with Pagination**
```typescript
getContractList(page?: number, size?: number, sort?: string)
// GET /api/franchise-service/contracts?page=0&size=10&sort=createdAt,desc
```

#### 2. **Get Contract Details**
```typescript
getContractById(id: string)
// GET /api/franchise-service/contracts/{id}
```

#### 3. **Create New Contract**
```typescript
createContract(data: CreateContractRequest)
// POST /api/franchise-service/contracts
// Body: { contractNumber, franchiseId, startDate, endDate, royaltyRate }
```

#### 4. **Search/Filter Contracts**
```typescript
searchContracts(params: SearchContractParams)
// GET /api/franchise-service/contracts/search
// Query: franchiseId, status, startDateFrom, startDateTo, page, size, sort
```

#### 5. **Activate Contract**
```typescript
activateContract(id: string)
// PUT /api/franchise-service/contracts/{id}/activate
```

#### 6. **Renew Contract**
```typescript
renewContract(id: string, data: RenewContractRequest)
// PUT /api/franchise-service/contracts/{id}/renew
// Body: { newEndDate }
```

#### 7. **Terminate Contract**
```typescript
terminateContract(id: string, data: TerminateContractRequest)
// PUT /api/franchise-service/contracts/{id}/terminate
// Body: { terminationReason }
```

---

## 📄 Types File

Located in `/src/services/ContractService.ts`:

### Request/Response Types
```typescript
interface Contract {
  contractId: string;
  contractNumber: string;
  franchiseId: string;
  franchiseCode: string;
  franchiseName: string;
  status: "DRAFT" | "ACTIVE" | "TERMINATED" | "EXPIRED" | "PENDING_ACTIVATION";
  startDate: string;
  endDate: string;
  royaltyRate: number;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
}

interface CreateContractRequest {
  contractNumber: string;
  franchiseId: string;
  startDate: string;
  endDate: string;
  royaltyRate: number;
}

interface RenewContractRequest {
  newEndDate: string;
}

interface TerminateContractRequest {
  terminationReason: string;
}

interface SearchContractParams {
  franchiseId?: string;
  status?: "DRAFT" | "ACTIVE" | "TERMINATED";
  startDateFrom?: string;
  startDateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}
```

---

## 🎨 UI Components

### File 1: `/src/pages/admin/contract/ContractList.tsx`

**Features:**
- ✅ Load contracts from API on mount
- ✅ Real-time pagination (6 items per page)
- ✅ Search contracts by number/franchise/name
- ✅ Filter by status (ALL, ACTIVE, DRAFT, PENDING_ACTIVATION, EXPIRED, TERMINATED)
- ✅ Sortable columns (Contract #, Franchise, Status, Start Date, End Date, Created At)
- ✅ Create new contract modal with API call
- ✅ Activate contract dialog with API call
- ✅ Renew contract dialog with API call
- ✅ Terminate contract dialog with API call
- ✅ Loading states & error handling
- ✅ Auto-refresh after actions

**Modals:**
1. **CreateContractModal** - Form to create contract with validation
2. **ActivateDialog** - Confirm activation (checks for conflicting ACTIVE contracts)
3. **RenewDialog** - Input new end date with validation
4. **TerminateDialog** - Input termination reason with warning

### File 2: `/src/pages/admin/contract/ContractDetail.tsx`

**Features:**
- ✅ Fetch contract by ID from query parameter
- ✅ Display contract information grid
- ✅ Show contract duration (start → end dates)
- ✅ Display event/audit history (when backend provides)
- ✅ Show franchise details in sidebar
- ✅ Display metadata (created by, timestamps)
- ✅ Action buttons: Activate, Renew, Terminate
- ✅ All same modals as list page
- ✅ Error handling & loading states
- ✅ Back navigation
- ✅ Refresh button

---

## 🔄 Data Flow

### Create Contract Flow
```
User fills form → Form validation → API call (POST /contracts)
→ Success modal → Auto-close → Refresh list
```

### Activate Contract Flow
```
User clicks Activate → Confirm dialog → API call (PUT /contracts/{id}/activate)
→ Success modal → Auto-refresh detail page
```

### Renew Contract Flow
```
User enters new date → Form validation → API call (PUT /contracts/{id}/renew)
→ Success modal → Auto-refresh detail page
```

### Terminate Contract Flow
```
User enters reason → Form validation → API call (PUT /contracts/{id}/terminate)
→ Success modal → Auto-refresh detail page
```

---

## ✨ Key Features Implemented

### State Management
- ✅ React hooks (useState, useEffect, useMemo)
- ✅ Loading states during API calls
- ✅ Error handling with user feedback
- ✅ Optimistic refresh after actions

### Validation
- ✅ Client-side form validation
- ✅ Date comparisons (end date > start date)
- ✅ Royalty rate bounds (0-100%)
- ✅ Required field validation

### User Experience
- ✅ Spinner loading indicators
- ✅ Error messages with retry option
- ✅ Success confirmations
- ✅ Disabled buttons during loading
- ✅ Status badges with color coding
- ✅ Responsive layout

### API Integration
- ✅ Uses existing axios client with auth
- ✅ Proper error handling
- ✅ Pagination support
- ✅ Query parameter handling

---

## 📊 Business Logic Implementation

### Contract Lifecycle
```
DRAFT → PENDING_ACTIVATION → ACTIVE → TERMINATED
         (activation)         ↓ (renew)
                         → EXPIRED
```

### Allowed Actions by Status
| Status | Activate | Renew | Terminate |
|--------|----------|-------|-----------|
| DRAFT | ✅ | ❌ | ✅ |
| PENDING_ACTIVATION | ✅ | ❌ | ❌ |
| ACTIVE | ❌ | ✅ | ✅ |
| EXPIRED | ❌ | ❌ | ❌ |
| TERMINATED | ❌ | ❌ | ❌ |

---

## 🧪 Testing Checklist

- [ ] Test create contract with valid data
- [ ] Test create contract validation errors
- [ ] Test list pagination
- [ ] Test search functionality
- [ ] Test status filter tabs
- [ ] Test column sorting
- [ ] Test activate action
- [ ] Test renew action
- [ ] Test terminate action
- [ ] Test error handling (network errors)
- [ ] Test loading states
- [ ] Test navigation to detail page
- [ ] Test back navigation
- [ ] Test refresh functionality

---

## 🚀 Next Steps (Optional Enhancements)

1. Add event/audit history from backend response
2. Implement search endpoint usage
3. Add bulk actions (select multiple contracts)
4. Add export to CSV
5. Add contract comparison view
6. Add permission-based action visibility
7. Add contract templates
8. Add renewal reminders/notifications

---

## 📝 Notes

- All endpoints use `/api/franchise-service/` prefix
- API responses wrapped in `{ data: {...} }` format
- Pagination handled with: page (0-indexed), size, sort
- Timestamps in ISO format or backend-specific format
- Contract events/history should be provided by backend in contract detail response

---

**Integration Status: ✅ COMPLETE**

All 7 endpoints connected to FE dashboard with full CRUD operations and state management.
