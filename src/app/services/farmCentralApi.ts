/* eslint-disable @typescript-eslint/no-explicit-any -- Existing RTK Query endpoints use untyped response payloads; shared API contracts are a follow-up. */
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';


export interface LivestockProfitabilityCost { category: string; source: string; amount: number; }
export interface LivestockProfitabilitySale {
  id: string; livestockId: string; tagNumber: string; name: string; livestockType: string;
  saleDate: string; revenue: number; totalCost: number; profit: number; profitMargin?: number | null;
  buyer?: string | null; referenceNumber?: string | null;
  group?: { id: string; name: string; groupNumber: string } | null;
  costBreakdown: LivestockProfitabilityCost[];
}
export interface LivestockProfitabilityReport {
  from?: string | null; to?: string | null; totalSales: number; totalRevenue: number;
  totalCost: number; netProfit: number; profitMargin?: number | null;
  unallocatedGeneralExpenses: number; unallocatedExpenseCount: number;
  unallocatedExpenses: Array<{ id: string; type: string; category: string; description: string; amount: number }>;
  sales: LivestockProfitabilitySale[];
}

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
  purchaseAmount?: number | null;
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
export interface ProductionBatch { id:string; batchNumber:string; name:string; livestockType:string; startDate:string; endDate?:string|null; status:string; notes?:string|null; memberCount:number; totalLivestock?:number; totalPurchaseAmount?:number; assignedLivestock?:number; unassignedLivestock?:number; }
export interface ProductionBatchMember { id:string; livestockId:string; tagNumber:string; name:string; type:string; breed?:string|null; gender?:string|null; currentWeight?:number|null; purchaseAmount?:number|null; joinedOn:string; isAssignedToGroup:boolean; }
export interface ProductionGroup { id:string; batchId:string; targetProfitMargin?:number|null; groupNumber:string; name:string; livestockType:string; purpose:ProductionPurpose; status:string; startDate:string; endDate?:string|null; notes?:string|null; memberCount:number; batchNumber?:string|null; }
export interface ProductionGroupMember { id:string; livestockId:string; tagNumber:string; name:string; type:string; breed?:string|null; gender?:string|null; currentWeight?:number|null; joinedOn:string; }
export interface FeedProduct { id:string; name:string; brand?:string|null; description?:string|null; defaultUnitWeightKg:number; isActive:boolean; }
export interface FeedSupplier { id:string; name:string; contactPerson?:string|null; phoneNumber?:string|null; email?:string|null; address?:string|null; isActive:boolean; notes?:string|null; }
export interface FeedPurchase { id:string; feedProductId:string; productName?:string|null; feedSupplierId:string; supplierName?:string|null; batchId?:string|null; productionGroupId?:string|null; productionStage?:ProductionStage|null; purchaseReference:string; purchaseDate:string; quantityPurchasedKg:number; packageCount:number; unitWeightKg:number; pricePerPackage:number; discountAmount:number; deliveryCost:number; totalCost:number; firstConsumedOn?:string|null; lastConsumedOn?:string|null; depletedOn?:string|null; status:string; notes?:string|null; remainingKg:number; }
export interface FeedStock { id:string; name:string; brand?:string|null; quantityOnHandKg:number; }
export interface FeedConsumption { id:string; feedProductId:string; feedPurchaseId:string; productionGroupId:string; livestockId?:string|null; consumptionDate:string; quantityKg:number; productName?:string|null; purchaseReference?:string|null; groupName?:string|null; recordedBy?:string|null; notes?:string|null; }

export interface PricingCostLine {
  category: string; sourceType: string; sourceId: string; date?: string | null;
  quantityKg?: number | null; unitCostPerKg?: number | null; amount: number;
}
export interface AnimalPricingResult {
  livestockId: string; tagNumber: string; name: string; type: string; breed?: string | null; status: string;
  currentWeightKg?: number | null; productionDays?: number | null; totalRaisingCost: number; acquisitionCost: number;
  feedCost: number; otherExpenses: number; breakEvenPricePerKg?: number | null;
  targetProfitMargin?: number | null; suggestedPricePerKg?: number | null;
  suggestedSellingAmount?: number | null; marketPricePerKg?: number | null;
  estimatedMarketValue?: number | null; expectedProfit?: number | null;
  dataComplete: boolean; costBreakdown: PricingCostLine[];
}
export interface SellLivestockItemRequest { livestockId: string; actualSellingPrice: number; }
export interface SellLivestockRequest {
  items: SellLivestockItemRequest[];
  saleDate: string;
  buyerName?: string;
  referenceNumber?: string;
  notes?: string;
}
export interface LivestockSaleResult { soldCount: number; saleDate: string; totalActualSellingAmount: number; }

