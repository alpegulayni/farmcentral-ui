import { baseApi } from '../../core/api/baseApi';

export interface Livestock {
  id: string;
  displayNumber: number;
  tagNumber: string;
  name: string | null;
  type: string;
  gender: string;
  status: string;
}

export interface LivestockListResponse {
  items: Livestock[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface GetLivestockParams {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: string;
  status?: string;
}

export const livestockApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLivestock: builder.query<LivestockListResponse, GetLivestockParams>({
      query: (params) => ({ url: '/api/v1/livestock', params }),
      providesTags: ['Livestock'],
    }),
  }),
});

export const { useGetLivestockQuery } = livestockApi;
