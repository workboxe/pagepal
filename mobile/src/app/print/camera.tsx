import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Linking, View } from "react-native";
import { radius } from "@shared/theme";
import { Button, Screen, Txt, useToast } from "@/components/ui";
import { addPhoto, importPhotos } from "@/lib/capture";
import { useScan } from "@/lib/scan-store";

export default function Camera() {
  const { id, replace } = useLocalSearchParams<{ id: string; replace?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const toast = useToast();
  const pages = useScan(id);
  const camera = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [broken, setBroken] = useState(false);
  const [light, setLight] = useState(false);
  const done = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/print/scan", params: { id } }));

  const capture = async () => {
    setBusy(true);
    try {
      const photo = await camera.current?.takePictureAsync({ quality: 0.9 });
      if (photo) {
        await addPhoto(id, photo.uri, replace);
        if (replace) return done();
      }
    } catch {
      toast("The photo was not taken. Try again.");
    }
    setBusy(false);
  };

  const choose = async () => {
    try {
      if (await importPhotos(id, replace)) done();
    } catch {
      toast("That picture could not be added");
    }
  };

  if (!permission) return <Screen back title="Camera">{null}</Screen>;
  if (!permission.granted || broken) {
    return (
      <Screen back title="Camera" center>
        <Txt muted center>{broken ? "The camera could not start on this device." : "Allow the camera to scan your pages."}</Txt>
        {!broken && (permission.canAskAgain
          ? <Button label="Allow camera" variant="accent" onPress={requestPermission} />
          : <Button label="Open phone settings" variant="accent" onPress={() => Linking.openSettings()} />)}
        <Button label="Choose photos instead" variant="outline" onPress={choose} />
      </Screen>
    );
  }

  const count = pages.length;
  return (
    <Screen back title={replace ? "Scan page again" : "Scan pages"} scroll={false} footer={
      <>
        <Txt size={13} muted center>{replace ? "Take a new photo of this page" : count ? `${count} ${count === 1 ? "page" : "pages"} captured` : "Fit the whole page in view"}</Txt>
        <Button label={busy ? "Saving the page" : "Take photo"} variant="accent" disabled={!ready || busy} onPress={capture} />
        <Button label={light ? "Turn light off" : "Turn light on"} variant="ghost" small onPress={() => setLight(!light)} />
        {!replace && count > 0 && <Button label="Done" variant="outline" disabled={busy} onPress={done} />}
      </>
    }>
      <View style={{ flex: 1, marginHorizontal: 20, borderRadius: radius.card, overflow: "hidden", backgroundColor: "#000000" }}>
        <CameraView ref={camera} style={{ flex: 1 }} facing="back" enableTorch={light} animateShutter
          onCameraReady={() => setReady(true)} onMountError={() => setBroken(true)} />
      </View>
    </Screen>
  );
}
