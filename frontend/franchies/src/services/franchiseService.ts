import { http } from '../utils/axiosClient';
import { API_GATE_WAY } from '../constants/api';

export { API_GATE_WAY } from '../constants/api';

// Use relative paths so `http()` can route via `/api` proxy in dev and gateway env in production.
export const MANAGER_FRANCHISE_URL = '/franchise-service/franchises/manager';
export const ADMIN_FRANCHISE_URL = '/franchise-service/franchises';
export const PUBLIC_FRANCHISE_URL = ADMIN_FRANCHISE_URL;
export function FRANCHISE_DETAIL_URL(id) {
  return `/franchise-service/franchises/${id}`;
}

// Activate / Deactivate helpers
export function FRANCHISE_ACTIVATE_URL(id) {
  return `/franchise-service/franchises/${id}/activate`;
}

export function FRANCHISE_DEACTIVATE_URL(id) {
  return `/franchise-service/franchises/${id}/deactivate`;
}

export function FRANCHISE_SUSPEND_URL(id) {
  return `/franchise-service/franchises/${id}/suspend`;
}

export function FRANCHISE_OWNER_URL(id) {
  return `/franchise-service/franchises/${id}/owner`;
}

export function FRANCHISE_CHANGE_OWNER_URL(id) {
  return `/franchise-service/franchises/${id}/change-owner`;
}

export function FRANCHISE_OWNER_PROFILE_URL(ownerId) {
  return `/franchise-service/franchises/owners/${ownerId}/profile`;
}

export function FRANCHISE_MENU_PROFILE_URL(id) {
  return `/franchise-service/franchises/${id}/menu-profile`;
}

export function FRANCHISE_APPROVE_SUPPLIERS_URL(id) {
  return `/franchise-service/franchises/${id}/suppliers/approve`;
}

export function OPENING_HOURS_URL(id) {
  return `/franchise-service/opening-hour/${id}/opening-hours`;
}

export async function getAdminFranchises() {
  return http(ADMIN_FRANCHISE_URL);
}

export async function getPublicFranchises() {
  return http(PUBLIC_FRANCHISE_URL, { skipAuth: true });
}

export async function createFranchise(payload) {
  return http(ADMIN_FRANCHISE_URL, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getManagerFranchises() {
  return http(MANAGER_FRANCHISE_URL);
}

export async function getFranchiseDetail(franchiseId) {
  return http(FRANCHISE_DETAIL_URL(franchiseId));
}

export async function suspendFranchise(franchiseId) {
  return http(FRANCHISE_SUSPEND_URL(franchiseId), {
    method: 'PUT',
  });
}

export async function activateFranchise(franchiseId) {
  return http(FRANCHISE_ACTIVATE_URL(franchiseId), {
    method: 'PUT',
  });
}

export async function deactivateFranchise(franchiseId) {
  return http(FRANCHISE_DEACTIVATE_URL(franchiseId), {
    method: 'PUT',
  });
}

function buildActionUserHeaders(actionUser) {
  if (!actionUser) return undefined;

  return {
    'X-User': actionUser,
  };
}

export async function attachOwner(franchiseId, payload, actionUser) {
  return http(FRANCHISE_OWNER_URL(franchiseId), {
    method: 'POST',
    headers: buildActionUserHeaders(actionUser),
    body: JSON.stringify(payload),
  });
}

export async function changeOwner(franchiseId, payload, actionUser) {
  return http(FRANCHISE_CHANGE_OWNER_URL(franchiseId), {
    method: 'PUT',
    headers: buildActionUserHeaders(actionUser),
    body: JSON.stringify(payload),
  });
}

export async function getFranchiseOwnerProfile(ownerId) {
  const response = await http(FRANCHISE_OWNER_PROFILE_URL(ownerId));
  return response?.data ?? response;
}

export async function assignMenuProfile(franchiseId, menuProfileId) {
  return http(FRANCHISE_MENU_PROFILE_URL(franchiseId), {
    method: 'POST',
    body: JSON.stringify({ menuProfileId }),
  });
}

export async function approveSuppliers(franchiseId, supplierIds) {
  return http(FRANCHISE_APPROVE_SUPPLIERS_URL(franchiseId), {
    method: 'PUT',
    body: JSON.stringify({ franchiseId, supplierIds }),
  });
}

export async function getMenuProfiles() {
  return http('/menu-profiles');
}

export async function getSuppliers(page = 0, size = 200) {
  return http(`/suppliers?page=${page}&size=${size}`);
}

export async function getOpeningHours(franchiseId) {
  return http(OPENING_HOURS_URL(franchiseId));
}

export async function updateOpeningHours(franchiseId, openingHours) {
  return http(OPENING_HOURS_URL(franchiseId), {
    method: 'PUT',
    body: JSON.stringify(openingHours),
  });
}

const franchiseService = {
  API_GATE_WAY,
  MANAGER_FRANCHISE_URL,
  ADMIN_FRANCHISE_URL,
  FRANCHISE_DETAIL_URL,
  FRANCHISE_ACTIVATE_URL,
  FRANCHISE_DEACTIVATE_URL,
  FRANCHISE_SUSPEND_URL,
  FRANCHISE_OWNER_URL,
  FRANCHISE_CHANGE_OWNER_URL,
  FRANCHISE_OWNER_PROFILE_URL,
  FRANCHISE_MENU_PROFILE_URL,
  FRANCHISE_APPROVE_SUPPLIERS_URL,
  OPENING_HOURS_URL,

  // Backward-compatible aliases for existing pages
  getAll: () => getAdminFranchises(),
  create: (payload) => createFranchise(payload),
  getById: (franchiseId) => getFranchiseDetail(franchiseId),
  suspend: (franchiseId) => suspendFranchise(franchiseId),
  activate: (franchiseId) => activateFranchise(franchiseId),
  deactivate: (franchiseId) => deactivateFranchise(franchiseId),
  attachOwner: (franchiseId, payload, actionUser) =>
    attachOwner(franchiseId, payload, actionUser),
  changeOwner: (franchiseId, payload, actionUser) =>
    changeOwner(franchiseId, payload, actionUser),
  getOwnerProfile: (ownerId) => getFranchiseOwnerProfile(ownerId),
  assignMenuProfile: (franchiseId, menuProfileId) => assignMenuProfile(franchiseId, menuProfileId),
  approveSuppliers: (franchiseId, supplierIds) => approveSuppliers(franchiseId, supplierIds),
  getMenuProfiles: () => getMenuProfiles(),
  getSuppliers: (page = 0, size = 200) => getSuppliers(page, size),
  getOpeningHours: (franchiseId) => getOpeningHours(franchiseId),
  updateOpeningHours: (franchiseId, openingHours) => updateOpeningHours(franchiseId, openingHours),
  getManagerFranchises: () => getManagerFranchises(),
  getAdminFranchises: () => getAdminFranchises(),
  getPublicFranchises: () => getPublicFranchises(),
};

export default franchiseService;
