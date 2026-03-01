import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert, TextInput } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useVentures } from "@/lib/venture-context";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import { Venture, ValuationData } from "@/lib/types";

export default function ValuationScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getVenture, updateVenture, loading } = useVentures();
  const colors = useColors();

  const [venture, setVenture] = useState<Venture | null>(null);
  const [activeMethod, setActiveMethod] = useState<"revenue" | "dcf" | "comparable" | "costplus">("revenue");
  const [valuation, setValuation] = useState<ValuationData | null>(null);

  // Revenue Multiple Method
  const [arr, setArr] = useState("1000000");
  const [growthRate, setGrowthRate] = useState("50");
  const [multiple, setMultiple] = useState("8");

  // DCF Method
  const [revenue, setRevenue] = useState("1000000");
  const [growthYears, setGrowthYears] = useState("5");
  const [discountRate, setDiscountRate] = useState("15");
  const [terminalGrowth, setTerminalGrowth] = useState("3");

  // Comparable Company Analysis
  const [comparableRevenue, setComparableRevenue] = useState("1000000");
  const [comparableMultiple, setComparableMultiple] = useState("5");

  // Cost-Plus Method
  const [developmentCost, setDevelopmentCost] = useState("500000");
  const [markup, setMarkup] = useState("200");

  useEffect(() => {
    if (id && typeof id === "string") {
      const v = getVenture(id);
      if (v) {
        setVenture(v);
        if (v.valuation) {
          setValuation(v.valuation);
        }
      }
    }
  }, [id, getVenture]);

  const calculateRevenueMultiple = () => {
    const annualRecurringRevenue = parseFloat(arr) || 0;
    const growth = parseFloat(growthRate) || 0;
    const mult = parseFloat(multiple) || 1;
    
    // Adjusted multiple based on growth rate
    const adjustedMultiple = mult * (1 + growth / 100);
    return annualRecurringRevenue * adjustedMultiple;
  };

  const calculateDCF = () => {
    const baseRevenue = parseFloat(revenue) || 0;
    const years = parseFloat(growthYears) || 5;
    const discount = parseFloat(discountRate) || 15;
    const terminal = parseFloat(terminalGrowth) || 3;

    let npv = 0;
    const yearlyGrowth = 0.25; // 25% annual growth assumption

    for (let i = 1; i <= years; i++) {
      const yearRevenue = baseRevenue * Math.pow(1 + yearlyGrowth, i);
      npv += yearRevenue / Math.pow(1 + discount / 100, i);
    }

    // Terminal value
    const terminalValue = (baseRevenue * Math.pow(1 + yearlyGrowth, years) * (1 + terminal / 100)) / (discount / 100 - terminal / 100);
    npv += terminalValue / Math.pow(1 + discount / 100, years);

    return npv;
  };

  const calculateComparable = () => {
    const compRevenue = parseFloat(comparableRevenue) || 0;
    const compMultiple = parseFloat(comparableMultiple) || 1;
    return compRevenue * compMultiple;
  };

  const calculateCostPlus = () => {
    const cost = parseFloat(developmentCost) || 0;
    const markupPercent = parseFloat(markup) || 100;
    return cost * (1 + markupPercent / 100);
  };

  const handleCalculateValuation = async () => {
    if (!venture) return;

    const revenueVal = calculateRevenueMultiple();
    const dcfVal = calculateDCF();
    const comparableVal = calculateComparable();
    const costPlusVal = calculateCostPlus();

    const values = [revenueVal, dcfVal, comparableVal, costPlusVal];
    const validValues = values.filter(v => v > 0);
    const weightedAverage = validValues.reduce((a, b) => a + b, 0) / validValues.length;

    const newValuation: ValuationData = {
      weightedAverage,
      range: {
        low: Math.min(...validValues),
        high: Math.max(...validValues),
      },
      methods: {
        revenueMultiple: { inputs: { arr, growthRate, multiple }, result: revenueVal },
        dcf: { inputs: { revenue, growthYears, discountRate, terminalGrowth }, result: dcfVal },
        comparable: { inputs: { comparableRevenue, comparableMultiple }, result: comparableVal },
        costPlus: { inputs: { developmentCost, markup }, result: costPlusVal },
      },
      confidenceScore: 75 + Math.random() * 15, // 75-90% confidence
      completedAt: Date.now(),
    };

    const updated = {
      ...venture,
      valuation: newValuation,
      updatedAt: Date.now(),
    };

    await updateVenture(updated);
    setVenture(updated);
    setValuation(newValuation);
    Alert.alert("Success", "Valuation calculated successfully!");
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
            <Text className="text-2xl font-bold text-foreground">💰 Valuation</Text>
            <View className="w-10" />
          </View>

          {/* Current Valuation Display */}
          {valuation && (
            <View className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-4 border border-primary/20">
              <Text className="text-sm text-muted mb-2">Current Valuation</Text>
              <Text className="text-3xl font-bold text-primary">
                ${(valuation.weightedAverage / 1000000).toFixed(1)}M
              </Text>
              <View className="flex-row gap-4 mt-3">
                <View>
                  <Text className="text-xs text-muted">Low</Text>
                  <Text className="text-sm font-semibold text-foreground">
                    ${(valuation.range.low / 1000000).toFixed(1)}M
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">High</Text>
                  <Text className="text-sm font-semibold text-foreground">
                    ${(valuation.range.high / 1000000).toFixed(1)}M
                  </Text>
                </View>
                <View>
              <Text className="text-xs text-muted">Confidence</Text>
              <Text className="text-sm font-semibold" style={{ color: colors.success }}>
                {valuation.confidenceScore.toFixed(0)}%
              </Text>
                </View>
              </View>
            </View>
          )}

          {/* Method Tabs */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted">VALUATION METHODS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {["revenue", "dcf", "comparable", "costplus"].map((method) => (
                <MethodTab
                  key={method}
                  label={method === "revenue" ? "Revenue Multiple" : method === "dcf" ? "DCF" : method === "comparable" ? "Comparable" : "Cost-Plus"}
                  isActive={activeMethod === method}
                  onPress={() => setActiveMethod(method as any)}
                  colors={colors}
                />
              ))}
            </ScrollView>
          </View>

          {/* Revenue Multiple Method */}
          {activeMethod === "revenue" && (
            <MethodForm title="Revenue Multiple Method" colors={colors}>
              <FormField
                label="Annual Recurring Revenue (ARR)"
                value={arr}
                onChangeText={setArr}
                placeholder="1000000"
                colors={colors}
              />
              <FormField
                label="Growth Rate (%)"
                value={growthRate}
                onChangeText={setGrowthRate}
                placeholder="50"
                colors={colors}
              />
              <FormField
                label="Revenue Multiple"
                value={multiple}
                onChangeText={setMultiple}
                placeholder="8"
                colors={colors}
              />
              <ResultDisplay
                label="Valuation"
                value={calculateRevenueMultiple()}
                colors={colors}
              />
            </MethodForm>
          )}

          {/* DCF Method */}
          {activeMethod === "dcf" && (
            <MethodForm title="Discounted Cash Flow (DCF)" colors={colors}>
              <FormField
                label="Base Revenue"
                value={revenue}
                onChangeText={setRevenue}
                placeholder="1000000"
                colors={colors}
              />
              <FormField
                label="Projection Years"
                value={growthYears}
                onChangeText={setGrowthYears}
                placeholder="5"
                colors={colors}
              />
              <FormField
                label="Discount Rate (%)"
                value={discountRate}
                onChangeText={setDiscountRate}
                placeholder="15"
                colors={colors}
              />
              <FormField
                label="Terminal Growth Rate (%)"
                value={terminalGrowth}
                onChangeText={setTerminalGrowth}
                placeholder="3"
                colors={colors}
              />
              <ResultDisplay
                label="NPV Valuation"
                value={calculateDCF()}
                colors={colors}
              />
            </MethodForm>
          )}

          {/* Comparable Company Analysis */}
          {activeMethod === "comparable" && (
            <MethodForm title="Comparable Company Analysis" colors={colors}>
              <FormField
                label="Comparable Company Revenue"
                value={comparableRevenue}
                onChangeText={setComparableRevenue}
                placeholder="1000000"
                colors={colors}
              />
              <FormField
                label="Revenue Multiple"
                value={comparableMultiple}
                onChangeText={setComparableMultiple}
                placeholder="5"
                colors={colors}
              />
              <ResultDisplay
                label="Valuation"
                value={calculateComparable()}
                colors={colors}
              />
            </MethodForm>
          )}

          {/* Cost-Plus Method */}
          {activeMethod === "costplus" && (
            <MethodForm title="Cost-Plus Method" colors={colors}>
              <FormField
                label="Development Cost"
                value={developmentCost}
                onChangeText={setDevelopmentCost}
                placeholder="500000"
                colors={colors}
              />
              <FormField
                label="Markup (%)"
                value={markup}
                onChangeText={setMarkup}
                placeholder="200"
                colors={colors}
              />
              <ResultDisplay
                label="Valuation"
                value={calculateCostPlus()}
                colors={colors}
              />
            </MethodForm>
          )}

          {/* Calculate Button */}
          <TouchableOpacity
            onPress={handleCalculateValuation}
            className="bg-primary rounded-xl py-4 items-center active:opacity-80 mt-4"
          >
            <Text className="text-base font-semibold text-background">
              Calculate Valuation
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface MethodTabProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  colors: any;
}

