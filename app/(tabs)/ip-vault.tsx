import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { IPAsset, IPAssetCategory } from "@/lib/types";
import { useState } from "react";

const CATEGORY_LABELS: Record<IPAssetCategory, string> = {
  patent: "Patents",
  trademark: "Trademarks",
  copyright: "Copyrights",
  trade_secret: "Trade Secrets",
  process: "Proprietary Processes",
  license: "Licenses",
};

const CATEGORY_ICONS: Record<IPAssetCategory, string> = {
  patent: "⚙️",
  trademark: "™️",
  copyright: "©️",
  trade_secret: "🤫",
  process: "🔧",
  license: "📜",
};

export default function IPVaultScreen() {
  const router = useRouter();
  const { ipAssets, ventures, loading } = useVentures();
  const colors = useColors();
  const [selectedCategory, setSelectedCategory] = useState<IPAssetCategory | null>(null);

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  // Group assets by category
  const assetsByCategory: Record<IPAssetCategory, IPAsset[]> = {
    patent: [],
    trademark: [],
    copyright: [],
    trade_secret: [],
    process: [],
    license: [],
  };

  ipAssets.forEach((asset) => {
    assetsByCategory[asset.category].push(asset);
  });

  const filteredAssets = selectedCategory
    ? assetsByCategory[selectedCategory]
    : ipAssets;

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-4">
          {/* Header */}
          <View className="gap-2 mb-2">
            <Text className="text-3xl font-bold text-foreground">IP Vault</Text>
            <Text className="text-sm text-muted">
              {ipAssets.length === 0
                ? "No IP assets yet. Secure your intellectual property."
                : `${ipAssets.length} asset${ipAssets.length !== 1 ? "s" : ""}`}
            </Text>
          </View>

          {/* Category Filter */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted">FILTER BY CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              <CategoryButton
                label="All"
                isActive={selectedCategory === null}
                onPress={() => setSelectedCategory(null)}
                colors={colors}
              />
              {(Object.keys(CATEGORY_LABELS) as IPAssetCategory[]).map((category) => (
                <CategoryButton
                  key={category}
                  label={CATEGORY_LABELS[category]}
                  icon={CATEGORY_ICONS[category]}
                  isActive={selectedCategory === category}
                  onPress={() => setSelectedCategory(category)}
                  colors={colors}
                />
              ))}
            </ScrollView>
          </View>

          {/* Assets List */}
          {filteredAssets.length === 0 ? (
            <View className="flex-1 items-center justify-center py-12">
              <Text className="text-4xl mb-4">🔒</Text>
              <Text className="text-lg font-semibold text-foreground mb-2">
                {selectedCategory ? "No Assets in This Category" : "No IP Assets Yet"}
              </Text>
              <Text className="text-sm text-muted text-center mb-6">
                {selectedCategory
                  ? "Create an asset to get started."
                  : "Secure your intellectual property by adding assets to the vault."}
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {filteredAssets.map((asset) => (
                <IPAssetCard
                  key={asset.id}
                  asset={asset}
                  venture={ventures.find((v) => v.id === asset.ventureId)}
                  onPress={() => router.push(`ip-vault/${asset.id}`)}
                  colors={colors}
                />
              ))}
            </View>
          )}

          {/* Create Button */}
          <TouchableOpacity
            onPress={() => router.push("ip-vault/new")}
            className="bg-primary rounded-xl py-4 items-center mt-4 active:opacity-80"
          >
            <Text className="text-base font-semibold text-background">
              + Add IP Asset
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface CategoryButtonProps {
  label: string;
  icon?: string;
  isActive: boolean;
  onPress: () => void;
  colors: any;
}

function CategoryButton({
  label,
  icon,
  isActive,
  onPress,
  colors,
}: CategoryButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`rounded-full px-4 py-2 flex-row items-center gap-2 active:opacity-80 ${
        isActive ? "bg-primary" : "bg-surface border border-border"
      }`}
    >
      {icon && <Text className="text-sm">{icon}</Text>}
      <Text className={`text-sm font-semibold ${isActive ? "text-background" : "text-foreground"}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface IPAssetCardProps {
  asset: IPAsset;
  venture?: any;
  onPress: () => void;
  colors: any;
}

function IPAssetCard({ asset, venture, onPress, colors }: IPAssetCardProps) {
  const statusColors: Record<string, string> = {
    draft: "#F59E0B",
    filed: "#0a7ea4",
    registered: "#22C55E",
    expired: "#EF4444",
  };

  const statusLabels: Record<string, string> = {
    draft: "Draft",
    filed: "Filed",
    registered: "Registered",
    expired: "Expired",
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface rounded-xl p-4 border border-border active:opacity-80"
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-lg">{CATEGORY_ICONS[asset.category]}</Text>
            <Text className="text-base font-semibold text-foreground flex-1">{asset.name}</Text>
          </View>
          {asset.description && (
            <Text className="text-sm text-muted line-clamp-2">{asset.description}</Text>
          )}
        </View>
      </View>

      {/* Status Badge */}
      <View className="flex-row gap-2 items-center mt-3 pt-3 border-t border-border">
        <View
          className="rounded-full px-3 py-1"
          style={{ backgroundColor: `${statusColors[asset.status]}20` }}
        >
          <Text
            className="text-xs font-semibold"
            style={{ color: statusColors[asset.status] }}
          >
            {statusLabels[asset.status]}
          </Text>
        </View>

        {asset.jurisdiction.length > 0 && (
          <Text className="text-xs text-muted">
            📍 {asset.jurisdiction.join(", ")}
          </Text>
        )}

        {venture && (
          <Text className="text-xs text-muted ml-auto">
            {venture.name}
          </Text>
        )}
      </View>

      {/* Dates */}
      {(asset.filingDate || asset.registrationDate || asset.expirationDate) && (
        <View className="mt-2 gap-1">
          {asset.filingDate && (
            <Text className="text-xs text-muted">
              📅 Filed: {new Date(asset.filingDate).toLocaleDateString()}
            </Text>
          )}
          {asset.registrationDate && (
            <Text className="text-xs text-muted">
              ✓ Registered: {new Date(asset.registrationDate).toLocaleDateString()}
            </Text>
          )}
          {asset.expirationDate && (
            <Text className="text-xs text-muted">
              ⏰ Expires: {new Date(asset.expirationDate).toLocaleDateString()}
            </Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
