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

export type HealthRecordStatus = 'Open' | 'Recovering' | 'Resolved';
export type PreventiveTreatmentType = 'Vaccine' | 'Deworming' | 'Other';
export type FeedingRecordType = 'Scheduled' | 'Completed';

export interface FeedingRecord {
  id: string; feedingDate: string; feedingTime: string; recordType: FeedingRecordType;
  feedName: string; quantity: number; unit: string; caretaker?: string | null; notes?: string | null;
}
export interface CreateFeedingRecordRequest {
  feedingDate: string; feedingTime: string; recordType: FeedingRecordType; feedName: string;
  quantity: number; unit: string; caretaker?: string; notes?: string;
}

export interface LivestockHealthRecord {
  id: string;
  recordDate: string;
  healthIssue: string;
  symptoms?: string | null;
  diagnosis?: string | null;
  treatment?: string | null;
  medication?: string | null;
  dosage?: string | null;
  veterinarian?: string | null;
  followUpDate?: string | null;
  status: HealthRecordStatus;
  notes?: string | null;
}

export interface CreateHealthRecordRequest {
  healthIssue: string;
  recordDate?: string;
  symptoms?: string;
  diagnosis?: string;
  treatment?: string;
  medication?: string;
  dosage?: string;
  veterinarian?: string;
  followUpDate?: string;
  status?: HealthRecordStatus;
  notes?: string;
}

export interface PreventiveTreatment {
  id: string;
  treatmentType: PreventiveTreatmentType;
  productName: string;
  dateAdministered: string;
  dosage?: string | null;
  administeredBy?: string | null;
  batchNumber?: string | null;
  nextDueDate?: string | null;
  notes?: string | null;
}

export interface CreatePreventiveTreatmentRequest {
  treatmentType: PreventiveTreatmentType;
  productName: string;
  dateAdministered: string;
  dosage?: string;
  administeredBy?: string;
  batchNumber?: string;
  nextDueDate?: string;
  notes?: string;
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
  tagTypes: ['Livestock', 'HealthRecord', 'PreventiveTreatment', 'FeedingRecord'],
  endpoints: (builder) => ({
    getLivestock: builder.query<PagedResult<Livestock>, { search?: string; type?: string; status?: string; page?: number; pageSize?: number }>({
      query: (params) => ({ url: '/api/v1/livestock', params }),
      providesTags: (result) => result
        ? [...result.items.map(({ id }) => ({ type: 'Livestock' as const, id })), { type: 'Livestock', id: 'LIST' }]
        : [{ type: 'Livestock', id: 'LIST' }],
    }),

    getFeedingRecords: builder.query<FeedingRecord[], string>({
      query: (livestockId) => ({ url: `/api/v1/livestock/${livestockId}/feeding/records` }),
      providesTags: (_result, _error, livestockId) => [{ type: 'FeedingRecord', id: livestockId }],
    }),
    createFeedingRecord: builder.mutation<FeedingRecord, { livestockId: string; body: CreateFeedingRecordRequest }>({
      query: ({ livestockId, body }) => ({ url: `/api/v1/livestock/${livestockId}/feeding/records`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { livestockId }) => [{ type: 'FeedingRecord', id: livestockId }],
    }),
    getHealthRecords: builder.query<LivestockHealthRecord[], string>({
      query: (livestockId) => ({ url: `/api/v1/livestock/${livestockId}/health/records` }),
      providesTags: (_result, _error, livestockId) => [{ type: 'HealthRecord', id: livestockId }],
    }),
    createHealthRecord: builder.mutation<LivestockHealthRecord, { livestockId: string; body: CreateHealthRecordRequest }>({
      query: ({ livestockId, body }) => ({ url: `/api/v1/livestock/${livestockId}/health/records`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { livestockId }) => [{ type: 'HealthRecord', id: livestockId }],
    }),
    getPreventiveTreatments: builder.query<PreventiveTreatment[], string>({
      query: (livestockId) => ({ url: `/api/v1/livestock/${livestockId}/health/preventive-treatments` }),
      providesTags: (_result, _error, livestockId) => [{ type: 'PreventiveTreatment', id: livestockId }],
    }),
    createPreventiveTreatment: builder.mutation<PreventiveTreatment, { livestockId: string; body: CreatePreventiveTreatmentRequest }>({
      query: ({ livestockId, body }) => ({ url: `/api/v1/livestock/${livestockId}/health/preventive-treatments`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { livestockId }) => [{ type: 'PreventiveTreatment', id: livestockId }],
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

export const { useGetLivestockQuery, useLazyGetLivestockQuery, useCreateLivestockMutation, useUpdateLivestockMutation, useUploadLivestockPhotoMutation, useGetHealthRecordsQuery, useCreateHealthRecordMutation, useGetPreventiveTreatmentsQuery, useCreatePreventiveTreatmentMutation, useGetFeedingRecordsQuery, useCreateFeedingRecordMutation } = farmCentralApi;
