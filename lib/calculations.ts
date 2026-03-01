/**
 * Calculation utilities for venture scoring and valuation
 */

import { ValidationData, EvaluationCriteria, EvaluationData } from './types';

/**
 * Calculate validation score based on completeness and quality
 * Score is 0-100 based on how many fields are filled and their quality
 */
export function calculateValidationScore(validation: Partial<ValidationData>): number {
  let score = 0;
  let fields = 0;

  const fieldWeights = {
    problem: 20,
    solution: 20,
    targetMarket: 20,
    advantage: 20,
    businessModel: 20,
  };

  Object.entries(fieldWeights).forEach(([field, weight]) => {
    const value = validation[field as keyof ValidationData];
    if (value && typeof value === 'string' && value.trim().length > 0) {
      // Award points based on content length (minimum 10 chars for full points)
      const contentLength = value.trim().length;
      const fieldScore = Math.min((contentLength / 100) * weight, weight);
      score += fieldScore;
    }
    fields += weight;
  });

  return Math.round(score);
}

/**
 * Calculate overall evaluation score from criteria
 * Uses weighted average: each criterion is 1-5, converted to 0-100
 */
export function calculateEvaluationScore(criteria: EvaluationCriteria): number {
  const scores = Object.values(criteria);
  if (scores.length === 0) return 0;

  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  // Convert 1-5 scale to 0-100 scale
  return Math.round(((average - 1) / 4) * 100);
}

/**
 * Generate strengths and weaknesses based on criteria scores
 */
export function generateStrengthsAndWeaknesses(
  criteria: EvaluationCriteria
): { strengths: string[]; weaknesses: string[] } {
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  const criteriaLabels: Record<keyof EvaluationCriteria, string> = {
    marketSize: 'Market Size & Opportunity',
    teamCapability: 'Team Capability & Experience',
    productQuality: 'Product/Service Quality',
    businessModel: 'Business Model Viability',
    competitive: 'Competitive Positioning',
    scalability: 'Scalability Potential',
    riskAssessment: 'Risk Assessment',
    timeToMarket: 'Time to Market',
  };

  Object.entries(criteria).forEach(([key, score]) => {
    const label = criteriaLabels[key as keyof EvaluationCriteria];
    if (score >= 4) {
      strengths.push(label);
    } else if (score <= 2) {
      weaknesses.push(label);
    }
  });

  return { strengths, weaknesses };
}

/**
 * Generate recommendations based on evaluation score
 */
export function generateRecommendations(score: number): string {
  if (score >= 80) {
    return 'Excellent venture concept. Strong potential for success. Recommend proceeding with development and market entry planning.';
  } else if (score >= 60) {
    return 'Good venture concept with solid fundamentals. Address identified weaknesses and consider market validation before scaling.';
  } else if (score >= 40) {
    return 'Moderate venture concept. Significant improvements needed in key areas. Conduct market research and refine business model.';
  } else {
    return 'Venture concept needs substantial development. Focus on addressing critical weaknesses before proceeding with implementation.';
  }
}

/**
 * Calculate valuation using Revenue Multiple method
 * Valuation = Annual Revenue × Multiple
 */
export function calculateRevenueMultiple(
  annualRevenue: number,
  multiple: number
): number {
  if (annualRevenue <= 0 || multiple <= 0) return 0;
  return annualRevenue * multiple;
}

/**
 * Calculate valuation using DCF (Discounted Cash Flow) method
 * Simplified DCF: PV = (Year 1-5 Cash Flows) / (1 + discount rate)^year + Terminal Value
 */
export function calculateDCF(
  year1Revenue: number,
  growthRate: number,
  discountRate: number,
  terminalGrowth: number = 0.03
): number {
  if (year1Revenue <= 0 || discountRate <= 0) return 0;

  let pv = 0;
  const years = 5;

  // Calculate PV of cash flows for 5 years
  for (let year = 1; year <= years; year++) {
    const cashFlow = year1Revenue * Math.pow(1 + growthRate, year - 1);
    pv += cashFlow / Math.pow(1 + discountRate, year);
  }

  // Terminal value (Gordon Growth Model)
  const terminalCashFlow = year1Revenue * Math.pow(1 + growthRate, years);
  const terminalValue = (terminalCashFlow * (1 + terminalGrowth)) / (discountRate - terminalGrowth);
  pv += terminalValue / Math.pow(1 + discountRate, years);

  return Math.round(pv);
}

/**
 * Calculate valuation using Comparable Company Analysis
 * Valuation = Average Multiple × Company Metric
 */
export function calculateComparable(
  companyMetric: number,
  comparableMultiples: number[]
): number {
  if (companyMetric <= 0 || comparableMultiples.length === 0) return 0;

  const avgMultiple = comparableMultiples.reduce((a, b) => a + b, 0) / comparableMultiples.length;
  return Math.round(companyMetric * avgMultiple);
}

/**
 * Calculate valuation using Cost-Plus method
 * Valuation = Development Cost + Markup
 */
export function calculateCostPlus(developmentCost: number, markupPercent: number): number {
  if (developmentCost <= 0 || markupPercent < 0) return 0;
  return Math.round(developmentCost * (1 + markupPercent / 100));
}

/**
 * Calculate weighted average valuation from multiple methods
 */
export function calculateWeightedValuation(
  methods: Record<string, number | null>,
  weights: Record<string, number> = {}
): { weighted: number; range: { low: number; high: number } } {
  const validMethods = Object.entries(methods)
    .filter(([, value]) => value !== null && value > 0)
    .map(([key, value]) => ({
      key,
      value: value as number,
      weight: weights[key] || 1,
    }));

  if (validMethods.length === 0) {
    return { weighted: 0, range: { low: 0, high: 0 } };
  }

  const totalWeight = validMethods.reduce((sum, m) => sum + m.weight, 0);
  const weighted = Math.round(
    validMethods.reduce((sum, m) => sum + (m.value * m.weight) / totalWeight, 0)
  );

  const values = validMethods.map((m) => m.value).sort((a, b) => a - b);
  const low = values[0];
  const high = values[values.length - 1];

  return { weighted, range: { low, high } };
}

/**
 * Calculate confidence score for valuation (0-100)
 * Based on number of methods used and consistency
 */
export function calculateConfidenceScore(
  methods: Record<string, number | null>,
  valuations: number[]
): number {
  const validMethods = Object.values(methods).filter((v) => v !== null && v > 0).length;
  if (validMethods === 0) return 0;

  // Base score from number of methods (more methods = higher confidence)
  let score = Math.min(validMethods * 20, 60);

  // Bonus for consistency (low variance = higher confidence)
  if (valuations.length > 1) {
    const avg = valuations.reduce((a, b) => a + b, 0) / valuations.length;
    const variance = valuations.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / valuations.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = stdDev / avg;

    // Lower CV = higher consistency bonus
    if (coefficientOfVariation < 0.2) {
      score += 30;
    } else if (coefficientOfVariation < 0.5) {
      score += 15;
    }
  }

  return Math.min(score, 100);
}

/**
 * Format currency value
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
