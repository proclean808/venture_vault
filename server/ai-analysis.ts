import { invokeLLM } from "./_core/llm";

export interface VentureInput {
  name: string;
  description: string;
  targetMarket?: string;
  fundingStage?: string;
  teamSize?: number;
}

export interface ValidationAnalysis {
  conceptStrength: number; // 0-100
  problemValidation: string;
  solutionFeasibility: string;
  marketOpportunity: string;
  competitiveAdvantage: string;
  businessModelViability: string;
  overallAssessment: string;
  redFlags: string[];
  opportunities: string[];
}

export interface EvaluationAnalysis {
  marketSize: number; // 0-100
  teamCapability: number;
  productQuality: number;
  businessModel: number;
  competitive: number;
  scalability: number;
  riskAssessment: number;
  timeToMarket: number;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface ValuationAnalysis {
  estimatedValuation: number;
  valuation_range: {
    low: number;
    high: number;
  };
  valuation_method: string;
  confidence_score: number;
  key_drivers: string[];
  risk_factors: string[];
}

export interface GTMStrategy {
  positioning: string;
  targetSegments: string[];
  keyMessages: string[];
  channels: string[];
  milestones: string[];
  timeline: string;
  budget_estimate: string;
}

export interface IPStrategy {
  patents: {
    recommendation: string;
    priority_areas: string[];
    timeline: string;
  };
  trademarks: {
    recommendation: string;
    priority_areas: string[];
    timeline: string;
  };
  trade_secrets: {
    recommendation: string;
    protection_areas: string[];
    implementation: string;
  };
  copyrights: {
    recommendation: string;
    coverage_areas: string[];
    timeline: string;
  };
  contracts: {
    recommendation: string;
    key_agreements: string[];
    priority: string;
  };
}

export interface ExitStrategy {
  potential_acquirers: string[];
  acquisition_timeline: string;
  acquisition_price_range: string;
  ipo_potential: boolean;
  strategic_partnerships: string[];
  key_milestones: string[];
}

export interface AIIntegration {
  opportunities: string[];
  implementation_areas: string[];
  priority_features: string[];
  timeline: string;
  estimated_roi: string;
}

export interface BrandIdentityKit {
  brand_positioning: string;
  brand_values: string[];
  brand_personality: string;
  tagline: string;
  color_palette: string[];
  typography: string;
  visual_style: string;
  brand_voice: string;
}

export interface MarketingAutomation {
  email_sequences: string[];
  social_media_strategy: string;
  content_calendar: string;
  lead_nurturing: string;
  analytics_tracking: string;
  automation_tools: string[];
}

/**
 * Analyze venture concept using AI
 */
export async function analyzeConceptValidation(venture: VentureInput): Promise<ValidationAnalysis> {
  const prompt = `Analyze this venture concept and provide a detailed validation assessment:

Name: ${venture.name}
Description: ${venture.description}
Target Market: ${venture.targetMarket || "Not specified"}
Funding Stage: ${venture.fundingStage || "Not specified"}
Team Size: ${venture.teamSize || "Not specified"}

Provide a comprehensive analysis in JSON format with:
- conceptStrength (0-100)
- problemValidation (detailed assessment)
- solutionFeasibility (detailed assessment)
- marketOpportunity (detailed assessment)
- competitiveAdvantage (detailed assessment)
- businessModelViability (detailed assessment)
- overallAssessment (executive summary)
- redFlags (array of concerns)
- opportunities (array of opportunities)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert venture analyst. Provide detailed, actionable insights on venture concepts. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as ValidationAnalysis;
}

/**
 * Evaluate venture across multiple criteria
 */
export async function analyzeVentureEvaluation(venture: VentureInput, validation: ValidationAnalysis): Promise<EvaluationAnalysis> {
  const prompt = `Based on this venture information and initial validation, provide a comprehensive evaluation:

Name: ${venture.name}
Description: ${venture.description}
Validation Strength: ${validation.conceptStrength}/100

Score the venture on a 0-100 scale for each criterion and provide analysis in JSON format:
- marketSize
- teamCapability
- productQuality
- businessModel
- competitive
- scalability
- riskAssessment
- timeToMarket
- overallScore (weighted average)
- strengths (array)
- weaknesses (array)
- recommendations (array)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert venture evaluator. Provide detailed scoring and analysis. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as EvaluationAnalysis;
}

/**
 * Assess venture monetary valuation
 */
export async function analyzeMonetaryValuation(venture: VentureInput, evaluation: EvaluationAnalysis): Promise<ValuationAnalysis> {
  const prompt = `Based on this venture information and evaluation scores, provide a monetary valuation assessment:

Name: ${venture.name}
Description: ${venture.description}
Overall Evaluation Score: ${evaluation.overallScore}/100
Market Size Score: ${evaluation.marketSize}/100
Scalability Score: ${evaluation.scalability}/100

Provide valuation analysis in JSON format with:
- estimatedValuation (in USD)
- valuation_range { low, high }
- valuation_method (description)
- confidence_score (0-100)
- key_drivers (array)
- risk_factors (array)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert venture valuation specialist. Provide realistic, data-driven valuations. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as ValuationAnalysis;
}

/**
 * Generate GTM strategy
 */
export async function generateGTMStrategy(venture: VentureInput, evaluation: EvaluationAnalysis): Promise<GTMStrategy> {
  const prompt = `Create a comprehensive Go-To-Market (GTM) strategy for this venture:

Name: ${venture.name}
Description: ${venture.description}
Target Market: ${venture.targetMarket || "Not specified"}
Market Size Score: ${evaluation.marketSize}/100

Provide GTM strategy in JSON format with:
- positioning (clear market positioning)
- targetSegments (array of customer segments)
- keyMessages (array of core messaging)
- channels (array of distribution channels)
- milestones (array of launch milestones)
- timeline (expected timeline)
- budget_estimate (rough budget range)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert GTM strategist. Provide actionable, realistic go-to-market strategies. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as GTMStrategy;
}

/**
 * Generate IP protection strategy
 */
export async function generateIPStrategy(venture: VentureInput): Promise<IPStrategy> {
  const prompt = `Create a comprehensive Intellectual Property (IP) protection strategy for this venture:

Name: ${venture.name}
Description: ${venture.description}

Provide IP strategy in JSON format with recommendations for:
- patents { recommendation, priority_areas, timeline }
- trademarks { recommendation, priority_areas, timeline }
- trade_secrets { recommendation, protection_areas, implementation }
- copyrights { recommendation, coverage_areas, timeline }
- contracts { recommendation, key_agreements, priority }`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert IP strategist. Provide comprehensive IP protection recommendations. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as IPStrategy;
}

/**
 * Generate exit strategy recommendations
 */
export async function generateExitStrategy(venture: VentureInput, valuation: ValuationAnalysis): Promise<ExitStrategy> {
  const prompt = `Create exit strategy recommendations for this venture:

Name: ${venture.name}
Description: ${venture.description}
Estimated Valuation: $${valuation.estimatedValuation}
Confidence: ${valuation.confidence_score}%

Provide exit strategy in JSON format with:
- potential_acquirers (array of likely acquirers)
- acquisition_timeline (expected timeline)
- acquisition_price_range (estimated range)
- ipo_potential (boolean)
- strategic_partnerships (array)
- key_milestones (array of milestones to increase value)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert exit strategy advisor. Provide realistic exit scenarios and value maximization strategies. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as ExitStrategy;
}

/**
 * Identify AI integration opportunities
 */
export async function identifyAIOpportunities(venture: VentureInput): Promise<AIIntegration> {
  const prompt = `Identify AI integration opportunities for this venture:

Name: ${venture.name}
Description: ${venture.description}
Target Market: ${venture.targetMarket || "Not specified"}

Provide AI opportunities in JSON format with:
- opportunities (array of AI use cases)
- implementation_areas (array of where AI can be integrated)
- priority_features (array of highest-impact AI features)
- timeline (implementation timeline)
- estimated_roi (expected return on investment)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an AI strategy expert. Identify practical, high-impact AI integration opportunities. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as AIIntegration;
}

/**
 * Generate brand identity kit
 */
export async function generateBrandKit(venture: VentureInput): Promise<BrandIdentityKit> {
  const prompt = `Create a comprehensive brand identity kit for this venture:

Name: ${venture.name}
Description: ${venture.description}
Target Market: ${venture.targetMarket || "Not specified"}

Provide brand identity in JSON format with:
- brand_positioning (market positioning statement)
- brand_values (array of core values)
- brand_personality (personality traits)
- tagline (memorable tagline)
- color_palette (array of hex colors)
- typography (font recommendations)
- visual_style (design style description)
- brand_voice (tone and voice guidelines)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert brand strategist. Create compelling, differentiated brand identities. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as BrandIdentityKit;
}

/**
 * Generate marketing automation strategy
 */
export async function generateMarketingAutomation(venture: VentureInput, gtm: GTMStrategy): Promise<MarketingAutomation> {
  const prompt = `Create a marketing automation strategy for this venture:

Name: ${venture.name}
Description: ${venture.description}
GTM Channels: ${gtm.channels.join(", ")}
Target Segments: ${gtm.targetSegments.join(", ")}

Provide marketing automation strategy in JSON format with:
- email_sequences (array of email campaign sequences)
- social_media_strategy (social media approach)
- content_calendar (content strategy)
- lead_nurturing (lead nurturing approach)
- analytics_tracking (metrics to track)
- automation_tools (recommended tools)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert marketing automation strategist. Create scalable, efficient marketing automation strategies. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  if (typeof content !== "string") {
    throw new Error("Invalid response from LLM");
  }

  return JSON.parse(content) as MarketingAutomation;
}

/**
 * Run complete venture analysis
 */
export async function runCompleteAnalysis(venture: VentureInput) {
  try {
    // Step 1: Concept Validation
    const validation = await analyzeConceptValidation(venture);

    // Step 2: Venture Evaluation
    const evaluation = await analyzeVentureEvaluation(venture, validation);

    // Step 3: Monetary Valuation
    const valuation = await analyzeMonetaryValuation(venture, evaluation);

    // Step 4: GTM Strategy
    const gtm = await generateGTMStrategy(venture, evaluation);

    // Step 5: IP Strategy
    const ipStrategy = await generateIPStrategy(venture);

    // Step 6: Exit Strategy
    const exitStrategy = await generateExitStrategy(venture, valuation);

    // Step 7: AI Opportunities
    const aiIntegration = await identifyAIOpportunities(venture);

    // Step 8: Brand Kit
    const brandKit = await generateBrandKit(venture);

    // Step 9: Marketing Automation
    const marketingAutomation = await generateMarketingAutomation(venture, gtm);

    return {
      validation,
      evaluation,
      valuation,
      gtm,
      ipStrategy,
      exitStrategy,
      aiIntegration,
      brandKit,
      marketingAutomation,
      completedAt: new Date(),
    };
  } catch (error) {
    console.error("Error running complete analysis:", error);
    throw error;
  }
}