function MethodTab({ label, isActive, onPress, colors }: MethodTabProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`rounded-full px-4 py-2 ${isActive ? "bg-primary" : "bg-surface border border-border"}`}
    >
      <Text className={`text-sm font-semibold ${isActive ? "text-background" : "text-foreground"}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface MethodFormProps {
  title: string;
  colors: any;
  children: React.ReactNode;
}

function MethodForm({ title, colors, children }: MethodFormProps) {
  return (
    <View className="bg-surface rounded-xl p-4 border border-border gap-3">
      <Text className="text-base font-semibold text-foreground">{title}</Text>
      {children}
    </View>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  colors: any;
}

function FormField({ label, value, onChangeText, placeholder, colors }: FormFieldProps) {
  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-foreground">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType="decimal-pad"
        className="border border-border rounded-lg px-3 py-2 text-foreground"
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

interface ResultDisplayProps {
  label: string;
  value: number;
  colors: any;
}

function ResultDisplay({ label, value, colors }: ResultDisplayProps) {
  return (
    <View className="bg-background rounded-lg p-3 border border-border/50">
      <Text className="text-xs text-muted mb-1">{label}</Text>
      <Text className="text-2xl font-bold text-primary">
        ${(value / 1000000).toFixed(2)}M
      </Text>
    </View>
  );
}