export interface PricingAnimalsResponse {
  items: AnimalPricingResult[]; totalAnimals: number; totalRaisingCost: number;
  totalEstimatedMarketValue: number; totalSuggestedSellingAmount: number; totalExpectedProfit: number;
}
export interface ProductionGroupPricing {
  id: string; includeGeneralLivestockExpenses: boolean; includeProductionFeedCosts: boolean; groupNumber: string; name: string; livestockType: string; memberCount: number;
  totalWeightKg: number; totalRaisingCost: number; acquisitionCost: number; feedCost: number; otherExpenses: number; totalEstimatedMarketValue: number;
  breakEvenPricePerKg?: number | null; targetProfitMargin?: number | null;
  suggestedPricePerKg?: number | null; suggestedSellingAmount?: number | null;
  expectedProfit?: number | null; animals: AnimalPricingResult[];
}

export type GeneralLivestockType = 'Cattle'|'Goat'|'Pig'|'Poultry'|'Fish'|'Sheep'|'Horse'|'Other';
export interface LivestockIncomeCalculation { id:string; name:string; description?:string|null; calculatedAt:string; salesCount:number; animalCount:number; revenue:number; costs:number; netIncome:number; selectedSaleIds:string[]; }
export interface CreateLivestockIncomeCalculationRequest { name:string; description?:string; salesCount:number; animalCount:number; revenue:number; costs:number; selectedSaleIds:string[]; }
export interface GeneralLivestockExpense {
  id:string; livestockType:GeneralLivestockType; category:string; description:string; amount:number;
  expenseDate:string; supplierName?:string|null; receiptNumber?:string|null; notes?:string|null;
  allocatedAmount:number; remainingAmount:number; status:'Pending'|'PartiallyAllocated'|'FullyAllocated';
}
export interface GeneralLivestockExpenseAllocation {
  id: string;
  generalLivestockExpenseId: string;
  livestockId: string;
  livestockName: string;
  tagNumber: string;
  livestockType: string;
  category: string;
  description: string;
  expenseDate: string;
  expenseAmount: number;
  allocatedAmount: number;
  allocatedAt: string;
  allocationMethod: string;
  notes?: string | null;
}
export interface CreateGeneralLivestockExpenseRequest {
  livestockType:GeneralLivestockType; category:string; description:string; amount:number; expenseDate:string;
  supplierName?:string; receiptNumber?:string; notes?:string;
}
export interface GeneralExpenseAllocationRequest { allocations:{livestockId:string;amount:number;notes?:string}[]; allocationMethod?:'Manual'|'Equal'; }

