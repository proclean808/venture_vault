import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import { Venture } from "@/lib/types";
import { trpc } from "@/lib/trpc";
// Voice interaction will be implemented with native speech recognition

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export default function VoiceAdvisorScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getVenture, loading } = useVentures();
  const colors = useColors();

  const [venture, setVenture] = useState<Venture | null>(null);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [researchProgress, setResearchProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<
    "discovery" | "validation" | "market" | "team" | "financial" | "complete"
  >("discovery");
  const [isConversationComplete, setIsConversationComplete] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const startConversationMutation = trpc.questionnaire.startConversation.useMutation();
  const processResponseMutation = trpc.questionnaire.processResponse.useMutation();
  const generateAnalysisMutation = trpc.questionnaire.generateAnalysis.useMutation();

  useEffect(() => {
    if (id && typeof id === "string") {
      const v = getVenture(id);
      if (v) {
        setVenture(v);
        initializeConversation(v);
      }
    }
  }, [id, getVenture]);

  const initializeConversation = async (v: Venture) => {
    try {
      const initialQuestion = await startConversationMutation.mutateAsync({
        ventureId: v.id,
        ventureName: v.name,
        ventureDescription: v.description,
      });

      setCurrentQuestion(initialQuestion);
      setConversationHistory([
        {
          role: "assistant",
          content: initialQuestion,
          timestamp: Date.now(),
        },
      ]);

      // Note: Text-to-speech can be implemented with native APIs
    } catch (error) {
      console.error("Error initializing conversation:", error);
      Alert.alert("Error", "Failed to start conversation");
    }
  };

  const handleProcessResponse = async (userResponse: string) => {
    if (!venture) return;

    setIsProcessing(true);

    try {
      // Add user response to history
      const updatedHistory: ConversationMessage[] = [
        ...conversationHistory,
        {
          role: "user",
          content: userResponse,
          timestamp: Date.now(),
        },
      ];
      setConversationHistory(updatedHistory);

      // Process response and get next question
      const result = await processResponseMutation.mutateAsync({
        ventureId: venture.id,
        ventureName: venture.name,
        ventureDescription: venture.description,
        conversationHistory: updatedHistory,
        userResponse,
        currentPhase,
      });

      setCurrentQuestion(result.nextQuestion);
      setResearchProgress(result.researchProgress);
      setCurrentPhase(result.phase as any);

      // Add assistant response to history
      const finalHistory: ConversationMessage[] = [
        ...updatedHistory,
        {
          role: "assistant",
          content: result.nextQuestion,
          timestamp: Date.now(),
        },
      ];
      setConversationHistory(finalHistory);

      if (result.isComplete) {
        setIsConversationComplete(true);

        // Generate personalized analysis
        const analysisResult = await generateAnalysisMutation.mutateAsync({
          ventureId: venture.id,
          ventureName: venture.name,
          ventureDescription: venture.description,
          conversationHistory: finalHistory,
        });

        setAnalysis(analysisResult);
        Alert.alert("Success", "Analysis complete! Review your personalized insights below.");
      } else {
        // Note: Text-to-speech can be implemented with native APIs
      }
    } catch (error) {
      console.error("Error processing response:", error);
      Alert.alert("Error", "Failed to process response");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMicrophonePress = async () => {
    setIsListening(true);
    try {
      // Note: In a real app, you would use expo-speech-recognition
      // For now, we'll show a placeholder
      Alert.prompt("Your Response", "What would you like to say?", [
        {
          text: "Cancel",
          onPress: () => setIsListening(false),
          style: "cancel",
        },
        {
          text: "Submit",
          onPress: (text: string | undefined) => {
            if (text && text.trim()) {
              handleProcessResponse(text.trim());
            }
            setIsListening(false);
          },
        },
      ]);
    } catch (error) {
      console.error("Error with microphone:", error);
      setIsListening(false);
    }
  };

  if (loading || !venture) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-4">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-2">
            <TouchableOpacity onPress={() => router.back()} className="p-2 active:opacity-60">
              <Text className="text-lg">← Back</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground">🎙️ Voice Advisor</Text>
            <View className="w-10" />
          </View>

          {/* Progress Bar */}
          <View className="bg-surface rounded-full h-2 overflow-hidden border border-border">
            <View
              className="bg-primary h-full"
              style={{ width: `${researchProgress}%` }}
            />
          </View>
          <Text className="text-xs text-muted text-center">
            Research Progress: {researchProgress}% • Phase: {currentPhase}
          </Text>

          {/* Conversation Display */}
          <View className="bg-surface rounded-xl p-4 border border-border gap-3 min-h-48">
            {conversationHistory.length === 0 ? (
              <View className="items-center justify-center h-40 gap-2">
                <Text className="text-3xl">🎙️</Text>
                <Text className="text-sm text-muted text-center">
                  Starting conversation...
                </Text>
              </View>
            ) : (
              conversationHistory.map((msg, idx) => (
                <View
                  key={idx}
                  className={`rounded-lg p-3 ${
                    msg.role === "assistant"
                      ? "bg-primary/10 border border-primary/30"
                      : "bg-background border border-border"
                  }`}
                >
                  <Text className="text-xs font-semibold text-muted mb-1">
                    {msg.role === "assistant" ? "🤖 Advisor" : "👤 You"}
                  </Text>
                  <Text className="text-sm text-foreground leading-relaxed">
                    {msg.content}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Microphone Button */}
          {!isConversationComplete && (
            <TouchableOpacity
              onPress={handleMicrophonePress}
              disabled={isListening || isProcessing}
              className={`rounded-xl py-4 items-center ${
                isListening || isProcessing ? "opacity-60" : "active:opacity-80"
              } ${isListening ? "bg-error" : "bg-primary"}`}
            >
              {isListening || isProcessing ? (
                <View className="flex-row items-center gap-2">
                  <ActivityIndicator size="small" color={colors.background} />
                  <Text className="text-base font-semibold text-background">
                    {isListening ? "Listening..." : "Processing..."}
                  </Text>
                </View>
              ) : (
                <Text className="text-base font-semibold text-background">
                  🎙️ Tap to Respond
                </Text>
              )}
            </TouchableOpacity>
          )}

          {/* Analysis Results */}
          {isConversationComplete && analysis && (
            <View className="bg-success/10 border border-success rounded-xl p-4 gap-3">
              <Text className="text-lg font-bold text-foreground">✓ Analysis Complete</Text>

              <View className="gap-2">
                <Text className="text-xs font-semibold text-muted uppercase">Executive Summary</Text>
                <Text className="text-sm text-foreground">
                  {analysis.executive_summary}
                </Text>
              </View>

              <View className="gap-2">
                <Text className="text-xs font-semibold text-muted uppercase">Scores</Text>
                <View className="gap-1">
                  <ScoreRow label="Validation" score={analysis.validation_score} />
                  <ScoreRow label="Market Opportunity" score={analysis.market_opportunity_score} />
                  <ScoreRow label="Team Capability" score={analysis.team_capability_score} />
                  <ScoreRow label="Financial Viability" score={analysis.financial_viability_score} />
                </View>
              </View>

              <View className="gap-2">
                <Text className="text-xs font-semibold text-muted uppercase">Recommendation</Text>
                <Text className="text-sm font-bold text-success">
                  {analysis.overall_recommendation}
                </Text>
              </View>

              <View className="gap-2">
                <Text className="text-xs font-semibold text-muted uppercase">Estimated Valuation</Text>
                <Text className="text-sm text-foreground">
                  {analysis.estimated_valuation_range}
                </Text>
              </View>

              {analysis.key_next_steps && analysis.key_next_steps.length > 0 && (
                <View className="gap-2">
                  <Text className="text-xs font-semibold text-muted uppercase">Next Steps</Text>
                  {analysis.key_next_steps.map((step: string, idx: number) => (
                    <Text key={idx} className="text-sm text-foreground">
                      • {step}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function ScoreRow({ label, score }: { label: string; score: number }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-sm text-muted">{label}</Text>
      <View className="flex-row items-center gap-2">
        <View className="bg-background rounded-full h-2 w-16 overflow-hidden border border-border">
          <View
            className="bg-primary h-full"
            style={{ width: `${score}%` }}
          />
        </View>
        <Text className="text-sm font-semibold text-foreground w-8 text-right">
          {score}%
        </Text>
      </View>
    </View>
  );
}
