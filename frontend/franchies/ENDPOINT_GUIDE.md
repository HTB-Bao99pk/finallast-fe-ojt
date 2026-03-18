# Contract API - Endpoint Usage Guide

## 1️⃣ GET /api/franchise-service/contracts - List Contracts

### Purpose
Lấy danh sách hợp đồng có phân trang

### Use Cases
- Hiển thị bảng danh sách contracts trên trang admin
- Dashboard hiển thị contracts gần đây
- Quản lý hợp đồng franchise

### Request
```typescript
// TypeScript
const response = await contractService.getContractList(
  page = 0,      // 0-indexed page
  size = 10,     // Items per page
  sort = "createdAt,desc"  // Sort field and direction
);

// Implementation in component
useEffect(() => {
  const fetchContracts = async () => {
    try {
      const response = await contractService.getContractList();
      const contracts = response.data.data;
      if (contracts && 'content' in contracts) {
        setContracts(contracts.content);
      }
    } catch (error) {
      setError(error.message);
    }
  };
  fetchContracts();
}, []);
```

### Response Format
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {
    "content": [
      {
        "contractId": "ct-001",
        "contractNumber": "CTR-2025-001",
        "franchiseId": "fr-001",
        "franchiseCode": "CC-HN-001",
        "franchiseName": "Capital Coffee Hoàn Kiếm",
        "status": "ACTIVE",
        "startDate": "2025-01-10",
        "endDate": "2027-01-09",
        "royaltyRate": 5.5,
        "createdAt": "2025-01-05",
        "createdBy": "admin@capitalcoffee.com"
      }
    ],
    "totalElements": 50,
    "totalPages": 5,
    "currentPage": 0,
    "pageSize": 10
  }
}
```

### Query Parameters
| Param | Type | Default | Example |
|-------|------|---------|---------|
| page | int | 0 | ?page=0 |
| size | int | 10 | ?size=20 |
| sort | string | createdAt,desc | ?sort=status,asc |

### UI Location
**File**: `ContractList.tsx`
```typescript
// In handleFetch()
const response = await contractService.getContractList(page, 10, sortKey+','+sortDir);
```

---

## 2️⃣ GET /api/franchise-service/contracts/{id} - Get Contract Details

### Purpose
Lấy chi tiết một hợp đồng theo id

### Use Cases
- Xem chi tiết hợp đồng trên trang detail
- Modal xem chi tiết hợp đồng
- Form edit/view hợp đồng

### Request
```typescript
// TypeScript
const response = await contractService.getContractById('ct-001');
const contract = response.data.data;

// Implementation
useEffect(() => {
  const fetchContract = async () => {
    try {
      const id = searchParams.get('id');
      const response = await contractService.getContractById(id);
      setContract(response.data.data);
    } catch (error) {
      setError(error.message);
    }
  };
  fetchContract();
}, [id]);
```

### Response Format
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {
    "contractId": "ct-001",
    "contractNumber": "CTR-2025-001",
    "franchiseId": "fr-001",
    "franchiseCode": "CC-HN-001",
    "franchiseName": "Capital Coffee Hoàn Kiếm",
    "status": "ACTIVE",
    "startDate": "2025-01-10",
    "endDate": "2027-01-09",
    "royaltyRate": 5.5,
    "createdAt": "2025-01-05",
    "updatedAt": "2025-01-10",
    "createdBy": "admin@capitalcoffee.com",
    "events": [
      {
        "eventId": "ev-1",
        "eventType": "CREATED",
        "performedBy": "admin@capitalcoffee.com",
        "timestamp": "2025-01-05 09:00",
        "note": "Contract created as Draft"
      },
      {
        "eventId": "ev-2",
        "eventType": "ACTIVATED",
        "performedBy": "admin@capitalcoffee.com",
        "timestamp": "2025-01-10 14:22",
        "note": "Contract activated"
      }
    ]
  }
}
```

### UI Location
**File**: `ContractDetail.tsx`
```typescript
// In useEffect()
const response = await contractService.getContractById(id);
setContract(response.data.data);
```

---

## 3️⃣ POST /api/franchise-service/contracts - Create Contract

### Purpose
Tạo mới một hợp đồng franchise

### Use Cases
- Form tạo hợp đồng mới
- Tạo contract từ modal trên quản lý

