import { ScrollView, Text, View, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";

export default function HomeScreen() {
  const router = useRouter();
  const { ventures, ipAssets } = useVentures();
  const colors = useColors();

  // Calculate statistics
  const validatedCount = ventures.filter((v) => v.validation).length;
  const evaluatedCount = ventures.filter((v) => v.evaluation).length;
  const valuatedCount = ventures.filter((v) => v.valuation).length;
  const totalValuation = ventures.reduce((sum, v) => sum + (v.valuation?.weightedAverage || 0), 0);

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header with Logo and Tagline */}
          <View className="items-center gap-3 py-4">
            <View className="w-20 h-20 rounded-2xl bg-primary/10 items-center justify-center">
              <Text className="text-4xl">🏛️</Text>
            </View>
            <View className="items-center gap-1">
              <Text className="text-3xl font-bold text-foreground">VentureVault</Text>
              <Text className="text-sm font-semibold text-primary">
                Validate. Evaluate. Valuate. Secure.
              </Text>
            </View>
          </View>

          {/* Quick Stats */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted px-1">OVERVIEW</Text>
            <View className="flex-row gap-2">
              <StatCard
                icon="📊"
                label="Ventures"
                value={ventures.length.toString()}
                colors={colors}
              />
              <StatCard
                icon="🔒"
                label="IP Assets"
                value={ipAssets.length.toString()}
                colors={colors}
              />
              <StatCard
                icon="💰"
                label="Total Value"
                value={`$${(totalValuation / 1000000).toFixed(0)}M`}
                colors={colors}
              />
            </View>
          </View>

          {/* Progress Metrics */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted px-1">PROGRESS</Text>
            <View className="bg-surface rounded-xl p-4 border border-border gap-3">
              <ProgressRow
                icon="✓"
                label="Validated"
                current={validatedCount}
                total={ventures.length}
                color="#22C55E"
                colors={colors}
              />
              <ProgressRow
                icon="⭐"
                label="Evaluated"
                current={evaluatedCount}
                total={ventures.length}
                color="#0a7ea4"
                colors={colors}
              />
              <ProgressRow
                icon="💰"
                label="Valuated"
                current={valuatedCount}
                total={ventures.length}
                color="#F59E0B"
                colors={colors}
              />
            </View>
          </View>

          {/* Recent Ventures */}
          {ventures.length > 0 && (
            <View className="gap-2">
              <View className="flex-row items-center justify-between px-1">
                <Text className="text-xs font-semibold text-muted">RECENT VENTURES</Text>
                <TouchableOpacity
                  onPress={() => router.push("../ventures")}
                  className="active:opacity-60"
                >
                  <Text className="text-xs text-primary font-semibold">View All →</Text>
                </TouchableOpacity>
              </View>
              <View className="gap-2">
                {ventures.slice(0, 3).map((venture) => (
                  <TouchableOpacity
                    key={venture.id}
                    onPress={() => router.push(`../ventures/${venture.id}`)}
                    className="bg-surface rounded-lg p-3 border border-border active:opacity-80 flex-row items-center justify-between"
                  >
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        {venture.name}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {venture.validation && venture.evaluation && venture.valuation
                          ? "✓ Complete"
                          : "○ In Progress"}
                      </Text>
                    </View>
                    <Text className="text-lg">→</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Module Cards */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted px-1">MODULES</Text>
            <View className="gap-2">
              <ModuleCard
                icon="✓"
                title="Venture Validation"
                description="Validate your business concept"
                onPress={() => router.push("../ventures")}
                colors={colors}
              />
              <ModuleCard
                icon="⭐"
                title="Venture Evaluation"
                description="Evaluate your venture quality"
                onPress={() => router.push("../ventures")}
                colors={colors}
              />
              <ModuleCard
                icon="💰"
                title="Monetary Valuation"
                description="Calculate venture valuation"
                onPress={() => router.push("../ventures")}
                colors={colors}
              />
              <ModuleCard
                icon="🔒"
                title="IP Vault"
                description="Secure your intellectual property"
                onPress={() => router.push("../ip-vault")}
                colors={colors}
              />
            </View>
          </View>

          {/* Create New Venture Button */}
          {ventures.length === 0 && (
            <TouchableOpacity
              onPress={() => router.push("ventures")}
              className="bg-primary rounded-xl py-4 items-center active:opacity-80"
            >
              <Text className="text-base font-semibold text-background">
                + Create Your First Venture
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  colors: any;
}

function StatCard({ icon, label, value, colors }: StatCardProps) {
  return (
    <View className="flex-1 bg-surface rounded-lg p-3 border border-border items-center gap-2">
      <Text className="text-2xl">{icon}</Text>
      <Text className="text-xs text-muted">{label}</Text>
      <Text className="text-lg font-bold text-foreground">{value}</Text>
    </View>
  );
}

interface ProgressRowProps {
  icon: string;
  label: string;
  current: number;
  total: number;
  color: string;
  colors: any;
}

function ProgressRow({
  icon,
  label,
  current,
  total,
  color,
  colors,
}: ProgressRowProps) {
  const percentage = total === 0 ? 0 : (current / total) * 100;

  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="text-lg">{icon}</Text>
          <Text className="text-sm font-medium text-foreground">{label}</Text>
        </View>
        <Text className="text-xs font-semibold text-muted">
          {current}/{total}
        </Text>
      </View>
      <View className="h-2 bg-border rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </View>
    </View>
  );
}

interface ModuleCardProps {
  icon: string;
  title: string;
  description: string;
  onPress: () => void;
  colors: any;
}

function ModuleCard({
  icon,
  title,
  description,
  onPress,
  colors,
}: ModuleCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface rounded-lg p-3 border border-border active:opacity-80 flex-row items-center justify-between"
    >
      <View className="flex-row items-center gap-3 flex-1">
        <View className="w-12 h-12 rounded-lg bg-primary/10 items-center justify-center">
          <Text className="text-2xl">{icon}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-foreground">{title}</Text>
          <Text className="text-xs text-muted mt-1">{description}</Text>
        </View>
      </View>
      <Text className="text-lg">→</Text>
    </TouchableOpacity>
  );
}
