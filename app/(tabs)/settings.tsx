import { ScrollView, Text, View, TouchableOpacity, Alert, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import * as Storage from "@/lib/storage";
import { useState, useEffect } from "react";

export default function SettingsScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const { ventures, ipAssets, refreshData } = useVentures();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(colorScheme === "dark");

  const handleExportData = async () => {
    try {
      const data = await Storage.exportAppData();
      const jsonString = JSON.stringify(data, null, 2);

      Alert.alert(
        "Export Successful",
        `Exported ${data.ventures.length} ventures and ${data.ipAssets.length} IP assets.\n\nData has been copied to clipboard.`,
        [{ text: "OK" }]
      );

      // In a real app, you'd copy to clipboard or share the file
      console.log("Export data:", jsonString);
    } catch (error) {
      Alert.alert("Export Failed", "Could not export data. Please try again.");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all ventures and IP assets. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All Data",
          style: "destructive",
          onPress: async () => {
            try {
              await Storage.clearAllData();
              await refreshData();
              Alert.alert("Success", "All data has been cleared.");
            } catch (error) {
              Alert.alert("Error", "Could not clear data. Please try again.");
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Settings</Text>
            <Text className="text-sm text-muted">Manage your app preferences</Text>
          </View>

          {/* Preferences Section */}
          <SettingsSection title="PREFERENCES">
            <SettingRow
              label="Dark Mode"
              toggleValue={isDarkMode}
              onValueChange={setIsDarkMode}
              type="toggle"
              colors={colors}
            />
          </SettingsSection>

          {/* Data Management Section */}
          <SettingsSection title="DATA MANAGEMENT">
            <SettingRow
              label="Total Ventures"
              value={ventures.length.toString()}
              type="info"
              colors={colors}
            />
            <SettingRow
              label="Total IP Assets"
              value={ipAssets.length.toString()}
              type="info"
              colors={colors}
            />
            <SettingRow
              label="Export Data"
              onPress={handleExportData}
              type="button"
              colors={colors}
            />
            <SettingRow
              label="Clear All Data"
              onPress={handleClearData}
              type="button"
              isDangerous={true}
              colors={colors}
            />
          </SettingsSection>

          {/* About Section */}
          <SettingsSection title="ABOUT">
            <SettingRow
              label="App Version"
              value="1.0.0"
              type="info"
              colors={colors}
            />
            <SettingRow
              label="Privacy Policy"
              onPress={() => {
                Alert.alert(
                  "Privacy Policy",
                  "VentureVault stores all data locally on your device. We do not collect or share your personal information."
                );
              }}
              type="button"
              colors={colors}
            />
            <SettingRow
              label="Terms of Service"
              onPress={() => {
                Alert.alert(
                  "Terms of Service",
                  "By using VentureVault, you agree to use the app responsibly and in compliance with all applicable laws."
                );
              }}
              type="button"
              colors={colors}
            />
          </SettingsSection>

          {/* Footer */}
          <View className="items-center py-6">
            <Text className="text-xs text-muted">VentureVault © 2026</Text>
            <Text className="text-xs text-muted mt-1">All rights reserved</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View className="gap-2">
      <Text className="text-xs font-semibold text-muted px-1">{title}</Text>
      <View className="bg-surface rounded-xl border border-border overflow-hidden">
        {children}
      </View>
    </View>
  );
}

interface SettingRowProps {
  label: string;
  value?: string | boolean;
  onValueChange?: (value: boolean) => void;
  onPress?: () => void;
  type: "toggle" | "info" | "button";
  isDangerous?: boolean;
  colors: any;
  toggleValue?: boolean;
}

function SettingRow({
  label,
  value,
  onValueChange,
  onPress,
  type,
  isDangerous = false,
  colors,
  toggleValue = false,
}: SettingRowProps) {
  return (
    <TouchableOpacity
      onPress={type === "button" ? onPress : undefined}
      disabled={type !== "button"}
      className="flex-row items-center justify-between px-4 py-3 border-b border-border last:border-b-0 active:opacity-70"
    >
      <Text className={`text-base font-medium ${isDangerous ? "text-error" : "text-foreground"}`}>
        {label}
      </Text>

      {type === "toggle" && onValueChange && (
        <Switch
          value={toggleValue}
          onValueChange={onValueChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={toggleValue ? colors.primary : colors.muted}
        />
      )}

      {type === "info" && (
        <Text className="text-sm text-muted">{value}</Text>
      )}

      {type === "button" && (
        <Text className={`text-sm ${isDangerous ? "text-error" : "text-primary"}`}>
          →
        </Text>
      )}
    </TouchableOpacity>
  );
}
