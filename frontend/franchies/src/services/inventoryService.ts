import type {
  InventoryCategory,
  InventoryItem,
  InventoryLocation,
  InventoryLog,
  InventoryRequest,
  InventoryRequestStatus,
} from "@/types/inventory";

let itemIdSeq = 1;
let logIdSeq = 1;

const items: InventoryItem[] = [
  {
    id: itemIdSeq++,
    name: "Arabica Beans",
    description: "Premium arabica beans for espresso blend",
    unit: "KILOGRAM",
    currentQuantity: 84,
    reorderThreshold: 30,
    status: "ACTIVE",
    stockoutRisk: "LOW",
    createdDate: "2026-03-01T08:20:00.000Z",
    updatedDate: "2026-03-19T10:10:00.000Z",
  },
  {
    id: itemIdSeq++,
    name: "Robusta Beans",
    description: "Robusta for strong roast profile",
    unit: "KILOGRAM",
    currentQuantity: 21,
    reorderThreshold: 25,
    status: "ACTIVE",
    stockoutRisk: "HIGH",
    createdDate: "2026-03-02T09:00:00.000Z",
    updatedDate: "2026-03-19T11:30:00.000Z",
  },
  {
    id: itemIdSeq++,
    name: "Whole Milk",
    description: "Fresh milk for latte and cappuccino",
    unit: "LITER",
    currentQuantity: 12,
    reorderThreshold: 20,
    status: "ACTIVE",
    stockoutRisk: "HIGH",
    createdDate: "2026-03-04T06:45:00.000Z",
    updatedDate: "2026-03-19T12:10:00.000Z",
  },
  {
    id: itemIdSeq++,
    name: "Vanilla Syrup",
    description: "Flavoring syrup for seasonal drinks",
    unit: "LITER",
    currentQuantity: 9,
    reorderThreshold: 8,
    status: "INACTIVE",
    stockoutRisk: "MEDIUM",
    createdDate: "2026-03-05T07:30:00.000Z",
    updatedDate: "2026-03-17T15:55:00.000Z",
  },
  {
    id: itemIdSeq++,
    name: "Paper Cups 12oz",
    description: "Take-away cups size 12oz",
    unit: "PIECE",
    currentQuantity: 420,
    reorderThreshold: 200,
    status: "ACTIVE",
    stockoutRisk: "LOW",
    createdDate: "2026-03-03T10:10:00.000Z",
    updatedDate: "2026-03-19T09:45:00.000Z",
  },
];
const categories: InventoryCategory[] = [];
const locations: InventoryLocation[] = [];
const requests: InventoryRequest[] = [];
const logs: InventoryLog[] = [];

const nowIso = () => new Date().toISOString();

const pushLog = (payload: Omit<InventoryLog, "id" | "timestamp">) => {
  logs.unshift({
    id: logIdSeq++,
    timestamp: nowIso(),
    ...payload,
  });
};

export const getInventoryItems = async () => ({ data: [...items] });

export const createInventoryItem = async (data: Partial<InventoryItem>) => {
  const created: InventoryItem = {
    id: itemIdSeq++,
    name: data.name || "",
    description: data.description || "",
    unit: data.unit || "GRAM",
    currentQuantity: Number(data.currentQuantity || 0),
    reorderThreshold: Number(data.reorderThreshold || 0),
    status: data.status || "ACTIVE",
    stockoutRisk: data.stockoutRisk || "N/A",
    createdDate: nowIso(),
    updatedDate: nowIso(),
  };

  items.unshift(created);
  pushLog({
    ingredientName: created.name,
    actionType: "EDIT",
    quantityChanged: 0,
    performedBy: "inventory_ui",
    reason: "Create ingredient",
  });

  return { data: created };
};

export const updateInventoryItem = async (
  id: number,
  data: Partial<InventoryItem>
) => {
  const idx = items.findIndex((x) => x.id === id);
  if (idx < 0) return { data: null };

  items[idx] = {
    ...items[idx],
    ...data,
    updatedDate: nowIso(),
  };

  pushLog({
    ingredientName: items[idx].name,
    actionType: "EDIT",
    quantityChanged: 0,
    performedBy: "inventory_ui",
    reason: "Edit ingredient",
  });

  return { data: items[idx] };
};

export const toggleInventoryItemStatus = async (id: number) => {
  const idx = items.findIndex((x) => x.id === id);
  if (idx < 0) return { data: null };

  const next = items[idx].status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  items[idx] = { ...items[idx], status: next, updatedDate: nowIso() };

  pushLog({
    ingredientName: items[idx].name,
    actionType: "EDIT",
    quantityChanged: 0,
    performedBy: "inventory_ui",
    reason: `Toggle status to ${next}`,
  });

  return { data: items[idx] };
};

