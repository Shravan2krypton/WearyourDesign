import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

export const brandDirection = {
  idea: "Textile-led discovery makes room for personal authorship.",
  motion: "unhurried reveal",
  editorialTypeface: "serif",
  interfaceTypeface: "sans-serif",
} as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f6f1e9",
    foreground: "#22201e",
    card: "#ffffff",
    cardForeground: "#22201e",
    primary: "#b58b62",
    primaryForeground: "#22201e",
    secondary: "#e9dfd0",
    secondaryForeground: "#22201e",
    muted: "#e9dfd0",
    mutedForeground: "#736d66",
    destructive: "#9f302b",
    destructiveForeground: "#ffffff",
    border: "#e8e2d9",
    input: "#e8e2d9",
  },
  dark: {
    background: "#22201e",
    foreground: "#f6f1e9",
    card: "#282725",
    cardForeground: "#f6f1e9",
    primary: "#c09a73",
    primaryForeground: "#22201e",
    secondary: "#403b35",
    secondaryForeground: "#f6f1e9",
    muted: "#403b35",
    mutedForeground: "#c5b9ac",
    destructive: "#f18475",
    destructiveForeground: "#22201e",
    border: "#47423c",
    input: "#403b35",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
