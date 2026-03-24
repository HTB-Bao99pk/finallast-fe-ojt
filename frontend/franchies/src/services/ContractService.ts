import api from '../api/axios';
import {
  FRANCHISE_CONTRACT_ACTIVATE_URL,
  FRANCHISE_CONTRACT_BASE_URL,
  FRANCHISE_CONTRACT_BY_ID_URL,
  FRANCHISE_CONTRACT_RENEW_URL,
  FRANCHISE_CONTRACT_SEARCH_URL,
  FRANCHISE_CONTRACT_TERMINATE_URL,
} from '../constants/apiEndPoint';
import type { ApiResponse } from '../types/ApiResponse';
import type { AxiosResponse } from 'axios';

export interface Contract {
  contractId: string;
  contractNumber: string;
  franchiseId: string;
  franchiseCode: string;
  franchiseName: string;
  status: 'DRAFT' | 'ACTIVE' | 'TERMINATED' | 'EXPIRED' | 'PENDING_ACTIVATION';
  startDate: string;
  endDate: string;
  royaltyRate: number;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
  events?: Array<{
    eventId: string;
    eventType: string;
    performedBy: string;
    timestamp: string;
    note?: string;
  }>;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface CreateContractRequest {
  contractNumber: string;
  franchiseId: string;
  startDate: string;
  endDate: string;
  royaltyRate: number;
}

export interface RenewContractRequest {
  newEndDate: string;
}

export interface TerminateContractRequest {
  terminationReason: string;
}

export interface SearchContractParams {
  franchiseId?: string;
  status?: 'DRAFT' | 'ACTIVE' | 'TERMINATED' | 'EXPIRED' | 'PENDING_ACTIVATION';
  startDateFrom?: string;
  startDateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}

const contractService = {
  async getContractList(
    page: number = 0,
    size: number = 10,
    sort: string = 'createdAt,desc',
  ): Promise<AxiosResponse<ApiResponse<PaginatedResponse<Contract>>>> {
    return await api.get<ApiResponse<PaginatedResponse<Contract>>>(FRANCHISE_CONTRACT_BASE_URL, {
      params: { page, size, sort },
    });
  },

  async getContractById(
    id: string,
  ): Promise<AxiosResponse<ApiResponse<Contract>>> {
    return await api.get<ApiResponse<Contract>>(FRANCHISE_CONTRACT_BY_ID_URL(id));
  },

  async createContract(
    data: CreateContractRequest,
  ): Promise<AxiosResponse<ApiResponse<Contract>>> {
    return await api.post<ApiResponse<Contract>>(FRANCHISE_CONTRACT_BASE_URL, data);
  },

  async searchContracts(
    params: SearchContractParams,
  ): Promise<AxiosResponse<ApiResponse<PaginatedResponse<Contract>>>> {
    return await api.get<ApiResponse<PaginatedResponse<Contract>>>(
      FRANCHISE_CONTRACT_SEARCH_URL,
      { params },
    );
  },

  async activateContract(
    id: string,
  ): Promise<AxiosResponse<ApiResponse<Contract>>> {
    return await api.put<ApiResponse<Contract>>(FRANCHISE_CONTRACT_ACTIVATE_URL(id), {});
  },

  async renewContract(
    id: string,
    data: RenewContractRequest,
  ): Promise<AxiosResponse<ApiResponse<Contract>>> {
    return await api.put<ApiResponse<Contract>>(FRANCHISE_CONTRACT_RENEW_URL(id), data);
  },

  async terminateContract(
    id: string,
    data: TerminateContractRequest,
  ): Promise<AxiosResponse<ApiResponse<Contract>>> {
    return await api.put<ApiResponse<Contract>>(FRANCHISE_CONTRACT_TERMINATE_URL(id), data);
  },
};

export default contractService;

export type { Contract };
