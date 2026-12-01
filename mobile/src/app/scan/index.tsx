import { CameraView, useCameraPermissions } from "expo-camera";
import * as DocumentPicker from "expo-document-picker";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Camera, ChevronRight, ImagePlus, LoaderCircle, RefreshCw, X, Zap, ZapOff } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, Linking, Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { app } from "@/data/app";
import { plural } from "@/data/format";
import { uid } from "@/data/rules";
import { toSource } from "@/lib/scan-source";
import { addPage, usePages, type Look } from "@/lib/scan-store";
import { useProcessor } from "@/lib/use-processor";
import { Box, Icon, Press, T } from "@/ui/base";
import { goBack } from "@/ui/screen";
import { useToast } from "@/ui/toast";

const start: Look = { rotation: 0, enhance: true, crop: "auto" };
const corners = [
  { place: { left: 0, top: 0 }, c: "border-l-2 border-t-2", radius: "borderTopLeftRadius" },
  { place: { right: 0, top: 0 }, c: "border-r-2 border-t-2", radius: "borderTopRightRadius" },
  { place: { left: 0, bottom: 0 }, c: "border-l-2 border-b-2", radius: "borderBottomLeftRadius" },
  { place: { right: 0, bottom: 0 }, c: "border-r-2 border-b-2", radius: "borderBottomRightRadius" },
] as const;

const round = "flex h-10 w-10 items-center justify-center rounded-full bg-black/40";
const square = "flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10";

