import type { ExpoConfig } from "expo/config";
import { brand } from "../shared/data.ts";
import { palette } from "../shared/theme.ts";

const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  scheme: brand.slug,
  version: brand.version,
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "./assets/brand/icon.png",
  ios: { bundleIdentifier: brand.bundleId, supportsTablet: false },
  android: {
    package: brand.bundleId,
    adaptiveIcon: { foregroundImage: "./assets/brand/adaptive.png", backgroundColor: palette.light.primary },
  },
  web: { bundler: "metro", output: "single", favicon: "./assets/brand/icon.png" },
  plugins: [
    "expo-router",
    "expo-font",
    "expo-asset",
    ["expo-camera", { cameraPermission: `${brand.name} uses the camera to scan your pages.`, microphonePermission: false, recordAudioAndroid: false }],
    [
      "expo-splash-screen",
      {
        image: "./assets/brand/splash.png",
        imageWidth: 120,
        backgroundColor: palette.light.background,
        dark: { backgroundColor: palette.dark.background },
      },
    ],
  ],
  experiments: { typedRoutes: false, reactCompiler: true },
};

export default config;
