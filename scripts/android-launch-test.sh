#!/usr/bin/env bash
# Installs an APK on the connected Android device, opens it and checks that the first screen appears.
# Usage: bash scripts/android-launch-test.sh path/to/app.apk
set -euo pipefail

apk="$1"
aapt2=$(find "$ANDROID_HOME/build-tools" -name aapt2 | sort -V | tail -1)
app=$("$aapt2" dump packagename "$apk")
report=launch-report
mkdir -p "$report"

adb install -r "$apk"
adb logcat -c
adb shell monkey -p "$app" -c android.intent.category.LAUNCHER 1
sleep 45

adb logcat -d > "$report/logcat.txt"
adb logcat -d -b crash > "$report/crash.txt"
adb exec-out screencap -p > "$report/screen.png"
adb shell uiautomator dump /sdcard/screen.xml && adb pull /sdcard/screen.xml "$report/screen.xml" || true

if grep -q "$app" "$report/crash.txt"; then
  echo "The app crashed:"
  head -80 "$report/crash.txt"
  exit 1
fi
if ! adb shell pidof "$app"; then
  echo "The app is no longer running:"
  grep -E "AndroidRuntime|ReactNative|DEBUG" "$report/logcat.txt" | tail -80
  exit 1
fi
# A new install starts on the intro, which has a Skip button.
if ! grep -q 'text="Skip"' "$report/screen.xml"; then
  echo "The app is running but the first screen did not appear:"
  grep -E "ReactNative|AndroidRuntime" "$report/logcat.txt" | tail -80
  exit 1
fi
echo "The app opened on its first screen."