export default function Scan() {
  const { top, bottom } = useSafeAreaInsets();
  const toast = useToast();
  const pages = usePages();
  const { process, element } = useProcessor();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [torch, setTorch] = useState(false);
  const [session, setSession] = useState(0);
  const [focused, setFocused] = useState(true);

  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => {
      setFocused(false);
      setReady(false);
    };
  }, []));

  const undecided = permission?.status === "undetermined";
  useEffect(() => {
    if (undecided) requestPermission();
  }, [undecided]);

  const denied = failed || permission?.status === "denied";
  const live = !!permission?.granted && ready && !failed;
  const last = pages.at(-1);

  const keep = async (uri: string) => {
    const original = await toSource(uri);
    const sheet = await process(original, start);
    addPage({ id: uid("page"), original, ...start, ...sheet });
  };

  const run = async (work: () => Promise<void>, problem: string) => {
    setBusy(true);
    try {
      await work();
    } catch {
      toast(problem, true);
    }
    setBusy(false);
  };

  const capture = () => run(async () => {
    const photo = await camera.current?.takePictureAsync({ quality: 0.92 });
    if (!photo) throw new Error("not ready");
    await keep(photo.uri);
  }, "Camera is still warming up");

  const choose = () => run(async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: "image/*", copyToCacheDirectory: true, base64: false });
    const asset = result.assets?.[0];
    if (asset) await keep(asset.uri);
  }, "That photo could not be opened");

  const restart = async () => {
    setFailed(false);
    setReady(false);
    setSession((n) => n + 1);
    if (!permission?.granted) {
      const answer = await requestPermission();
      if (!answer.granted && !answer.canAskAgain && Platform.OS !== "web") await Linking.openSettings();
    }
  };

  const flash = () => {
    if (Platform.OS === "web") return toast("Flash isn't available on this camera", true);
    setTorch(!torch);
  };

  return (
    <Box c="flex-1 overflow-hidden bg-slate-950">
      <StatusBar style="light" />
      {element}
      {permission?.granted && focused && !failed && (
        <CameraView key={session} ref={camera} facing="back" enableTorch={torch} animateShutter
          style={[StyleSheet.absoluteFill, { opacity: 0.9 }]}
          onCameraReady={() => setReady(true)} onMountError={() => setFailed(true)} />
      )}
      <Box c="flex items-center justify-between px-5" style={{ paddingTop: top + 20 }}>
        <Press accessibilityLabel="Close scanner" c={round} onPress={() => goBack("/")}><Icon as={X} c="h-5 w-5 text-white" /></Press>
        <Box c="rounded-full bg-black/40 px-3 py-1.5">
          <T c="text-[11px] font-semibold text-white">{pages.length ? `${plural(pages.length, "page")} captured` : "Align the page inside the frame"}</T>
        </Box>
        <Press accessibilityLabel="Toggle flash" c={round} onPress={flash}>
          <Icon as={torch ? Zap : ZapOff} c="h-[18px] w-[18px] text-white" />
        </Press>
      </Box>

      <Box c="flex-1 items-center justify-center px-6 py-3">
        <Box c="relative aspect-[3/4] max-w-[340px]" style={{ width: "100%", maxHeight: "100%" }}>
          <Box c="absolute inset-0 rounded-2xl border border-white/25" />
          {corners.map((corner) => (
            <Box key={corner.radius} c={`absolute h-9 w-9 border-white ${corner.c}`} style={[corner.place, { [corner.radius]: 16 }]} />
          ))}
          {!denied && !live && (
            <Box c="absolute inset-0 items-center justify-center gap-2 rounded-2xl bg-black/50">
              <ActivityIndicator color="#ffffff" />
              <T c="text-xs text-white">Starting camera…</T>
            </Box>
          )}
          {denied && (
            <Box c="absolute inset-0 items-center justify-center gap-3 rounded-2xl bg-black/70 px-6">
              <Icon as={Camera} c="h-7 w-7 text-white/70" />
              <T c="text-[13px] font-semibold text-white">Camera access is off</T>
              <T c="text-center text-[11px] leading-relaxed text-white/60">
                Allow camera access in your {Platform.OS === "web" ? "browser" : "phone"} settings, or pick a photo from your gallery instead.
              </T>
              <Box c="mt-1 flex gap-2">
                <Press c="rounded-xl bg-white px-3 py-2" onPress={restart}><T c="text-[11.5px] font-semibold text-slate-900">Try again</T></Press>
                <Press c="rounded-xl border border-white/30 px-3 py-2" onPress={choose}><T c="text-[11.5px] font-semibold text-white">Choose photo</T></Press>
              </Box>
            </Box>
          )}
          {last && live && (
            <Image source={{ uri: last.dataUrl }} accessibilityLabel="Last scanned page" resizeMode="cover"
              style={{ position: "absolute", right: 12, bottom: 12, width: 48, height: 64, borderRadius: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.6)" }} />
          )}
        </Box>
      </Box>

      <Box c="px-5" style={{ paddingBottom: bottom + 18 }}>
        {pages.length > 0 && (
          <Press c="mb-4 flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3" onPress={() => router.push("/scan/review")}>
            <T c="text-[12.5px] font-semibold text-white">Review {plural(pages.length, "page")}</T>
            <Icon as={ChevronRight} c="h-4 w-4 text-white" />
          </Press>
        )}
        <Box c="flex items-center justify-between">
          <Press accessibilityLabel="Choose a photo" c={square} onPress={choose} disabled={busy}><Icon as={ImagePlus} c="h-5 w-5 text-white" /></Press>
          <Press accessibilityLabel="Capture page" onPress={capture} disabled={busy || !live}
            c="flex h-[74px] w-[74px] items-center justify-center rounded-full border-4 border-white/40 bg-white"
            style={busy || !live ? { opacity: 0.5 } : undefined}>
            {busy ? <Icon as={LoaderCircle} c="h-6 w-6 text-slate-900" /> : <Box c="h-14 w-14 rounded-full border-2 border-slate-200 bg-white" />}
          </Press>
          <Press accessibilityLabel="Restart camera" c={square} onPress={restart}><Icon as={RefreshCw} c="h-5 w-5 text-white" /></Press>
        </Box>
        <T c="mt-3 text-center text-[10.5px] text-white/50">Hold steady. {app.name} crops and cleans each page for you.</T>
      </Box>
    </Box>
  );
}