export const getInventoryCategories = async () => ({ data: [...categories] });

export const createInventoryCategory = async (data: Partial<InventoryCategory>) => ({
  data,
});

export const updateInventoryCategory = async (
  _id: number,
  data: Partial<InventoryCategory>
) => ({ data });

export const getInventoryLocations = async () => ({ data: [...locations] });

export const createInventoryLocation = async (data: Partial<InventoryLocation>) => ({
  data,
});

export const updateInventoryLocation = async (
  _id: number,
  data: Partial<InventoryLocation>
) => ({ data });

export const getInventoryRequests = async () => ({ data: [...requests] });

export const createInventoryRequest = async (data: Partial<InventoryRequest>) => ({
  data,
});

export const updateInventoryRequestStatus = async (
  id: number,
  status: InventoryRequestStatus,
  reason = ""
) => {
  const idx = requests.findIndex((x) => x.id === id);
  if (idx < 0) return { data: null };
  requests[idx] = { ...requests[idx], status, reason };
  return { data: requests[idx] };
};

export const getInventoryRequestHistory = async () => ({ data: [...requests] });

export const getInventoryLogs = async (params?: {
  ingredientId?: string;
  actionType?: string;
  performedBy?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
}) => {
  let filtered = [...logs];

  if (params?.ingredientId) {
    filtered = filtered.filter((log) => String(log.id).includes(params.ingredientId || ""));
  }
  if (params?.actionType) {
    filtered = filtered.filter((log) => log.actionType === params.actionType);
  }
  if (params?.performedBy) {
    filtered = filtered.filter((log) =>
      (log.performedBy || "").toLowerCase().includes(params.performedBy!.toLowerCase())
    );
  }
  if (params?.startDate) {
    const start = new Date(params.startDate).getTime();
    filtered = filtered.filter((log) => new Date(log.timestamp || 0).getTime() >= start);
  }
  if (params?.endDate) {
    const end = new Date(params.endDate).getTime();
    filtered = filtered.filter((log) => new Date(log.timestamp || 0).getTime() <= end);
  }

  const page = params?.page || 0;
  const size = params?.size || 20;
  const start = page * size;
  const content = filtered.slice(start, start + size);
  const totalPages = Math.ceil(filtered.length / size);

  return {
    data: {
      content,
      totalPages,
      totalElements: filtered.length,
      page,
      size,
    },
  };
};

export const setInventoryReorderThreshold = async (
  ingredientId: number,
  threshold: number
) => {
  const idx = items.findIndex((x) => x.id === ingredientId);
  if (idx < 0) return { data: null };

  items[idx] = { ...items[idx], reorderThreshold: threshold, updatedDate: nowIso() };
  pushLog({
    ingredientName: items[idx].name,
    actionType: "EDIT",
    quantityChanged: 0,
    performedBy: "inventory_ui",
    reason: `Set reorder threshold: ${threshold}`,
  });

  return { data: items[idx] };
};

export const addInventoryStock = async (payload: {
  ingredientId: number;
  quantityToAdd: number;
  reason?: string;
  performedBy?: string;
}) => {
  const idx = items.findIndex((x) => x.id === payload.ingredientId);
  if (idx < 0) return { data: null };

  items[idx] = {
    ...items[idx],
    currentQuantity: Number(items[idx].currentQuantity) + Number(payload.quantityToAdd),
    updatedDate: nowIso(),
  };

  pushLog({
    ingredientName: items[idx].name,
    actionType: "ADD",
    quantityChanged: Number(payload.quantityToAdd),
    performedBy: payload.performedBy || "inventory_ui",
    reason: payload.reason || "Add stock",
  });

  return { data: items[idx] };
};

export const deductInventoryStock = async (
  ingredientId: number,
  payload: {
    quantityToDeduct: number;
    reason?: string;
    performedBy?: string;
  }
) => {
  const idx = items.findIndex((x) => x.id === ingredientId);
  if (idx < 0) return { data: null };

  const next = Math.max(0, Number(items[idx].currentQuantity) - Number(payload.quantityToDeduct));

  items[idx] = {
    ...items[idx],
    currentQuantity: next,
    updatedDate: nowIso(),
  };

  pushLog({
    ingredientName: items[idx].name,
    actionType: "DEDUCT",
    quantityChanged: Number(payload.quantityToDeduct),
    performedBy: payload.performedBy || "inventory_ui",
    reason: payload.reason || "Deduct stock",
  });

  return { data: items[idx] };
};
