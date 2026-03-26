import { http } from "../utils/axiosClient";

type AnyRecord = Record<string, unknown>;

export type ManagerBranchContext = {
  branchId: string;
  displayName: string;
  isActive: boolean;
};

export type ManagerBranchDisplayMap = Record<string, string>;

const SHORT_ID_LENGTH = 8;

const toRecord = (value: unknown): AnyRecord =>
  value && typeof value === "object" ? (value as AnyRecord) : {};

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
};

const toStatus = (value: unknown): string => pickString(value).toUpperCase();

const shortenId = (value: string): string => {
  const normalized = value.trim();
  if (!normalized) return "";
  return normalized.length > SHORT_ID_LENGTH
    ? `${normalized.substring(0, SHORT_ID_LENGTH)}...`
    : normalized;
};

const pickBoolean = (...values: unknown[]): boolean | null => {
  for (const value of values) {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();
      if (normalized === "true") return true;
      if (normalized === "false") return false;
    }
  }
  return null;
};

const getBranchIdFromFranchise = (value: unknown): string => {
  const obj = toRecord(value);
  const nestedFranchise = toRecord(obj.franchise);
  const nestedData = toRecord(obj.data);

  return pickString(
    obj.franchiseId,
    obj.id,
    obj.branchId,
    obj.franchise_id,
    obj.branch_id,
    nestedFranchise.franchiseId,
    nestedFranchise.id,
    nestedData.franchiseId,
    nestedData.id
  );
};

const buildBranchDisplay = (value: unknown, fallbackId = ""): string => {
  const obj = toRecord(value);
  const code = pickString(obj.code, obj.franchiseCode);
  const name = pickString(obj.name, obj.franchiseName);

  if (code && name) return `[${code}] ${name}`;
  if (code) return `[${code}]`;
  if (name) return name;
  if (fallbackId) return shortenId(fallbackId);
  return "";
};

const extractManagerFranchiseList = (payload: unknown): AnyRecord[] => {
  if (Array.isArray(payload)) return payload.map(toRecord);

  const root = toRecord(payload);
  if (Array.isArray(root.content)) return root.content.map(toRecord);
  if (Array.isArray(root.result)) return root.result.map(toRecord);
  if (Array.isArray(root.data)) return root.data.map(toRecord);

  const resultObj = toRecord(root.result);
  if (Array.isArray(resultObj.content)) return resultObj.content.map(toRecord);

  const dataObj = toRecord(root.data);
  if (Array.isArray(dataObj.content)) return dataObj.content.map(toRecord);

  return [];
};

const extractFranchiseDetail = (payload: unknown): AnyRecord => {
  const root = toRecord(payload);
  const result = toRecord(root.result);
  if (Object.keys(result).length > 0) return result;
  const data = toRecord(root.data);
  if (Object.keys(data).length > 0) return data;
  return root;
};

const resolveActiveFlag = (value: unknown): boolean => {
  const obj = toRecord(value);
  const directBoolean = pickBoolean(
    obj.isActive,
    obj.active,
    obj.isActivated,
    obj.activated
  );
  if (directBoolean !== null) return directBoolean;

  const statusCandidates = [
    obj.status,
    obj.franchiseStatus,
    obj.contractStatus,
    obj.lifecycleStatus,
    obj.accountStatus,
  ]
    .map(toStatus)
    .filter(Boolean);

  const positiveStatuses = new Set(["ACTIVE", "APPROVED", "ENABLED"]);
  const negativeStatuses = new Set([
    "INACTIVE",
    "SUSPENDED",
    "TERMINATED",
    "EXPIRED",
    "PENDING",
    "PENDING_ACTIVATION",
    "DEACTIVATED",
    "DISABLED",
  ]);

  if (statusCandidates.some((s) => positiveStatuses.has(s))) return true;
  if (statusCandidates.some((s) => negativeStatuses.has(s))) return false;

  return true;
};