### Request Body
```typescript
interface CreateContractRequest {
  contractNumber: string;    // "CTR-2026-001"
  franchiseId: string;       // "fr-001"
  startDate: string;         // "2026-04-01"
  endDate: string;           // "2028-03-31"
  royaltyRate: number;       // 5.5
}

// Implementation
const handleSubmit = async () => {
  try {
    const payload: CreateContractRequest = {
      contractNumber: form.contractNumber,
      franchiseId: form.franchiseId,
      startDate: form.startDate,
      endDate: form.endDate,
      royaltyRate: Number(form.royaltyRate),
    };
    await contractService.createContract(payload);
    setSuccess(true);
    onSuccess(); // Refresh list
  } catch (err) {
    setError(err.message);
  }
};
```

### Request Example
```curl
POST /api/franchise-service/contracts
Content-Type: application/json

{
  "contractNumber": "CTR-2026-001",
  "franchiseId": "fr-001",
  "startDate": "2026-04-01",
  "endDate": "2028-03-31",
  "royaltyRate": 5.5
}
```

### Response
```json
{
  "statusCode": 201,
  "message": "Contract created successfully",
  "data": {
    "contractId": "ct-009",
    "contractNumber": "CTR-2026-001",
    "franchiseId": "fr-001",
    "franchiseCode": "CC-HN-001",
    "franchiseName": "Capital Coffee Hoàn Kiếm",
    "status": "DRAFT",
    "startDate": "2026-04-01",
    "endDate": "2028-03-31",
    "royaltyRate": 5.5,
    "createdAt": "2026-03-18",
    "createdBy": "admin@capitalcoffee.com"
  }
}
```

### Validation Rules
- Contract number must be unique
- Start date < End date
- Royalty rate 0-100%
- Franchise must exist

### UI Location
**File**: `ContractList.tsx` → `CreateContractModal`
```typescript
// In handleSubmit()
await contractService.createContract(payload);
```

---

## 4️⃣ GET /api/franchise-service/contracts/search - Search & Filter

### Purpose
Tìm kiếm/lọc danh sách hợp đồng theo điều kiện

### Use Cases
- Form filter trên trang danh sách
- Tìm theo trạng thái, ngày bắt đầu, franchise

### Request
```typescript
interface SearchContractParams {
  franchiseId?: string;      // "fr-001"
  status?: string;           // "ACTIVE" | "DRAFT" | "TERMINATED"
  startDateFrom?: string;    // "2025-01-01"
  startDateTo?: string;      // "2025-12-31"
  page?: number;
  size?: number;
  sort?: string;
}

// Implementation
const handleSearch = async () => {
  const params: SearchContractParams = {
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    franchiseId: selectedFranchise,
    startDateFrom: dateFrom,
    startDateTo: dateTo,
    page: 0,
    size: 10,
  };
  const response = await contractService.searchContracts(params);
  setContracts(response.data.data.content);
};
```

### Request Example
```curl
GET /api/franchise-service/contracts/search?status=ACTIVE&franchiseId=fr-001&page=0&size=10
```

### Response
Same format as list endpoint (paginated)

### UI Location
**File**: `ContractList.tsx` (planned for filter enhancement)
- Status tabs already filter client-side
- Search is done client-side currently

---

## 5️⃣ PUT /api/franchise-service/contracts/{id}/activate - Activate Contract

### Purpose
Kích hoạt hợp đồng (từ DRAFT → ACTIVE)

### Use Cases
- Nút Activate trên bảng hoặc trang chi tiết
- Action trong bảng hoặc trang chi tiết

### Business Logic
- Contract phải ở trạng thái DRAFT hoặc PENDING_ACTIVATION
- Franchise chỉ có thể có 1 contract ACTIVE

### Request
```typescript
// TypeScript
await contractService.activateContract('ct-001');

// Implementation
const handleActivate = async () => {
  try {
    await contractService.activateContract(contract.contractId);
    setDone(true);
    onSuccess(); // Refresh
  } catch (error) {
    setError(error.message);
  }
};
```

### Request Example
```curl
PUT /api/franchise-service/contracts/ct-001/activate
Content-Type: application/json
Authorization: Bearer {token}

{}
```

### Response
```json
{
  "statusCode": 200,
  "message": "Contract activated successfully",
  "data": {
    "contractId": "ct-001",
    "status": "ACTIVE",
    ...
  }
}
```

### UI Location
**Files**: 
- `ContractList.tsx` → `ActivateDialog`
- `ContractDetail.tsx` → `ActivateDialog`

```typescript
// Button visibility
{(c.status === 'DRAFT' || c.status === 'PENDING_ACTIVATION') && (
  <button onClick={() => setActivateTarget(c)}>Activate</button>
)}
```

---

## 6️⃣ PUT /api/franchise-service/contracts/{id}/renew - Renew Contract

