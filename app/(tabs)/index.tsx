import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";

export default function HomeScreen() {
  const router = useRouter();
  const { ventures, ipAssets, loading } = useVentures();
  const colors = useColors();

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  // Calculate statistics
  const totalVentures = ventures.length;
  const validatedVentures = ventures.filter((v) => v.validation).length;
  const evaluatedVentures = ventures.filter((v) => v.evaluation).length;
  const valuedVentures = ventures.filter((v) => v.valuation).length;
  const totalIPAssets = ipAssets.length;
  const totalValuation = ventures.reduce((sum, v) => sum + (v.valuation?.weightedAverage || 0), 0);

  const recentVenture = ventures.length > 0 ? ventures[ventures.length - 1] : null;

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">VentureVault</Text>
            <Text className="text-sm text-muted">
              {totalVentures === 0
                ? "Start by creating your first venture"
                : `Managing ${totalVentures} venture${totalVentures !== 1 ? "s" : ""}`}
            </Text>
          </View>

          {/* Quick Stats */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted">QUICK STATS</Text>
            <View className="flex-row gap-2">
              <StatCard label="Ventures" value={totalVentures} />
              <StatCard label="IP Assets" value={totalIPAssets} />
              <StatCard label="Validated" value={validatedVentures} />
            </View>
          </View>

          {/* Main Action Cards */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted">MODULES</Text>

            {/* Venture Validation Card */}
            <ActionCard
              title="Venture Validation"
              subtitle="Validate your concept"
              icon="✓"
              progress={validatedVentures}
              total={totalVentures}
              onPress={() => {
                if (totalVentures === 0) {
                  router.push("/ventures");
                } else {
                  router.push("/ventures");
                }
              }}
              colors={colors}
            />

            {/* Venture Evaluation Card */}
            <ActionCard
              title="Venture Evaluation"
              subtitle="Score your venture"
              icon="⭐"
              progress={evaluatedVentures}
              total={totalVentures}
              onPress={() => router.push("/ventures")}
              colors={colors}
            />

            {/* Monetary Valuation Card */}
            <ActionCard
              title="Monetary Valuation"
              subtitle="Calculate venture value"
              icon="💰"
              progress={valuedVentures}
              total={totalVentures}
              onPress={() => router.push("/ventures")}
              colors={colors}
            />

            {/* IP Vault Card */}
            <ActionCard
              title="IP Vault"
              subtitle={`${totalIPAssets} asset${totalIPAssets !== 1 ? "s" : ""}`}
              icon="🔒"
              progress={totalIPAssets}
              total={totalIPAssets > 0 ? totalIPAssets : 1}
              onPress={() => router.push("/ip-vault")}
              colors={colors}
            />
          </View>

          {/* Recent Activity */}
          {recentVenture && (
            <View className="gap-3">
              <Text className="text-sm font-semibold text-muted">RECENT VENTURE</Text>
              <TouchableOpacity
                onPress={() => router.push(`/ventures/${recentVenture.id}`)}
                className="bg-surface rounded-xl p-4 border border-border"
              >
                <Text className="text-base font-semibold text-foreground mb-1">
                  {recentVenture.name}
                </Text>
                <Text className="text-sm text-muted mb-3 line-clamp-2">
                  {recentVenture.description || "No description"}
                </Text>
                <View className="flex-row gap-2">
                  {recentVenture.validation && (
                    <View className="flex-1 bg-primary/10 rounded-lg px-2 py-1">
                      <Text className="text-xs font-semibold text-primary">
                        Validated: {recentVenture.validation.score}%
                      </Text>
                    </View>
                  )}
                  {recentVenture.evaluation && (
                    <View className="flex-1 bg-success/10 rounded-lg px-2 py-1">
                      <Text className="text-xs font-semibold text-success">
                        Evaluated: {recentVenture.evaluation.overallScore}%
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Create New Venture Button */}
          <TouchableOpacity
            onPress={() => router.push("/ventures")}
            className="bg-primary rounded-xl py-4 items-center active:opacity-80"
          >
            <Text className="text-base font-semibold text-background">
              {totalVentures === 0 ? "Create First Venture" : "Create New Venture"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <View className="flex-1 bg-surface rounded-lg p-3 border border-border items-center">
      <Text className="text-2xl font-bold text-foreground">{value}</Text>
      <Text className="text-xs text-muted mt-1">{label}</Text>
    </View>
  );
}

interface ActionCardProps {
  title: string;
  subtitle: string;
  icon: string;
  progress: number;
  total: number;
  onPress: () => void;
  colors: any;
}

function ActionCard({
  title,
  subtitle,
  icon,
  progress,
  total,
  onPress,
  colors,
}: ActionCardProps) {
  const percentage = total === 0 ? 0 : Math.round((progress / total) * 100);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface rounded-xl p-4 border border-border active:opacity-80"
    >
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{title}</Text>
          <Text className="text-sm text-muted mt-1">{subtitle}</Text>
        </View>
        <Text className="text-2xl ml-2">{icon}</Text>
      </View>

      {/* Progress Bar */}
      {total > 0 && (
        <View className="gap-2">
          <View className="h-2 bg-border rounded-full overflow-hidden">
            <View
              className="h-full bg-primary rounded-full"
              style={{ width: `${percentage}%` }}
            />
          </View>
          <Text className="text-xs text-muted text-right">
            {progress} of {total} ({percentage}%)
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
