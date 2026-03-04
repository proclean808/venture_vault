import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, TextInput, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import { Venture } from "@/lib/types";
import { trpc } from "@/lib/trpc";

interface AnalysisResult {
  validation?: any;
  evaluation?: any;
  valuation?: any;
  gtm?: any;
  ipStrategy?: any;
  exitStrategy?: any;
  aiIntegration?: any;
  brandKit?: any;
  marketingAutomation?: any;
}

export default function AIAdvisorScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getVenture, loading } = useVentures();
  const colors = useColors();

  const [venture, setVenture] = useState<Venture | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<"validation" | "evaluation" | "valuation" | "gtm" | "ip" | "exit" | "ai" | "brand" | "marketing">("validation");

  const runAnalysisMutation = trpc.analysis.runComplete.useMutation();

  useEffect(() => {
    if (id && typeof id === "string") {
      const v = getVenture(id);
      if (v) {
        setVenture(v);
      }
    }
  }, [id, getVenture]);

  const handleRunAnalysis = async () => {
    if (!venture) return;

    setIsAnalyzing(true);
    try {
      const result = await runAnalysisMutation.mutateAsync({
        name: venture.name,
        description: venture.description,
        targetMarket: venture.description,
        fundingStage: "seed",
        teamSize: 3,
      });

      setAnalysis(result);
      Alert.alert("Success", "AI analysis completed!");
    } catch (error) {
      console.error("Analysis error:", error);
      Alert.alert("Error", "Failed to run analysis. Please try again.");
    } finally {
      setIsAnalyzing(false);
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
            <Text className="text-2xl font-bold text-foreground">🤖 AI Advisor</Text>
            <View className="w-10" />
          </View>

          {/* Run Analysis Button */}
          <TouchableOpacity
            onPress={handleRunAnalysis}
            disabled={isAnalyzing}
            className={`rounded-xl py-4 items-center ${isAnalyzing ? "opacity-60" : "active:opacity-80"} ${analysis ? "bg-success/20 border border-success" : "bg-primary"}`}
          >
            {isAnalyzing ? (
              <View className="flex-row items-center gap-2">
                <ActivityIndicator size="small" color={colors.primary} />
                <Text className="text-base font-semibold text-foreground">Analyzing...</Text>
              </View>
            ) : (
              <Text className={`text-base font-semibold ${analysis ? "text-success" : "text-background"}`}>
                {analysis ? "✓ Analysis Complete" : "Run AI Analysis"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Analysis Results */}
          {analysis && (
            <>
              {/* Tab Navigation */}
              <View className="gap-2">
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {[
                    { key: "validation", label: "✓ Validation", icon: "✓" },
                    { key: "evaluation", label: "⭐ Evaluation", icon: "⭐" },
                    { key: "valuation", label: "💰 Valuation", icon: "💰" },
                    { key: "gtm", label: "🚀 GTM", icon: "🚀" },
                    { key: "ip", label: "🔒 IP", icon: "🔒" },
                    { key: "exit", label: "🎯 Exit", icon: "🎯" },
                    { key: "ai", label: "🤖 AI", icon: "🤖" },
                    { key: "brand", label: "🎨 Brand", icon: "🎨" },
                    { key: "marketing", label: "📊 Marketing", icon: "📊" },
                  ].map((tab) => (
                    <TouchableOpacity
                      key={tab.key}
                      onPress={() => setActiveTab(tab.key as any)}
                      className={`rounded-full px-4 py-2 ${activeTab === tab.key ? "bg-primary" : "bg-surface border border-border"}`}
                    >
                      <Text className={`text-sm font-semibold ${activeTab === tab.key ? "text-background" : "text-foreground"}`}>
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Content Sections */}
              {activeTab === "validation" && analysis.validation && (
                <AnalysisSection title="Concept Validation" data={analysis.validation} colors={colors} />
              )}

              {activeTab === "evaluation" && analysis.evaluation && (
                <AnalysisSection title="Venture Evaluation" data={analysis.evaluation} colors={colors} />
              )}

              {activeTab === "valuation" && analysis.valuation && (
                <AnalysisSection title="Monetary Valuation" data={analysis.valuation} colors={colors} />
              )}

              {activeTab === "gtm" && analysis.gtm && (
                <AnalysisSection title="Go-To-Market Strategy" data={analysis.gtm} colors={colors} />
              )}

              {activeTab === "ip" && analysis.ipStrategy && (
                <AnalysisSection title="IP Protection Strategy" data={analysis.ipStrategy} colors={colors} />
              )}

              {activeTab === "exit" && analysis.exitStrategy && (
                <AnalysisSection title="Exit Strategy" data={analysis.exitStrategy} colors={colors} />
              )}

              {activeTab === "ai" && analysis.aiIntegration && (
                <AnalysisSection title="AI Integration Opportunities" data={analysis.aiIntegration} colors={colors} />
              )}

              {activeTab === "brand" && analysis.brandKit && (
                <AnalysisSection title="Brand Identity Kit" data={analysis.brandKit} colors={colors} />
              )}

              {activeTab === "marketing" && analysis.marketingAutomation && (
                <AnalysisSection title="Marketing Automation Strategy" data={analysis.marketingAutomation} colors={colors} />
              )}
            </>
          )}

          {/* Empty State */}
          {!analysis && (
            <View className="bg-surface rounded-xl p-6 border border-border items-center gap-3 mt-4">
              <Text className="text-2xl">🤖</Text>
              <Text className="text-base font-semibold text-foreground text-center">
                AI-Powered Venture Analysis
              </Text>
              <Text className="text-sm text-muted text-center">
                Click "Run AI Analysis" to get comprehensive insights on concept validation, evaluation, valuation, GTM strategy, IP protection, exit strategies, AI opportunities, brand identity, and marketing automation.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface AnalysisSectionProps {
  title: string;
  data: any;
  colors: any;
}

function AnalysisSection({ title, data, colors }: AnalysisSectionProps) {
  return (
    <View className="bg-surface rounded-xl p-4 border border-border gap-3">
      <Text className="text-base font-semibold text-foreground">{title}</Text>

      {/* Display data as key-value pairs */}
      {Object.entries(data).map(([key, value]) => {
        if (Array.isArray(value)) {
          return (
            <View key={key} className="gap-2">
              <Text className="text-xs font-semibold text-muted uppercase">{key}</Text>
              {value.map((item, idx) => (
                <View key={idx} className="bg-background rounded-lg p-2 border border-border/50">
                  <Text className="text-sm text-foreground">{String(item)}</Text>
                </View>
              ))}
            </View>
          );
        }

        if (typeof value === "object" && value !== null) {
          return (
            <View key={key} className="gap-2">
              <Text className="text-xs font-semibold text-muted uppercase">{key}</Text>
              <View className="bg-background rounded-lg p-3 border border-border/50">
                {Object.entries(value).map(([subKey, subValue]) => (
                  <View key={subKey} className="flex-row justify-between py-1 border-b border-border/30">
                    <Text className="text-xs text-muted capitalize">{subKey}</Text>
                    <Text className="text-sm font-semibold text-foreground">{String(subValue)}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        }

        return (
          <View key={key} className="flex-row justify-between items-center py-2 border-b border-border/30">
            <Text className="text-sm text-muted capitalize">{key}</Text>
            <Text className="text-sm font-semibold text-foreground">{String(value)}</Text>
          </View>
        );
      })}
    </View>
  );
}
