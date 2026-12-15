/* eslint-disable @typescript-eslint/no-explicit-any -- Existing RTK Query endpoints use untyped response payloads; shared API contracts are a follow-up. */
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


export interface HeatRecord { id:string; livestockId:string; heatStartAt:string; heatEndAt?:string|null; observedSigns?:string|null; cycleLengthMinDays?:number|null; cycleLengthMaxDays?:number|null; notes?:string|null; }
export interface CreateHeatRecordRequest { livestockId:string; heatStartAt:string; heatEndAt?:string; observedSigns?:string; cycleLengthMinDays?:number; cycleLengthMaxDays?:number; notes?:string; }
export interface BreedingRecord { id:string; femaleLivestockId:string; maleLivestockId?:string|null; breedingDate:string; breedingMethod:'Natural'|'ArtificialInsemination'; expectedDeliveryDate?:string|null; actualDeliveryDate?:string|null; pregnancyStatus:'Pending'|'Confirmed'|'Failed'|'Delivered'; notes?:string|null; }
export interface CreateBreedingRecordRequest { femaleLivestockId:string; maleLivestockId?:string; breedingDate:string; breedingMethod:'Natural'|'ArtificialInsemination'; expectedDeliveryDate?:string; actualDeliveryDate?:string; pregnancyStatus?:'Pending'|'Confirmed'|'Failed'|'Delivered'; notes?:string; }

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

export type ProductionPurpose = 'Growing'|'Fattening'|'Breeding'|'Gestating'|'Farrowing'|'Lactating'|'Weaning'|'Finishing'|'Other';
export type ProductionStage = 'Starter'|'Grower'|'Finisher'|'Breeder'|'Gestation'|'Lactation'|'Weaning'|'Maintenance'|'Other';
export interface ProductionBatch { id:string; batchNumber:string; name:string; livestockType:string; startDate:string; endDate?:string|null; status:string; notes?:string|null; memberCount:number; }
export interface ProductionGroup { id:string; batchId:string; groupNumber:string; name:string; livestockType:string; purpose:ProductionPurpose; status:string; startDate:string; endDate?:string|null; notes?:string|null; memberCount:number; batchNumber?:string|null; }
export interface FeedProduct { id:string; name:string; brand?:string|null; description?:string|null; defaultUnitWeightKg:number; isActive:boolean; }
export interface FeedSupplier { id:string; name:string; contactPerson?:string|null; phoneNumber?:string|null; email?:string|null; address?:string|null; isActive:boolean; notes?:string|null; }
export interface FeedPurchase { id:string; feedProductId:string; productName?:string|null; feedSupplierId:string; supplierName?:string|null; batchId?:string|null; productionGroupId?:string|null; productionStage?:ProductionStage|null; purchaseReference:string; purchaseDate:string; quantityPurchasedKg:number; packageCount:number; unitWeightKg:number; pricePerPackage:number; discountAmount:number; deliveryCost:number; totalCost:number; firstConsumedOn?:string|null; lastConsumedOn?:string|null; depletedOn?:string|null; status:string; notes?:string|null; remainingKg:number; }
export interface FeedStock { id:string; name:string; brand?:string|null; quantityOnHandKg:number; }
export interface FeedConsumption { id:string; feedProductId:string; feedPurchaseId:string; productionGroupId:string; livestockId?:string|null; consumptionDate:string; quantityKg:number; productName?:string|null; purchaseReference?:string|null; groupName?:string|null; recordedBy?:string|null; notes?:string|null; }


