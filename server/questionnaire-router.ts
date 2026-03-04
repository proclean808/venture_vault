import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as questionnaireEngine from "./questionnaire-engine";

export const questionnaireRouter = router({
  // Start a new conversation
  startConversation: publicProcedure
    .input(
      z.object({
        ventureId: z.string(),
        ventureName: z.string(),
        ventureDescription: z.string(),
      })
    )
    .mutation(({ input }) => {
      const context = questionnaireEngine.createConversationContext(
        input.ventureId,
        input.ventureName,
        input.ventureDescription
      );

      // Generate initial questions
      return questionnaireEngine.generateInitialQuestions(input.ventureName, input.ventureDescription);
    }),

  // Process user response and get next question
  processResponse: publicProcedure
    .input(
      z.object({
        ventureId: z.string(),
        ventureName: z.string(),
        ventureDescription: z.string(),
        conversationHistory: z.array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string(),
            timestamp: z.number(),
          })
        ),
        userResponse: z.string(),
        currentPhase: z.enum(["discovery", "validation", "market", "team", "financial", "complete"]),
      })
    )
    .mutation(({ input }) => {
      const context: questionnaireEngine.ConversationContext = {
        ventureId: input.ventureId,
        ventureName: input.ventureName,
        ventureDescription: input.ventureDescription,
        messages: input.conversationHistory,
        researchPhase: input.currentPhase,
        extractedInsights: {},
        startedAt: Date.now(),
      };

      return questionnaireEngine.processResponseAndGenerateNext(context, input.userResponse);
    }),

  // Generate personalized analysis after conversation
  generateAnalysis: publicProcedure
    .input(
      z.object({
        ventureId: z.string(),
        ventureName: z.string(),
        ventureDescription: z.string(),
        conversationHistory: z.array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string(),
            timestamp: z.number(),
          })
        ),
      })
    )
    .mutation(({ input }) => {
      const context: questionnaireEngine.ConversationContext = {
        ventureId: input.ventureId,
        ventureName: input.ventureName,
        ventureDescription: input.ventureDescription,
        messages: input.conversationHistory,
        researchPhase: "complete",
        extractedInsights: {},
        startedAt: Date.now(),
      };

      return questionnaireEngine.generatePersonalizedAnalysis(context);
    }),

  // Get conversation summary
  getSummary: publicProcedure
    .input(
      z.object({
        ventureId: z.string(),
        ventureName: z.string(),
        ventureDescription: z.string(),
        conversationHistory: z.array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string(),
            timestamp: z.number(),
          })
        ),
      })
    )
    .mutation(({ input }) => {
      const context: questionnaireEngine.ConversationContext = {
        ventureId: input.ventureId,
        ventureName: input.ventureName,
        ventureDescription: input.ventureDescription,
        messages: input.conversationHistory,
        researchPhase: "complete",
        extractedInsights: {},
        startedAt: Date.now(),
      };

      return questionnaireEngine.generateConversationSummary(context);
    }),
});
