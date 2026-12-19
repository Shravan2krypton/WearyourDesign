import { Image } from "expo-image";
import { Stack } from "expo-router";
import { useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ExpandCard } from "@/components/ui/ExpandCard";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { brandDirection, hairline, radius, space, useThemeColors } from "@/lib/theme";

const piece = {
  name: "The Loom Overshirt",
  price: "₹3,290",
  material: "Washed cotton and linen",
  story: "A relaxed overshirt with visible topstitching and a softly structured collar.",
  imageDescription: "Model wearing a sand-colored, hand-finished cotton-linen overshirt.",
};

export default function DiscoverScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [saved, setSaved] = useState(false);

  const toggleSaved = () => {
    const nextSaved = !saved;
    setSaved(nextSaved);
    toast.show({
      message: nextSaved ? "Overshirt saved" : "Overshirt removed",
      action: {
        label: "Undo",
        onPress: () => setSaved(!nextSaved),
      },
    });
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: "Discover",
          headerShown: true,
          headerLargeTitleEnabled: true,
          headerShadowVisible: false,
          headerTintColor: colors.foreground,
          headerTitleStyle: { color: colors.foreground, fontFamily: brandDirection.interfaceTypeface },
          headerLargeTitleStyle: {
            color: colors.foreground,
            fontFamily: brandDirection.editorialTypeface,
            fontWeight: "400",
          },
          headerStyle: Platform.OS === "web" ? { backgroundColor: colors.background } : undefined,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: space.margin,
          paddingTop: space.item,
          paddingBottom: insets.bottom + space.pause,
        }}
      >
        <View className="gap-item">
          <ExpandCard
            accessibilityLabel={`Open details for ${piece.name}`}
            style={{
              aspectRatio: 2 / 3,
              borderRadius: radius.hero,
              borderColor: colors.border,
              borderWidth: hairline,
            }}
            face={
              <Image
                source={require("../assets/wyd-discovery-hero.png")}
                contentFit="cover"
                transition={200}
                accessibilityLabel={piece.imageDescription}
                style={StyleSheet.absoluteFill}
              />
            }
          >
            <View className="min-h-full gap-group bg-card px-margin pb-pause pt-pause">
              <View className="gap-item">
                <Text className="font-serif text-[15px] tracking-[1.2px] text-muted-foreground">WearYourDesign</Text>
                <Text variant="editorial">{piece.name}</Text>
                <Text className="text-[17px] font-semibold text-foreground">{piece.price}</Text>
                <Text className="text-[17px] leading-[22px] text-muted-foreground">{piece.story}</Text>
                <Text className="text-[15px] leading-[22px] text-muted-foreground">{piece.material}</Text>
              </View>
              <Button onPress={toggleSaved}>{saved ? "Remove from saved pieces" : "Save this piece"}</Button>
            </View>
          </ExpandCard>

          <View className="flex-row items-end justify-between gap-item">
            <View className="flex-1 gap-stack">
              <Text variant="caption" className="uppercase tracking-[1px]">Example piece</Text>
              <Text variant="editorial" className="text-[22px] leading-[28px]">{piece.name}</Text>
            </View>
            <Text className="min-w-[76px] text-right text-[17px] font-semibold text-foreground">{piece.price}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
