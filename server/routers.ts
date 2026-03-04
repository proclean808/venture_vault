import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as aiAnalysis from "./ai-analysis";
import { questionnaireRouter } from "./questionnaire-router";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // AI Analysis Router
  analysis: router({
    runComplete: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().min(1),
          targetMarket: z.string().optional(),
          fundingStage: z.string().optional(),
          teamSize: z.number().optional(),
        })
      )
      .mutation(({ input }) => aiAnalysis.runCompleteAnalysis(input)),

    validateConcept: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().min(1),
          targetMarket: z.string().optional(),
          fundingStage: z.string().optional(),
          teamSize: z.number().optional(),
        })
      )
      .mutation(({ input }) => aiAnalysis.analyzeConceptValidation(input)),

    generateGTM: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().min(1),
          targetMarket: z.string().optional(),
          fundingStage: z.string().optional(),
          teamSize: z.number().optional(),
        })
      )
      .mutation(({ input }) => {
        const mockEval = { marketSize: 75 } as any;
        return aiAnalysis.generateGTMStrategy(input, mockEval);
      }),

    generateIPStrategy: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().min(1),
          targetMarket: z.string().optional(),
          fundingStage: z.string().optional(),
          teamSize: z.number().optional(),
        })
      )
      .mutation(({ input }) => aiAnalysis.generateIPStrategy(input)),

    generateBrandKit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().min(1),
          targetMarket: z.string().optional(),
          fundingStage: z.string().optional(),
          teamSize: z.number().optional(),
        })
      )
      .mutation(({ input }) => aiAnalysis.generateBrandKit(input)),

    identifyAIOpportunities: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().min(1),
          targetMarket: z.string().optional(),
          fundingStage: z.string().optional(),
          teamSize: z.number().optional(),
        })
      )
      .mutation(({ input }) => aiAnalysis.identifyAIOpportunities(input)),
  }),

  // Questionnaire Router for voice-interactive conversations
  questionnaire: questionnaireRouter,
});

export type AppRouter = typeof appRouter;
