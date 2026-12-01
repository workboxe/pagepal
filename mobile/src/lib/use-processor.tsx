import { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import ScanProcessor, { type Job } from "@/components/scan-processor";
import { uid } from "@/data/rules";
import type { Look, Sheet } from "./scan-store";

type Waiting = { resolve: (sheet: Sheet) => void; reject: (reason: Error) => void };

// Runs pictures through the page cleaner. The returned element has to be on screen for it to work.
export function useProcessor() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const waiting = useRef(new Map<string, Waiting>());

  const process = useCallback((source: string, look: Look) =>
    new Promise<Sheet>((resolve, reject) => {
      const id = uid("job");
      waiting.current.set(id, { resolve, reject });
      setJobs((list) => [...list, { id, source, rotation: look.rotation, enhance: look.enhance, crop: look.crop }]);
    }), []);

  const done = useCallback(async (id: string, sheet: Sheet | null) => {
    const caller = waiting.current.get(id);
    waiting.current.delete(id);
    setJobs((list) => list.filter((job) => job.id !== id));
    if (sheet) caller?.resolve(sheet);
    else caller?.reject(new Error("This picture could not be read."));
  }, []);

  const element = (
    <View style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} pointerEvents="none">
      <ScanProcessor job={jobs[0] ?? null} onDone={done} dom={{ style: { width: 1, height: 1 } }} />
    </View>
  );
  return { process, element };
}
