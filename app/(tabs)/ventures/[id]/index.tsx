import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert, TextInput } from "react-native";
import { useLocalSearchParams, useRouter, Link } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import { Venture } from "@/lib/types";

export default function VentureDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getVenture, updateVenture, loading } = useVentures();
  const colors = useColors();

  const [venture, setVenture] = useState<Venture | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (id && typeof id === "string") {
      const v = getVenture(id);
      if (v) {
        setVenture(v);
        setName(v.name);
        setDescription(v.description);
      }
    }
  }, [id, getVenture]);

  const handleSave = async () => {
    if (!venture) return;

    const updated = {
      ...venture,
      name: name.trim() || "Untitled Venture",
      description: description.trim(),
    };

    await updateVenture(updated);
    setVenture(updated);
    setIsEditing(false);
    Alert.alert("Success", "Venture updated successfully");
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
          {/* Header with Back Button */}
          <View className="flex-row items-center justify-between mb-2">
            <TouchableOpacity onPress={() => router.back()} className="p-2 active:opacity-60">
              <Text className="text-lg">← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsEditing(!isEditing)}
              className="p-2 active:opacity-60"
            >
              <Text className="text-lg">{isEditing ? "✓" : "✎"}</Text>
            </TouchableOpacity>
          </View>

          {/* Venture Info */}
          <View className="gap-3 bg-surface rounded-xl p-4 border border-border">
            {isEditing ? (
              <>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Venture Name"
                  className="text-xl font-bold text-foreground p-2 border border-border rounded-lg"
                  placeholderTextColor={colors.muted}
                />
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Venture Description"
                  multiline
                  numberOfLines={4}
                  className="text-sm text-foreground p-2 border border-border rounded-lg"
                  placeholderTextColor={colors.muted}
                />
                <TouchableOpacity
                  onPress={handleSave}
                  className="bg-primary rounded-lg py-2 items-center active:opacity-80"
                >
                  <Text className="text-base font-semibold text-background">Save Changes</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text className="text-2xl font-bold text-foreground">{venture.name}</Text>
                {venture.description && (
                  <Text className="text-sm text-muted">{venture.description}</Text>
                )}
                <Text className="text-xs text-muted mt-2">
                  Created: {new Date(venture.createdAt).toLocaleDateString()}
                </Text>
              </>
            )}
          </View>

          {/* Validation Section */}
          <ModuleSection
            title="Venture Validation"
            icon="✓"
            isCompleted={!!venture.validation}
            href="validation"
            colors={colors}
          >
            {venture.validation && (
              <View className="gap-2 mt-3">
                <Text className="text-sm text-muted">
                  <Text className="font-semibold">Score:</Text> {venture.validation.score}%
                </Text>
                <Text className="text-sm text-muted line-clamp-2">
                  <Text className="font-semibold">Problem:</Text> {venture.validation.problem}
                </Text>
              </View>
            )}
          </ModuleSection>

          {/* Evaluation Section */}
          <ModuleSection
            title="Venture Evaluation"
            icon="⭐"
            isCompleted={!!venture.evaluation}
            href="evaluation"
            colors={colors}
          >
            {venture.evaluation && (
              <View className="gap-2 mt-3">
                <Text className="text-sm text-muted">
                  <Text className="font-semibold">Score:</Text> {venture.evaluation.overallScore}%
                </Text>
                <Text className="text-sm text-muted">
                  <Text className="font-semibold">Strengths:</Text> {venture.evaluation.strengths.join(", ")}
                </Text>
              </View>
            )}
          </ModuleSection>

          {/* Valuation Section */}
          <ModuleSection
            title="Monetary Valuation"
            icon="💰"
            isCompleted={!!venture.valuation}
            href="valuation"
            colors={colors}
          >
            {venture.valuation && (
              <View className="gap-2 mt-3">
                <Text className="text-sm text-muted">
                  <Text className="font-semibold">Valuation:</Text> ${(venture.valuation.weightedAverage / 1000000).toFixed(1)}M
                </Text>
                <Text className="text-sm text-muted">
                  <Text className="font-semibold">Range:</Text> ${(venture.valuation.range.low / 1000000).toFixed(1)}M - ${(venture.valuation.range.high / 1000000).toFixed(1)}M
                </Text>
              </View>
            )}
          </ModuleSection>

          {/* AI Advisor Section */}
          <ModuleSection
            title="AI Advisor"
            icon="🤖"
            isCompleted={false}
            href="ai-advisor"
            colors={colors}
          >
            <View className="gap-2 mt-3">
              <Text className="text-sm text-muted">
                Get AI-powered insights on validation, evaluation, GTM, IP strategy, and more
              </Text>
            </View>
          </ModuleSection>

          {/* Voice Advisor Section */}
          <ModuleSection
            title="Voice Advisor"
            icon="🎙️"
            isCompleted={false}
            href="voice-advisor"
            colors={colors}
          >
            <View className="gap-2 mt-3">
              <Text className="text-sm text-muted">
                Have a conversational deep-dive with AI to explore your venture
              </Text>
            </View>
          </ModuleSection>

          {/* IP Assets Section */}
          <ModuleSection
            title="IP Vault"
            icon="🔒"
            isCompleted={venture.ipAssetIds.length > 0}
            href="../../ip-vault"
            colors={colors}
          >
            <View className="gap-2 mt-3">
              <Text className="text-sm text-muted">
                {venture.ipAssetIds.length} asset{venture.ipAssetIds.length !== 1 ? "s" : ""} in vault
              </Text>
            </View>
          </ModuleSection>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface ModuleSectionProps {
  title: string;
  icon: string;
  isCompleted: boolean;
  href?: string;
  onPress?: () => void;
  colors: any;
  children?: React.ReactNode;
}

function ModuleSection({
  title,
  icon,
  isCompleted,
  href,
  onPress,
  colors,
  children,
}: ModuleSectionProps) {
  const content = (
    <View className="bg-surface rounded-xl p-4 border border-border active:opacity-80">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3 flex-1">
          <Text className="text-2xl">{icon}</Text>
          <View>
            <Text className="text-base font-semibold text-foreground">{title}</Text>
            <Text className="text-xs text-muted mt-1">
              {isCompleted ? "✓ Completed" : "○ Not started"}
            </Text>
          </View>
        </View>
        <Text className="text-lg">→</Text>
      </View>
      {children}
    </View>
  );

  if (href) {
    return <Link href={href} asChild><TouchableOpacity>{content}</TouchableOpacity></Link>;
  }

  return (
    <TouchableOpacity onPress={onPress}>
      {content}
    </TouchableOpacity>
  );
}
