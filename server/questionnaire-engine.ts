import { invokeLLM } from "./_core/llm";

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface ConversationContext {
  ventureId: string;
  ventureName: string;
  ventureDescription: string;
  messages: ConversationMessage[];
  researchPhase: "discovery" | "validation" | "market" | "team" | "financial" | "complete";
  extractedInsights: Record<string, any>;
  startedAt: number;
}

export interface QuestionnaireResponse {
  nextQuestion: string;
  phase: string;
  researchProgress: number;
  extractedData: Record<string, any>;
  isComplete: boolean;
}

/**
 * Generate initial discovery questions based on venture
 */
export async function generateInitialQuestions(
  ventureName: string,
  ventureDescription: string
): Promise<string> {
  const prompt = `You are an expert venture advisor conducting an initial discovery conversation. 
  
Venture: ${ventureName}
Description: ${ventureDescription}

Generate 2-3 warm, conversational opening questions to understand this venture better. 
Ask about the core problem they're solving and their vision. Keep questions natural and engaging.
Respond with just the questions, no preamble.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a friendly venture advisor having a natural conversation. Ask one question at a time. Be conversational and warm.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = response.choices[0].message.content;
  return typeof content === "string" ? content : "";
}

/**
 * Process user response and generate next question
 */
export async function processResponseAndGenerateNext(
  context: ConversationContext,
  userResponse: string
): Promise<QuestionnaireResponse> {
  // Add user message to context
  context.messages.push({
    role: "user",
    content: userResponse,
    timestamp: Date.now(),
  });

  // Determine research phase based on conversation length
  const phase = determinePhase(context.messages.length, context.researchPhase);

  // Extract insights from response
  const insights = await extractInsights(context, userResponse, phase);
  Object.assign(context.extractedInsights, insights);

  // Check if research is complete
  const isComplete = context.messages.length >= 12; // 6 exchanges

  if (isComplete) {
    return {
      nextQuestion: "Thank you! I have enough information to provide comprehensive analysis.",
      phase: "complete",
      researchProgress: 100,
      extractedData: context.extractedInsights,
      isComplete: true,
    };
  }

  // Generate next question based on phase
  const nextQuestion = await generateContextAwareQuestion(context, phase);

  // Add assistant message
  context.messages.push({
    role: "assistant",
    content: nextQuestion,
    timestamp: Date.now(),
  });

  const progress = Math.min(100, (context.messages.length / 12) * 100);

  return {
    nextQuestion,
    phase,
    researchProgress: Math.round(progress),
    extractedData: context.extractedInsights,
    isComplete: false,
  };
}

/**
 * Determine current research phase
 */
function determinePhase(
  messageCount: number,
  currentPhase: string
): "discovery" | "validation" | "market" | "team" | "financial" | "complete" {
  if (messageCount <= 2) return "discovery";
  if (messageCount <= 4) return "validation";
  if (messageCount <= 6) return "market";
  if (messageCount <= 8) return "team";
  if (messageCount <= 10) return "financial";
  return "complete";
}

/**
 * Extract insights from user response
 */
async function extractInsights(
  context: ConversationContext,
  userResponse: string,
  phase: string
): Promise<Record<string, any>> {
  const conversationHistory = context.messages.map((m) => `${m.role}: ${m.content}`).join("\n");

  const prompt = `Based on this conversation about a venture, extract key insights from the latest user response.

Venture: ${context.ventureName}
Current Phase: ${phase}

Conversation:
${conversationHistory}

Latest Response: ${userResponse}

Extract relevant information in JSON format with keys like:
- problem_statement
- target_market
- solution_approach
- competitive_advantage
- team_experience
- funding_needs
- timeline
- key_metrics
- risks_identified
- unique_insights

Only include fields where information was provided. Return valid JSON.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Extract key venture information from conversations. Return only valid JSON.",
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
  if (typeof content !== "string") return {};

  try {
    return JSON.parse(content);
  } catch {
    return {};
  }
}

/**
 * Generate context-aware next question
 */
async function generateContextAwareQuestion(
  context: ConversationContext,
  phase: string
): Promise<string> {
  const conversationHistory = context.messages.map((m) => `${m.role}: ${m.content}`).join("\n");
  const extractedData = JSON.stringify(context.extractedInsights, null, 2);

  const phaseGuidance = {
    discovery: "Ask about the core problem and vision",
    validation: "Ask about customer validation and market fit",
    market: "Ask about target market size and opportunity",
    team: "Ask about team experience and capabilities",
    financial: "Ask about funding needs and financial projections",
  };

  const prompt = `You are an expert venture advisor conducting a deep research conversation.

Venture: ${context.ventureName}
Current Phase: ${phase}
Guidance: ${phaseGuidance[phase as keyof typeof phaseGuidance]}

Conversation so far:
${conversationHistory}

Already extracted data:
${extractedData}

Generate the next natural follow-up question. Ask one specific question that:
1. Builds on what they've already shared
2. Focuses on the current phase topic
3. Is conversational and engaging
4. Reveals deeper insights about their venture

Respond with just the question, no preamble.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a friendly venture advisor. Ask one specific, natural follow-up question. Be conversational.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = response.choices[0].message.content;
  return typeof content === "string" ? content : "Tell me more about your venture.";
}

/**
 * Generate personalized analysis based on conversation
 */
export async function generatePersonalizedAnalysis(context: ConversationContext): Promise<any> {
  const conversationHistory = context.messages.map((m) => `${m.role}: ${m.content}`).join("\n");
  const extractedData = JSON.stringify(context.extractedInsights, null, 2);

  const prompt = `Based on this deep research conversation with a founder, provide comprehensive venture analysis.

Venture: ${context.ventureName}
Description: ${context.ventureDescription}

Full Conversation:
${conversationHistory}

Extracted Data:
${extractedData}

Provide analysis in JSON format with:
- executive_summary (2-3 sentences)
- strengths (array of key strengths)
- weaknesses (array of concerns)
- opportunities (array of market opportunities)
- threats (array of risks)
- validation_score (0-100)
- market_opportunity_score (0-100)
- team_capability_score (0-100)
- financial_viability_score (0-100)
- overall_recommendation (strong pass / pass / hold / revisit / pass)
- key_next_steps (array of recommended actions)
- critical_questions (array of questions to validate further)
- investor_appeal (brief assessment)
- estimated_valuation_range (e.g., "$2M - $5M")

Return valid JSON.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Provide comprehensive venture analysis based on founder conversation. Return only valid JSON.",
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
  if (typeof content !== "string") throw new Error("Invalid response from LLM");

  return JSON.parse(content);
}

/**
 * Generate summary of conversation
 */
export async function generateConversationSummary(context: ConversationContext): Promise<string> {
  const conversationHistory = context.messages.map((m) => `${m.role}: ${m.content}`).join("\n");

  const prompt = `Summarize this venture advisor conversation in 3-4 sentences, highlighting the key insights and venture potential.

Venture: ${context.ventureName}

Conversation:
${conversationHistory}

Provide a concise, professional summary.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Summarize venture conversations concisely and professionally.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = response.choices[0].message.content;
  return typeof content === "string" ? content : "";
}

/**
 * Create new conversation context
 */
export function createConversationContext(
  ventureId: string,
  ventureName: string,
  ventureDescription: string
): ConversationContext {
  return {
    ventureId,
    ventureName,
    ventureDescription,
    messages: [],
    researchPhase: "discovery",
    extractedInsights: {},
    startedAt: Date.now(),
  };
}
