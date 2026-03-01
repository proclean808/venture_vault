import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { Venture } from "@/lib/types";
import { v4 as uuid } from "uuid";

export default function VenturesScreen() {
  const router = useRouter();
  const { ventures, loading, addVenture, deleteVenture } = useVentures();
  const colors = useColors();

  const handleCreateVenture = async () => {
    const newVenture: Venture = {
      id: uuid(),
      name: "New Venture",
      description: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      ipAssetIds: [],
    };

    await addVenture(newVenture);
    router.push(`${newVenture.id}`);
  };

  const handleDeleteVenture = (id: string, name: string) => {
    Alert.alert("Delete Venture", `Are you sure you want to delete "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteVenture(id);
        },
      },
    ]);
  };

  if (loading) {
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
          <View className="gap-2 mb-2">
            <Text className="text-3xl font-bold text-foreground">Ventures</Text>
            <Text className="text-sm text-muted">
              {ventures.length === 0
                ? "No ventures yet. Create one to get started."
                : `${ventures.length} venture${ventures.length !== 1 ? "s" : ""}`}
            </Text>
          </View>

          {/* Ventures List */}
          {ventures.length === 0 ? (
            <View className="flex-1 items-center justify-center py-12">
              <Text className="text-4xl mb-4">📋</Text>
              <Text className="text-lg font-semibold text-foreground mb-2">No Ventures Yet</Text>
              <Text className="text-sm text-muted text-center mb-6">
                Create your first venture to start validating, evaluating, and valuing your ideas.
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {ventures.map((venture) => (
                <VentureCard
                  key={venture.id}
                  venture={venture}
                  onPress={() => router.push(`${venture.id}`)}
                  onDelete={() => handleDeleteVenture(venture.id, venture.name)}
                  colors={colors}
                />
              ))}
            </View>
          )}

          {/* Create Button */}
          <TouchableOpacity
            onPress={handleCreateVenture}
            className="bg-primary rounded-xl py-4 items-center mt-4 active:opacity-80"
          >
            <Text className="text-base font-semibold text-background">
              + Create New Venture
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface VentureCardProps {
  venture: Venture;
  onPress: () => void;
  onDelete: () => void;
  colors: any;
}

function VentureCard({ venture, onPress, onDelete, colors }: VentureCardProps) {
  const validationScore = venture.validation?.score ?? 0;
  const evaluationScore = venture.evaluation?.overallScore ?? 0;
  const valuationAmount = venture.valuation?.weightedAverage ?? 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface rounded-xl p-4 border border-border active:opacity-80"
    >
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1 pr-3">
          <Text className="text-base font-semibold text-foreground">{venture.name}</Text>
          {venture.description && (
            <Text className="text-sm text-muted mt-1 line-clamp-2">{venture.description}</Text>
          )}
        </View>
        <TouchableOpacity onPress={onDelete} className="p-2 active:opacity-60">
          <Text className="text-lg">✕</Text>
        </TouchableOpacity>
      </View>

      {/* Status Badges */}
      <View className="flex-row gap-2 flex-wrap">
        {venture.validation ? (
          <Badge label={`Validated: ${validationScore}%`} color="#22C55E" />
        ) : (
          <Badge label="Validation Pending" color="#F59E0B" />
        )}

        {venture.evaluation ? (
          <Badge label={`Evaluated: ${evaluationScore}%`} color="#0a7ea4" />
        ) : (
          <Badge label="Evaluation Pending" color="#F59E0B" />
        )}

        {venture.valuation ? (
          <Badge label={`Valued: $${(valuationAmount / 1000000).toFixed(1)}M`} color="#22C55E" />
        ) : (
          <Badge label="Valuation Pending" color="#F59E0B" />
        )}
      </View>

      {/* IP Assets Count */}
      {venture.ipAssetIds.length > 0 && (
        <View className="mt-3 pt-3 border-t border-border">
          <Text className="text-xs text-muted">
            🔒 {venture.ipAssetIds.length} IP asset{venture.ipAssetIds.length !== 1 ? "s" : ""}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <View
      className="rounded-full px-3 py-1"
      style={{ backgroundColor: `${color}20` }}
    >
      <Text className="text-xs font-semibold" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