### Purpose
Gia hạn ngày kết thúc hợp đồng

### Use Cases
- Nút Renew trên trang chi tiết
- Modal nhập ngày kết thúc mới

### Business Logic
- Contract phải ở trạng thái ACTIVE
- New end date phải > current end date

### Request Body
```typescript
interface RenewContractRequest {
  newEndDate: string;  // "2029-01-09"
}

// Implementation
const handleRenew = async () => {
  try {
    const payload: RenewContractRequest = {
      newEndDate: newEndDate,
    };
    await contractService.renewContract(contract.contractId, payload);
    setDone(true);
    onSuccess();
  } catch (error) {
    setError(error.message);
  }
};
```

### Request Example
```curl
PUT /api/franchise-service/contracts/ct-001/renew
Content-Type: application/json
Authorization: Bearer {token}

{
  "newEndDate": "2029-01-09"
}
```

### Response
```json
{
  "statusCode": 200,
  "message": "Contract renewed successfully",
  "data": {
    "contractId": "ct-001",
    "endDate": "2029-01-09",
    "status": "ACTIVE",
    ...
  }
}
```

### UI Location
**Files**:
- `ContractList.tsx` → `RenewDialog`
- `ContractDetail.tsx` → `RenewDialog`

```typescript
// Button visibility
{c.status === 'ACTIVE' && (
  <button onClick={() => setRenewTarget(c)}>Renew</button>
)}
```

---

## 7️⃣ PUT /api/franchise-service/contracts/{id}/terminate - Terminate Contract

### Purpose
Chấm dứt hợp đồng (ACTIVE/DRAFT → TERMINATED)

### Use Cases
- Nút Terminate trên bảng hoặc trang chi tiết
- Modal nhập lý do chấm dứt

### Business Logic
- Contract có thể là ACTIVE hoặc DRAFT
- Yêu cầu lý do chấm dứt
- Không thể undo - hành động không thể hoàn tác

### Request Body
```typescript
interface TerminateContractRequest {
  terminationReason: string;  // "Partner dissolution"
}

// Implementation
const handleTerminate = async () => {
  try {
    const payload: TerminateContractRequest = {
      terminationReason: reason,
    };
    await contractService.terminateContract(contract.contractId, payload);
    setDone(true);
    onSuccess();
  } catch (error) {
    setError(error.message);
  }
};
```

### Request Example
```curl
PUT /api/franchise-service/contracts/ct-001/terminate
Content-Type: application/json
Authorization: Bearer {token}

{
  "terminationReason": "Partner dissolution due to mutual agreement"
}
```

### Response
```json
{
  "statusCode": 200,
  "message": "Contract terminated successfully",
  "data": {
    "contractId": "ct-001",
    "status": "TERMINATED",
    "terminationReason": "Partner dissolution due to mutual agreement",
    ...
  }
}
```

### UI Location
**Files**:
- `ContractList.tsx` → `TerminateDialog`
- `ContractDetail.tsx` → `TerminateDialog`

```typescript
// Button visibility
{(c.status === 'ACTIVE' || c.status === 'DRAFT') && (
  <button onClick={() => setTerminateTarget(c)}>Terminate</button>
)}
```

---

## 🧪 Testing Examples

### Test Create Contract
```typescript
test('Create contract successfully', async () => {
  const payload: CreateContractRequest = {
    contractNumber: 'CTR-2026-TEST-001',
    franchiseId: 'fr-test-001',
    startDate: '2026-05-01',
    endDate: '2028-04-30',
    royaltyRate: 5.5,
  };
  
  const response = await contractService.createContract(payload);
  expect(response.data.data.contractId).toBeDefined();
  expect(response.data.data.status).toBe('DRAFT');
});
```

### Test Activate Contract
```typescript
test('Activate contract', async () => {
  const response = await contractService.activateContract('ct-001');
  expect(response.data.data.status).toBe('ACTIVE');
});
```

### Test List with Pagination
```typescript
test('Fetch contracts with pagination', async () => {
  const response = await contractService.getContractList(0, 10);
  expect(response.data.data.content).toHaveLength(10);
  expect(response.data.data.totalPages).toBeGreaterThan(0);
});
```

---

## ⚠️ Error Handling

All endpoints return errors in this format:

```json
{
  "statusCode": 400,
  "message": "Invalid contract data",
  "errors": [
    {
      "field": "endDate",
      "message": "End date must be after start date"
    }
  ]
}
```

Handled in service:
```typescript
catch (err: any) {
  const message = err.response?.data?.message || err.message;
  throw new Error(message);
}
```

---
