# Building the Android app

You need [Android Studio](https://developer.android.com/studio) and Node.js 22 or newer.

## Run it on a phone

```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

Then press **Run** in Android Studio with your phone plugged in and USB debugging on.
After every change to the web code, run `npm run build && npx cap sync android` again.

To build a test app without opening Android Studio:

```bash
cd android
./gradlew assembleDebug     # Windows: gradlew assembleDebug
```

It ends up in `android/app/build/outputs/apk/debug/app-debug.apk`.

## Permissions

| Permission | Why |
|---|---|
| Location (precise and approximate) | To save where you parked and point you back. Only while the app is open. |
| Internet | Map tiles, the street name and walking steps. Everything else works without it. |
| Notifications | The reminder before paid parking ends, and the alert when you are near the car. |

The notification permissions are added by the `@capacitor/local-notifications` plugin when you build.

## Release

1. Raise `versionCode` and `versionName` in `android/app/build.gradle`.
2. In Android Studio, choose **Build > Generate Signed App Bundle or APK**.

Keep the signing key and its passwords out of the repository. `*.jks` and `*.keystore` files are ignored by git.
