import { Redirect } from "expo-router";
import { useStore } from "@/store";

export default function Start() {
  const { state, onboarded } = useStore();
  if (state.session?.role === "student") return <Redirect href="/home" />;
  return <Redirect href={onboarded ? "/login" : "/onboarding"} />;
}
