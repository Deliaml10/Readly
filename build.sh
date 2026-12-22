#!/usr/bin/env bash
# Genera dist/readly.apk. Requisitos en Ubuntu:
#   apt install aapt apksigner zipalign libandroid-23-java dalvik-exchange openjdk-21-jdk
# Firma: READLY_KEYSTORE (archivo .jks) y READLY_KEYPASS (contraseña). La clave no se sube al repositorio.
set -euo pipefail
cd "$(dirname "$0")"
: "${READLY_KEYSTORE:?Falta la ruta de la clave de firma}" "${READLY_KEYPASS:?Falta la contraseña de la clave}"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
rm -rf build; mkdir -p build/classes build/apk dist
javac -nowarn --release 8 -cp "$JAR" -d build/classes $(find android/src -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=build/apk/classes.dex build/classes
aapt package -f -M android/AndroidManifest.xml -S android/res -A web -I "$JAR" -F build/base.apk
(cd build/apk && aapt add ../base.apk classes.dex >/dev/null)
zipalign -f -p 4 build/base.apk build/aligned.apk
apksigner sign --ks "$READLY_KEYSTORE" --ks-pass env:READLY_KEYPASS --out dist/readly.apk build/aligned.apk
rm -f dist/readly.apk.idsig
apksigner verify --verbose dist/readly.apk
