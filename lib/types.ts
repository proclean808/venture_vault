/**
 * Core data types for VentureVault app
 */

export interface ValidationData {
  problem: string;
  solution: string;
  targetMarket: string;
  advantage: string;
  businessModel: string;
  score: number;
  completedAt?: number;
}

export interface EvaluationCriteria {
  marketSize: number;
  teamCapability: number;
  productQuality: number;
  businessModel: number;
  competitive: number;
  scalability: number;
  riskAssessment: number;
  timeToMarket: number;
}

export interface EvaluationData {
  criteria: EvaluationCriteria;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string;
  completedAt?: number;
}

export interface ValuationMethod {
  inputs: Record<string, number | string>;
  result: number;
}

export interface ValuationData {
  methods: {
    revenueMultiple?: ValuationMethod;
    dcf?: ValuationMethod;
    comparable?: ValuationMethod;
    costPlus?: ValuationMethod;
  };
  weightedAverage: number;
  range: { low: number; high: number };
  confidenceScore: number;
  completedAt?: number;
}

export interface Venture {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  validation?: ValidationData;
  evaluation?: EvaluationData;
  valuation?: ValuationData;
  ipAssetIds: string[];
}

export type IPAssetCategory = 'patent' | 'trademark' | 'copyright' | 'trade_secret' | 'process' | 'license';
export type IPAssetStatus = 'draft' | 'filed' | 'registered' | 'expired';

export interface IPAssetAttachment {
  name: string;
  uri: string;
  type: string;
  uploadedAt: number;
}

export interface IPAsset {
  id: string;
  ventureId: string;
  category: IPAssetCategory;
  name: string;
  description: string;
  status: IPAssetStatus;
  filingDate?: number;
  registrationDate?: number;
  expirationDate?: number;
  filingNumber?: string;
  registrationNumber?: string;
  jurisdiction: string[];
  ownershipDetails: string;
  relatedAssets: string[];
  attachments: IPAssetAttachment[];
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface AppState {
  ventures: Venture[];
  ipAssets: IPAsset[];
  lastUpdated: number;
}
