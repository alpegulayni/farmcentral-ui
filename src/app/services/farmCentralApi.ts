import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export type LivestockStatus = 'Active' | 'Sold' | 'Deceased' | 'Transferred';
export type LivestockType = 'Cow' | 'Duck' | 'Pig' | 'Chicken' | 'Goat';

export interface Livestock {
  id: string;
  displayNumber: number;
  tagNumber: string;
  name: string;
  type: LivestockType;
  gender: 'Male' | 'Female' | 'Unknown';
  breed?: string | null;
  birthDate?: string | null;
  dateAcquired?: string | null;
  acquisitionCost?: number | null;
  currentWeight?: number | null;
  status: LivestockStatus;
  notes?: string | null;
  photoUrl?: string | null;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface UpdateLivestockRequest {
  name: string;
  gender: 'Male' | 'Female' | 'Unknown';
  breed?: string;
  birthDate?: string;
  dateAcquired?: string;
  acquisitionCost?: number;
  currentWeight?: number;
  status: LivestockStatus;
  notes?: string;
}

export interface CreateLivestockRequest {
  tagNumber: string;
  name: string;
  type: LivestockType;
  gender: 'Male' | 'Female' | 'Unknown';
  breed?: string;
  birthDate?: string;
  dateAcquired?: string;
  acquisitionCost?: number;
  currentWeight?: number;
  status?: LivestockStatus;
  notes?: string;
  photo?: File;
}

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const farmCentralApi = createApi({
  reducerPath: 'farmCentralApi',
  baseQuery: fetchBaseQuery({ baseUrl: baseUrl.replace(/\/$/, '') }),
  tagTypes: ['Livestock'],
  endpoints: (builder) => ({
    getLivestock: builder.query<PagedResult<Livestock>, { search?: string; type?: string; status?: string; page?: number; pageSize?: number }>({
      query: (params) => ({ url: '/api/v1/livestock', params }),
      providesTags: (result) => result
        ? [...result.items.map(({ id }) => ({ type: 'Livestock' as const, id })), { type: 'Livestock', id: 'LIST' }]
        : [{ type: 'Livestock', id: 'LIST' }],
    }),

    uploadLivestockPhoto: builder.mutation<void, { id: string; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData();
        body.append('file', file);
        return { url: '/api/v1/livestock/' + id + '/photo', method: 'POST', body };
      },
      invalidatesTags: [{ type: 'Livestock', id: 'LIST' }],
    }),
    updateLivestock: builder.mutation<Livestock, { id: string; body: UpdateLivestockRequest }>({
      query: ({ id, body }) => ({ url: '/api/v1/livestock/' + id, method: 'PUT', body }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Livestock', id }, { type: 'Livestock', id: 'LIST' }],
    }),
    createLivestock: builder.mutation<Livestock, CreateLivestockRequest>({
      query: (body) => {
        const formData = new FormData();
        Object.entries(body).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            if (key === 'photo' && value instanceof File) formData.append('Photo', value);
            else if (key !== 'photo') formData.append(key[0].toUpperCase() + key.slice(1), String(value));
          }
        });
        return { url: '/api/v1/livestock', method: 'POST', body: formData };
      },
      invalidatesTags: [{ type: 'Livestock', id: 'LIST' }],
    }),
  }),
});

export const { useGetLivestockQuery, useLazyGetLivestockQuery, useCreateLivestockMutation, useUpdateLivestockMutation, useUploadLivestockPhotoMutation } = farmCentralApi;