export interface DataManagementTable {
  key: string;
  displayName: string;
  tableName: string;
  recordCount: number;
  dependsOn: string[];
}
export interface DataClearRequest { tables: string[]; }
export interface DataTableCount { key: string; tableName: string; recordCount: number; }
export interface DataClearPreview {
  selectedTables: string[];
  tablesToClear: string[];
  counts: DataTableCount[];
  totalRecords: number;
}
export interface DataClearResult { deletedTables: DataTableCount[]; totalDeleted: number; }

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const farmCentralApi = createApi({
  reducerPath: 'farmCentralApi',
  baseQuery: fetchBaseQuery({ baseUrl: baseUrl.replace(/\/$/, '') }),
  tagTypes: ['FarmSettings', 'Livestock', 'HealthRecord', 'PreventiveTreatment', 'FeedingRecord', 'HeatRecord', 'BreedingRecord', 'Production', 'Feed', 'GeneralLivestockExpense', 'LivestockIncomeCalculation'],
  endpoints: (builder) => ({

    getDataManagementTables: builder.query<DataManagementTable[], void>({
      query: () => '/api/v1/admin/data-management/tables',
    }),
    previewDataClear: builder.mutation<DataClearPreview, DataClearRequest>({
      query: (body) => ({ url: '/api/v1/admin/data-management/preview', method: 'POST', body }),
    }),
    clearData: builder.mutation<DataClearResult, DataClearRequest>({
      query: (body) => ({ url: '/api/v1/admin/data-management/clear', method: 'POST', body }),
    }),

    getProductionBatches: builder.query<ProductionBatch[], void>({ query: () => '/api/v1/production/batches', providesTags: ['Production'] }),
    getBatchMembers: builder.query<ProductionBatchMember[], string>({ query: batchId => `/api/v1/production/batches/${batchId}/members`, providesTags: ['Production'] }),
    addBatchMembers: builder.mutation<{ batchId:string; addedCount:number; joinedOn:string }, { batchId:string; livestockIds:string[]; joinedOn:string; notes?:string }>({ query: ({batchId,...body}) => ({ url: `/api/v1/production/batches/${batchId}/members`, method: 'POST', body }), invalidatesTags: ['Production'] }),
    removeBatchMember: builder.mutation<void, { batchId:string; livestockId:string }>({ query: ({batchId,livestockId}) => ({ url: `/api/v1/production/batches/${batchId}/members/${livestockId}`, method: 'DELETE' }), invalidatesTags: ['Production'] }),
    deleteProductionBatch: builder.mutation<void, string>({ query: id => ({ url: `/api/v1/production/batches/${id}`, method: 'DELETE' }), invalidatesTags: ['Production'] }),
    createProductionBatch: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/batches', method: 'POST', body }), invalidatesTags: ['Production'] }),
    updateProductionBatch: builder.mutation<void, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/batches/${id}`, method: 'PUT', body }), invalidatesTags: ['Production'] }),
    getProductionGroups: builder.query<Array<ProductionGroup | { group: ProductionGroup; activeAnimals: number }>, string | void>({ query: batchId => ({ url: '/api/v1/production/groups', params: batchId ? { batchId } : undefined }), providesTags: ['Production'] }),
    deleteProductionGroup: builder.mutation<void, string>({ query: id => ({ url: `/api/v1/production/groups/${id}`, method: 'DELETE' }), invalidatesTags: ['Production'] }),
    removeGroupMember: builder.mutation<void, { groupId: string; livestockId: string }>({ query: ({groupId,livestockId}) => ({ url: `/api/v1/production/groups/${groupId}/members/${livestockId}`, method: 'DELETE' }), invalidatesTags: ['Production'] }),
    createProductionGroup: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/groups', method: 'POST', body }), invalidatesTags: ['Production'] }),
    getGroupMembers: builder.query<ProductionGroupMember[], string>({ query: id => `/api/v1/production/groups/${id}/members`, providesTags: ['Production'] }),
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
    removeFeedPurchase: builder.mutation<void, string>({ query: id => ({ url: `/api/v1/production/feed/purchases/${id}`, method: 'DELETE' }), invalidatesTags: ['Feed','Production'] }),
    getFeedConsumption: builder.query<any[], string | void>({ query: groupId => ({ url: '/api/v1/production/feed/consumption', params: groupId ? { groupId } : undefined }), providesTags: ['Feed'] }),
    recordFeedConsumption: builder.mutation<any, any>({ query: body => ({ url: '/api/v1/production/feed/consumption', method: 'POST', body }), invalidatesTags: ['Feed','Production'] }),
    getGroupExpenses: builder.query<any[], string>({ query: id => `/api/v1/production/groups/${id}/expenses`, providesTags: ['Production'] }),
    addGroupExpense: builder.mutation<any, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/expenses`, method: 'POST', body }), invalidatesTags: ['Production'] }),
    getGroupCostSummary: builder.query<any, string>({ query: id => `/api/v1/production/groups/${id}/cost-summary`, providesTags: ['Production'] }),
    getGroupValuations: builder.query<any[], string>({ query: id => `/api/v1/production/groups/${id}/valuations`, providesTags: ['Production'] }),
    addGroupValuation: builder.mutation<any, { id: string; body: any }>({ query: ({id,body}) => ({ url: `/api/v1/production/groups/${id}/valuations`, method: 'POST', body }), invalidatesTags: ['Production'] }),

    getGeneralLivestockExpenses: builder.query<GeneralLivestockExpense[], void>({
      query: () => '/api/v1/general-livestock-expenses',
      providesTags: ['GeneralLivestockExpense'],
    }),
    createGeneralLivestockExpense: builder.mutation<{ id:string }, CreateGeneralLivestockExpenseRequest>({
      query: body => ({ url: '/api/v1/general-livestock-expenses', method: 'POST', body }),
      invalidatesTags: ['GeneralLivestockExpense'],
    }),
    allocateGeneralLivestockExpense: builder.mutation<{ allocatedAmount:number; remainingAmount:number }, { id:string; body:GeneralExpenseAllocationRequest }>({
      query: ({id,body}) => ({ url: `/api/v1/general-livestock-expenses/${id}/allocations`, method: 'POST', body }),
      invalidatesTags: ['GeneralLivestockExpense', 'Livestock'],
    }),
    removeGeneralLivestockExpenseAllocation: builder.mutation<{ allocatedAmount:number; remainingAmount:number }, { expenseId:string; allocationId:string }>({
      query: ({expenseId,allocationId}) => ({ url: `/api/v1/general-livestock-expenses/${expenseId}/allocations/${allocationId}`, method: 'DELETE' }),
      invalidatesTags: ['GeneralLivestockExpense', 'Livestock'],
    }),
    removeAllGeneralLivestockExpenseAllocations: builder.mutation<{ removedCount:number; allocatedAmount:number; remainingAmount:number }, string>({
      query: expenseId => ({ url: `/api/v1/general-livestock-expenses/${expenseId}/allocations`, method: 'DELETE' }),
      invalidatesTags: ['GeneralLivestockExpense', 'Livestock'],
    }),
    getGeneralLivestockExpenseAllocations: builder.query<any[], string>({
      query: id => `/api/v1/general-livestock-expenses/${id}/allocations`,
    }),
    getAllGeneralLivestockExpenseAllocations: builder.query<GeneralLivestockExpenseAllocation[], void>({
      query: () => '/api/v1/general-livestock-expenses/allocations',
      providesTags: ['GeneralLivestockExpense'],
    }),

    getFarmLivestockPricingSettings: builder.query<{ targetProfitMargin: number | null }, void>({
      query: () => '/api/v1/farm-settings/livestock-pricing',
      providesTags: ['FarmSettings'],
    }),
    saveFarmLivestockPricingSettings: builder.mutation<{ targetProfitMargin: number | null }, { targetProfitMargin: number | null }>({
      query: body => ({ url: '/api/v1/farm-settings/livestock-pricing', method: 'PUT', body }),
      invalidatesTags: ['FarmSettings'],
    }),
    getLivestockSales: builder.query<Array<{ id:string; livestockId:string; transactionDate:string; createdAt:string; actualSellingPrice:number|null; isVoided:boolean; partyName?:string|null; referenceNumber?:string|null; notes?:string|null; group?:{id:string;name:string;groupNumber:string}|null }>, { groupId?: string } | void>({
      query: (params) => ({ url: '/api/v1/livestock-sales', params: params?.groupId ? { groupId: params.groupId } : undefined }),
      providesTags: ['Livestock'],
    }),
    voidLivestockSale: builder.mutation<{ id:string; livestockId:string; isVoided:boolean; livestockStatus:string }, string>({
      query: saleId => ({ url: '/api/v1/livestock-sales/' + saleId + '/void', method: 'POST' }),
      invalidatesTags: ['Livestock'],
    }),
    sellLivestock: builder.mutation<LivestockSaleResult, SellLivestockRequest>({
      query: body => ({ url: '/api/v1/livestock-sales', method: 'POST', body }),
      invalidatesTags: ['Livestock'],
    }),
    getLivestockPricing: builder.query<PricingAnimalsResponse, { targetProfitMargin?: number; includeGeneralExpenses: boolean; includeProductionFeed: boolean }>({
      query: params => ({ url: '/api/v1/livestock-pricing/animals', params }),
      providesTags: ['Livestock', 'Feed', 'Production'],
    }),
    getProductionGroupPricing: builder.query<ProductionGroupPricing, { groupId: string; includeGeneralExpenses?: boolean; includeProductionFeed?: boolean }>({
      query: ({ groupId, ...params }) => ({ url: `/api/v1/livestock-pricing/groups/${groupId}`, params }),
      providesTags: ['Production', 'Feed', 'Livestock'],
    }),
    saveProductionGroupMargin: builder.mutation<{ groupId: string; targetProfitMargin: number | null }, { groupId: string; targetProfitMargin: number | null }>({
      query: ({ groupId, ...body }) => ({ url: `/api/v1/livestock-pricing/groups/${groupId}/margin`, method: 'PUT', body }),
      invalidatesTags: ['Production'],
    }),
    saveProductionGroupPricingOptions: builder.mutation<{ groupId: string; includeGeneralLivestockExpenses: boolean; includeProductionFeedCosts: boolean }, { groupId: string; includeGeneralLivestockExpenses: boolean; includeProductionFeedCosts: boolean }>({
      query: ({ groupId, ...body }) => ({ url: `/api/v1/livestock-pricing/groups/${groupId}/pricing-options`, method: 'PUT', body }),
      invalidatesTags: ['Production'],
    }),


    getLivestockIncomeCalculations: builder.query<LivestockIncomeCalculation[], void>({
      query: () => '/api/v1/livestock-income-calculations',
      providesTags: ['LivestockIncomeCalculation'],
    }),
    createLivestockIncomeCalculation: builder.mutation<{ id:string }, CreateLivestockIncomeCalculationRequest>({
      query: body => ({ url: '/api/v1/livestock-income-calculations', method: 'POST', body }),
      invalidatesTags: ['LivestockIncomeCalculation'],
    }),
    deleteLivestockIncomeCalculation: builder.mutation<void, string>({
      query: id => ({ url: '/api/v1/livestock-income-calculations/' + id, method: 'DELETE' }),
      invalidatesTags: ['LivestockIncomeCalculation'],
    }),
    updateLivestockIncomeCalculation: builder.mutation<{ id:string }, { id:string; body:CreateLivestockIncomeCalculationRequest }>({
      query: ({ id, body }) => ({ url: '/api/v1/livestock-income-calculations/' + id, method: 'PUT', body }),
      invalidatesTags: ['LivestockIncomeCalculation'],
    }),
    getLivestockProfitability: builder.query<LivestockProfitabilityReport, { from?: string; to?: string; groupId?: string; livestockType?: string } | void>({
      query: (params) => ({ url: '/api/v1/livestock-profitability', params: params || undefined }),
      providesTags: ['Livestock', 'Production', 'Feed'],
    }),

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