const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const farmCentralApi = createApi({
  reducerPath: 'farmCentralApi',
  baseQuery: fetchBaseQuery({ baseUrl: baseUrl.replace(/\/$/, '') }),
  tagTypes: ['Livestock', 'HealthRecord', 'PreventiveTreatment', 'FeedingRecord', 'HeatRecord', 'BreedingRecord', 'Production', 'Feed'],
  endpoints: (builder) => ({

    getProductionBatches: builder.query<any[], void>({ query: () => '/api/v1/production/batches', providesTags: ['Production'] }),
    createProductionBatch: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/batches', method: 'POST', body }), invalidatesTags: ['Production'] }),
    getProductionGroups: builder.query<any[], string | void>({ query: batchId => ({ url: '/api/v1/production/groups', params: batchId ? { batchId } : undefined }), providesTags: ['Production'] }),
    createProductionGroup: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/groups', method: 'POST', body }), invalidatesTags: ['Production'] }),
    getGroupMembers: builder.query<any[], string>({ query: id => `/api/v1/production/groups/${id}/members`, providesTags: ['Production'] }),
    addGroupMember: builder.mutation<void, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/members`, method: 'POST', body }), invalidatesTags: ['Production'] }),
    transferGroupMember: builder.mutation<void, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/transfers`, method: 'POST', body }), invalidatesTags: ['Production'] }),
    recordProductionStage: builder.mutation<any, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/stages`, method: 'POST', body }), invalidatesTags: ['Production'] }),
    getFeedProducts: builder.query<any[], void>({ query: () => '/api/v1/production/feed/products', providesTags: ['Feed'] }),
    createFeedProduct: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/feed/products', method: 'POST', body }), invalidatesTags: ['Feed'] }),
    getFeedSuppliers: builder.query<any[], void>({ query: () => '/api/v1/production/feed/suppliers', providesTags: ['Feed'] }),
    createFeedSupplier: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/feed/suppliers', method: 'POST', body }), invalidatesTags: ['Feed'] }),
    getFeedStock: builder.query<any[], void>({ query: () => '/api/v1/production/feed/stock', providesTags: ['Feed'] }),
    getFeedPurchases: builder.query<any[], void>({ query: () => '/api/v1/production/feed/purchases', providesTags: ['Feed'] }),
    createFeedPurchase: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/feed/purchases', method: 'POST', body }), invalidatesTags: ['Feed','Production'] }),
    getFeedConsumption: builder.query<any[], string | void>({ query: groupId => ({ url: '/api/v1/production/feed/consumption', params: groupId ? { groupId } : undefined }), providesTags: ['Feed'] }),
    recordFeedConsumption: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/feed/consumption', method: 'POST', body }), invalidatesTags: ['Feed','Production'] }),
    getGroupExpenses: builder.query<any[], string>({ query: id => `/api/v1/production/groups/${id}/expenses`, providesTags: ['Production'] }),
    addGroupExpense: builder.mutation<any, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/expenses`, method: 'POST', body }), invalidatesTags: ['Production'] }),
    getGroupCostSummary: builder.query<any, string>({ query: id => `/api/v1/production/groups/${id}/cost-summary`, providesTags: ['Production'] }),
    getGroupValuations: builder.query<any[], string>({ query: id => `/api/v1/production/groups/${id}/valuations`, providesTags: ['Production'] }),
    addGroupValuation: builder.mutation<any, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/valuations`, method: 'POST', body }), invalidatesTags: ['Production'] }),

    getProductionBatches: builder.query<ProductionBatch[], void>({ query: () => '/api/v1/production/batches', providesTags: ['Production'] }),
    createProductionBatch: builder.mutation<ProductionBatch, { batchNumber:string; name:string; livestockType:string; startDate:string; notes?:string }>({ query: (body) => ({ url:'/api/v1/production/batches', method:'POST', body }), invalidatesTags:['Production'] }),
    getProductionGroups: builder.query<ProductionGroup[], { batchId?:string }|void>({ query: (params) => ({ url:'/api/v1/production/groups', params:params || undefined }), providesTags:['Production'] }),
    createProductionGroup: builder.mutation<ProductionGroup, { batchId:string; groupNumber:string; name:string; purpose:ProductionPurpose; startDate:string; notes?:string }>({ query: (body) => ({ url:'/api/v1/production/groups', method:'POST', body }), invalidatesTags:['Production'] }),
    addGroupMember: builder.mutation<void, { groupId:string; livestockId:string; joinedOn:string; notes?:string }>({ query: ({groupId,...body}) => ({ url:`/api/v1/production/groups/${groupId}/members`, method:'POST', body }), invalidatesTags:['Production'] }),
    getFeedProducts: builder.query<FeedProduct[], void>({ query: () => '/api/v1/production/feed/products', providesTags:['Feed'] }),
    createFeedProduct: builder.mutation<FeedProduct, { name:string; brand?:string; description?:string; defaultUnitWeightKg:number }>({ query: (body) => ({ url:'/api/v1/production/feed/products', method:'POST', body }), invalidatesTags:['Feed'] }),
    getFeedSuppliers: builder.query<FeedSupplier[], void>({ query: () => '/api/v1/production/feed/suppliers', providesTags:['Feed'] }),
    createFeedSupplier: builder.mutation<FeedSupplier, { name:string; contactPerson?:string; phoneNumber?:string; email?:string; address?:string; notes?:string }>({ query: (body) => ({ url:'/api/v1/production/feed/suppliers', method:'POST', body }), invalidatesTags:['Feed'] }),
    getFeedPurchases: builder.query<FeedPurchase[], void>({ query: () => '/api/v1/production/feed/purchases', providesTags:['Feed'] }),
    createFeedPurchase: builder.mutation<FeedPurchase, { feedProductId:string; feedSupplierId:string; batchId?:string; productionGroupId?:string; productionStage?:ProductionStage; purchaseReference:string; purchaseDate:string; quantityPurchasedKg:number; packageCount:number; unitWeightKg:number; pricePerPackage:number; discountAmount:number; deliveryCost:number; notes?:string }>({ query: (body) => ({ url:'/api/v1/production/feed/purchases', method:'POST', body }), invalidatesTags:['Feed'] }),
    getFeedStock: builder.query<FeedStock[], void>({ query: () => '/api/v1/production/feed/stock', providesTags:['Feed'] }),
    getFeedConsumption: builder.query<FeedConsumption[], { groupId?:string }|void>({ query: (params) => ({ url:'/api/v1/production/feed/consumption', params:params || undefined }), providesTags:['Feed'] }),
    createFeedConsumption: builder.mutation<FeedConsumption, { feedProductId:string; feedPurchaseId:string; productionGroupId:string; consumptionDate:string; quantityKg:number; livestockId?:string; recordedBy?:string; notes?:string }>({ query: (body) => ({ url:'/api/v1/production/feed/consumption', method:'POST', body }), invalidatesTags:['Feed','Production'] }),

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

    getHeatRecords: builder.query<HeatRecord[], string>({
      query: (livestockId) => ({ url: '/api/v1/reproduction/heat-records', params: { livestockId } }),
      providesTags: (_result, _error, livestockId) => [{ type: 'HeatRecord', id: livestockId }],
    }),
    createHeatRecord: builder.mutation<HeatRecord, CreateHeatRecordRequest>({
      query: (body) => ({ url: '/api/v1/reproduction/heat-records', method: 'POST', body }),
      invalidatesTags: (_result, _error, { livestockId }) => [{ type: 'HeatRecord', id: livestockId }],
    }),
    getBreedingRecords: builder.query<BreedingRecord[], string>({
      query: (femaleLivestockId) => ({ url: '/api/v1/reproduction/breeding-records', params: { femaleLivestockId } }),
      providesTags: (_result, _error, femaleLivestockId) => [{ type: 'BreedingRecord', id: femaleLivestockId }],
    }),
    createBreedingRecord: builder.mutation<BreedingRecord, CreateBreedingRecordRequest>({
      query: (body) => ({ url: '/api/v1/reproduction/breeding-records', method: 'POST', body }),
      invalidatesTags: (_result, _error, { femaleLivestockId }) => [{ type: 'BreedingRecord', id: femaleLivestockId }],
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

export const { useGetProductionBatchesQuery, useCreateProductionBatchMutation, useGetProductionGroupsQuery, useCreateProductionGroupMutation, useAddGroupMemberMutation, useGetFeedProductsQuery, useCreateFeedProductMutation, useGetFeedSuppliersQuery, useCreateFeedSupplierMutation, useGetFeedPurchasesQuery, useCreateFeedPurchaseMutation, useGetFeedStockQuery, useGetFeedConsumptionQuery, useRecordFeedConsumptionMutation } = farmCentralApi;

export const { useGetLivestockQuery, useLazyGetLivestockQuery, useCreateLivestockMutation, useUpdateLivestockMutation, useUploadLivestockPhotoMutation, useGetHealthRecordsQuery, useCreateHealthRecordMutation, useGetPreventiveTreatmentsQuery, useCreatePreventiveTreatmentMutation, useGetFeedingRecordsQuery, useCreateFeedingRecordMutation, useGetHeatRecordsQuery, useCreateHeatRecordMutation, useGetBreedingRecordsQuery, useCreateBreedingRecordMutation, useGetProductionBatchesQuery, useCreateProductionBatchMutation, useGetProductionGroupsQuery, useCreateProductionGroupMutation, useGetGroupMembersQuery, useAddGroupMemberMutation, useTransferGroupMemberMutation, useRecordProductionStageMutation, useGetFeedProductsQuery, useCreateFeedProductMutation, useGetFeedSuppliersQuery, useCreateFeedSupplierMutation, useGetFeedStockQuery, useGetFeedPurchasesQuery, useCreateFeedPurchaseMutation, useGetFeedConsumptionQuery, useRecordFeedConsumptionMutation, useGetGroupExpensesQuery, useAddGroupExpenseMutation, useGetGroupCostSummaryQuery, useGetGroupValuationsQuery, useAddGroupValuationMutation } = farmCentralApi;