const isLikelyIdentifier = (value: string): boolean => {
  const normalized = value.trim();
  if (!normalized) return false;

  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      normalized
    )
  ) {
    return true;
  }

  return normalized.length > 24 && !normalized.includes(" ");
};

const normalizeDisplayCandidate = (value: string): string => {
  const normalized = value.trim();
  if (!normalized) return "";
  if (isLikelyIdentifier(normalized)) return shortenId(normalized);
  return normalized;
};

const buildDisplayMapFromFranchises = (
  franchises: AnyRecord[]
): ManagerBranchDisplayMap => {
  const displayMap: ManagerBranchDisplayMap = {};
  franchises.forEach((item) => {
    const id = getBranchIdFromFranchise(item);
    if (!id) return;
    displayMap[id] = buildBranchDisplay(item, id) || shortenId(id);
  });
  return displayMap;
};

export function formatManagerBranchDisplay(
  branchId: unknown,
  displayMap: ManagerBranchDisplayMap = {},
  fallbackValue?: unknown
): string {
  const id = pickString(branchId);
  if (id && displayMap[id]) return displayMap[id];

  const fallback = pickString(fallbackValue);
  if (fallback && fallback !== id) return normalizeDisplayCandidate(fallback);

  if (id) return normalizeDisplayCandidate(id);
  if (fallback) return normalizeDisplayCandidate(fallback);

  return "N/A";
}

export async function resolveManagerBranchDisplayMap(
  authFranchiseId?: string
): Promise<ManagerBranchDisplayMap> {
  const fallbackId = pickString(authFranchiseId);
  let displayMap: ManagerBranchDisplayMap = {};

  try {
    const managerResponse = await http("/api/franchise-service/franchises/manager");
    const franchises = extractManagerFranchiseList(managerResponse);
    displayMap = buildDisplayMapFromFranchises(franchises);
  } catch {
    // Ignore and continue with fallback detail API.
  }

  if (fallbackId && !displayMap[fallbackId]) {
    try {
      const detailResponse = await http(`/api/franchise-service/franchises/${fallbackId}`);
      const detail = extractFranchiseDetail(detailResponse);
      const detailId = getBranchIdFromFranchise(detail) || fallbackId;
      displayMap[detailId] = buildBranchDisplay(detail, detailId) || shortenId(detailId);
    } catch {
      displayMap[fallbackId] = shortenId(fallbackId);
    }
  }

  return displayMap;
}

export async function resolveManagerBranchContext(
  authFranchiseId?: string
): Promise<ManagerBranchContext | null> {
  const fallbackId = pickString(authFranchiseId);

  try {
    const managerResponse = await http("/api/franchise-service/franchises/manager");
    const franchises = extractManagerFranchiseList(managerResponse);

    const selectedByAuth = fallbackId
      ? franchises.find((item) => getBranchIdFromFranchise(item) === fallbackId)
      : null;

    const selectedActive = franchises.find(
      (item) => toStatus(item.status) === "ACTIVE" || resolveActiveFlag(item)
    );

    const selected = selectedByAuth || selectedActive || franchises[0];

    if (selected) {
      const branchId = getBranchIdFromFranchise(selected);
      if (branchId) {
        return {
          branchId,
          displayName: buildBranchDisplay(selected, branchId) || shortenId(branchId),
          isActive: resolveActiveFlag(selected),
        };
      }
    }
  } catch {
    // Fallback to auth franchise id below.
  }

  if (!fallbackId) return null;

  try {
    const detailResponse = await http(`/api/franchise-service/franchises/${fallbackId}`);
    const detail = extractFranchiseDetail(detailResponse);
    const branchId = getBranchIdFromFranchise(detail) || fallbackId;

    return {
      branchId,
      displayName: buildBranchDisplay(detail, branchId) || shortenId(branchId),
      isActive: resolveActiveFlag(detail),
    };
  } catch {
    return {
      branchId: fallbackId,
      displayName: shortenId(fallbackId),
      isActive: false,
    };
  }
}
