#!/bin/bash
set -euo pipefail

project=$(cd "$(dirname "$0")/.." && pwd)
build_tools=${1:?Path to Android SDK Build-Tools}
platform_jar=${2:?Path to Android SDK platform android.jar}
output=${3:?Path to the signed APK}
: "${JAVA_HOME:?Path to a Java development kit}"

stage=$(mktemp -d "${TMPDIR:-/tmp}/fanqie-build.XXXXXX")
trap 'rm -rf "$stage"' EXIT
mkdir -p "$stage/classes"
python3 "$project/web/package.py" "$stage/assets" --lang "${POMODORO_DEFAULT_LANG:-en-US}" --android

"$build_tools/aapt2" compile --dir "$project/android/res" -o "$stage/resources.zip"
"$build_tools/aapt2" link -o "$stage/resources.apk" -I "$platform_jar" \
    --java "$stage" --manifest "$project/android/AndroidManifest.xml" -A "$stage/assets" "$stage/resources.zip"
"$JAVA_HOME/bin/javac" --release 8 -cp "$platform_jar" -d "$stage/classes" "$project/android/src/PomodoroActivity.java" "$stage/app/fanqie/pomodoro/R.java"
(
    cd "$stage/classes"
    "$build_tools/d8" --lib "$platform_jar" --min-api 26 --output "$stage" app/fanqie/pomodoro/*.class
    cd "$stage"
    zip -q resources.apk classes.dex
)
"$build_tools/zipalign" -f 4 "$stage/resources.apk" "$stage/aligned.apk"

signing="${POMODORO_SIGNING_DIR:-$project/android/.signing}"
if [[ ! -f "$signing/key.der" || ! -f "$signing/cert.pem" ]]; then
    (umask 077
     mkdir -p "$signing"
     openssl req -newkey rsa:3072 -x509 -nodes -days 7300 -subj '/CN=Fanqie Pomodoro/' \
        -keyout "$stage/key.pem" -out "$signing/cert.pem"
     openssl pkcs8 -topk8 -nocrypt -in "$stage/key.pem" -outform DER -out "$signing/key.der")
fi
"$build_tools/apksigner" sign --v4-signing-enabled false --key "$signing/key.der" --cert "$signing/cert.pem" --out "$output" "$stage/aligned.apk"
"$build_tools/apksigner" verify --verbose "$output"
"$build_tools/zipalign" -c 4 "$output"
"$build_tools/aapt2" dump badging "$output" | head -12
