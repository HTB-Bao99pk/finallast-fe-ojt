import { http } from "../utils/axiosClient";

type AnyRecord = Record<string, unknown>;

export type ManagerBranchContext = {
  branchId: string;
  displayName: string;
  isActive: boolean;
};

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
  if (fallbackId) return `${fallbackId.substring(0, 8)}...`;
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
  ].map(toStatus).filter(Boolean);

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

  // If backend does not provide a clear activation flag, do not block manager by default.
  return true;
};

export async function resolveManagerBranchContext(
  authFranchiseId?: string
): Promise<ManagerBranchContext | null> {
  try {
    const managerResponse = await http("/api/franchise-service/franchises/manager");
    const franchises = extractManagerFranchiseList(managerResponse);
    const selected =
      franchises.find((item) => toStatus(item.status) === "ACTIVE") || franchises[0];

    if (selected) {
      const branchId = getBranchIdFromFranchise(selected);
      if (branchId) {
        return {
          branchId,
          displayName: buildBranchDisplay(selected, branchId),
          isActive: resolveActiveFlag(selected),
        };
      }
    }
  } catch {
    // Fallback to auth franchise id below
  }

  const fallbackId = pickString(authFranchiseId);
  if (!fallbackId) return null;

  try {
    const detailResponse = await http(`/api/franchise-service/franchises/${fallbackId}`);
    const detail = extractFranchiseDetail(detailResponse);
    const branchId = getBranchIdFromFranchise(detail) || fallbackId;

    return {
      branchId,
      displayName: buildBranchDisplay(detail, branchId),
      isActive: resolveActiveFlag(detail),
    };
  } catch {
    return {
      branchId: fallbackId,
      displayName: "Chi nhánh chưa được thiết lập",
      isActive: false,
    };
  }
}