export const { useSaveProductionGroupMarginMutation, useSaveProductionGroupPricingOptionsMutation, useGetLivestockProfitabilityQuery, useGetLivestockIncomeCalculationsQuery, useCreateLivestockIncomeCalculationMutation, useDeleteLivestockIncomeCalculationMutation, useUpdateLivestockIncomeCalculationMutation, useGetGeneralLivestockExpensesQuery, useCreateGeneralLivestockExpenseMutation, useAllocateGeneralLivestockExpenseMutation, useGetGeneralLivestockExpenseAllocationsQuery, useGetAllGeneralLivestockExpenseAllocationsQuery, useRemoveGeneralLivestockExpenseAllocationMutation, useRemoveAllGeneralLivestockExpenseAllocationsMutation, useGetFarmLivestockPricingSettingsQuery, useSaveFarmLivestockPricingSettingsMutation, useGetDataManagementTablesQuery, usePreviewDataClearMutation, useGetLivestockPricingQuery, useGetProductionGroupPricingQuery, useGetLivestockSalesQuery, useSellLivestockMutation, useVoidLivestockSaleMutation, useClearDataMutation, useGetLivestockQuery, useLazyGetLivestockQuery, useCreateLivestockMutation, useUpdateLivestockMutation, useUploadLivestockPhotoMutation, useGetHealthRecordsQuery, useCreateHealthRecordMutation, useGetPreventiveTreatmentsQuery, useCreatePreventiveTreatmentMutation, useGetFeedingRecordsQuery, useCreateFeedingRecordMutation, useGetHeatRecordsQuery, useCreateHeatRecordMutation, useGetBreedingRecordsQuery, useCreateBreedingRecordMutation, useGetProductionBatchesQuery, useGetBatchMembersQuery, useAddBatchMembersMutation, useRemoveBatchMemberMutation, useCreateProductionBatchMutation, useUpdateProductionBatchMutation, useDeleteProductionBatchMutation, useGetProductionGroupsQuery, useCreateProductionGroupMutation, useDeleteProductionGroupMutation, useGetGroupMembersQuery, useAddGroupMemberMutation, useRemoveGroupMemberMutation, useTransferGroupMemberMutation, useRecordProductionStageMutation, useGetFeedProductsQuery, useCreateFeedProductMutation, useGetFeedSuppliersQuery, useCreateFeedSupplierMutation, useGetFeedStockQuery, useGetFeedPurchasesQuery, useCreateFeedPurchaseMutation, useRemoveFeedPurchaseMutation, useGetFeedConsumptionQuery, useRecordFeedConsumptionMutation, useGetGroupExpensesQuery, useAddGroupExpenseMutation, useGetGroupCostSummaryQuery, useGetGroupValuationsQuery, useAddGroupValuationMutation } = farmCentralApi;
