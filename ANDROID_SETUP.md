# Android Studio / Capacitor Setup

## 1. Install Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android
npm install @capacitor/geolocation @capacitor/camera @capacitor/preferences
npm install @capacitor/local-notifications @capacitor/share @capacitor/haptics
npx cap init ParkIt com.parkit.app --web-dir build
npx cap add android
```

## 2. Build & Sync

```bash
npm run build
npx cap sync android
npx cap open android     # Opens Android Studio
```

Run this every time you change web code:
```bash
npm run build && npx cap sync android
```

## 3. AndroidManifest.xml Permissions

Add inside `<manifest>` in `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32"/>
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

<uses-feature android:name="android.hardware.camera" android:required="false" />
<uses-feature android:name="android.hardware.location.gps" android:required="false" />
```

## 4. Swapping Web APIs for Native Capacitor Plugins

### Geolocation
Replace `GeoService.ts` body:
```typescript
import { Geolocation } from '@capacitor/geolocation';

export const GeoService = {
  async requestPosition(): Promise<GeoResult> {
    try {
      const perm = await Geolocation.requestPermissions();
      if (perm.location !== 'granted') {
        return { ok: false, error: 'Location permission denied.' };
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
      return {
        ok: true,
        coords: {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy ?? undefined,
          timestamp: pos.timestamp,
        },
      };
    } catch (e: any) {
      return { ok: false, error: e?.message ?? 'Location failed.' };
    }
  },
};
```

### Camera
Replace `PhotoCapture.tsx` capture logic:
```typescript
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

const takePhoto = async () => {
  const photo = await Camera.getPhoto({
    quality: 80,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Camera,
    saveToGallery: false,
  });
  dispatch({ type: 'SET_PHOTO', payload: photo.dataUrl ?? null });
};
```

### Storage
Replace `LocalStorageService.ts` with `@capacitor/preferences`:
```typescript
import { Preferences } from '@capacitor/preferences';

export const StorageService = {
  async saveSession(s: ParkSession) {
    await Preferences.set({ key: 'parkit_session', value: JSON.stringify(s) });
  },
  async loadSession(): Promise<ParkSession | null> {
    const { value } = await Preferences.get({ key: 'parkit_session' });
    return value ? JSON.parse(value) : null;
  },
};
```
Note: Make the context/hook async when using Preferences.

### Haptics (add a satisfying buzz on Park)
```typescript
import { Haptics, ImpactStyle } from '@capacitor/haptics';
await Haptics.impact({ style: ImpactStyle.Medium });
```

### Share
```typescript
import { Share } from '@capacitor/share';
await Share.share({ title: 'My Parking', text: '...', url: osmUrl });
```

## 5. Status Bar (Premium look)

```typescript
import { StatusBar, Style } from '@capacitor/status-bar';
StatusBar.setStyle({ style: Style.Dark });
StatusBar.setBackgroundColor({ color: '#05050e' });
```

## 6. Build for Release

In Android Studio:
- Build → Generate Signed Bundle/APK
- Choose APK → create/use keystore
- Release build type
- Output: `android/app/release/app-release.apk`

## 7. Google Maps API Key — NOT needed

The app uses OpenStreetMap + Leaflet which is:
- Completely free
- No API key
- No billing account
- No quota limits

Google Maps would require billing setup and a key in `AndroidManifest.xml`. You have the key but there's zero reason to use it here — OSM renders beautifully with the dark CSS filter applied.

If you ever want Google Maps specifically:
```xml
<!-- In AndroidManifest.xml -->
<meta-data android:name="com.google.android.geo.API_KEY"
  android:value="YOUR_KEY_HERE"/>
```
And replace react-leaflet with `@react-google-maps/api`. Not recommended unless you need
Street View, Places Autocomplete, or traffic layers.

## 8. Navigation / Routing

The app uses OSRM (Open Source Routing Machine) for walking directions:
- **Free** — no API key, no billing
- **Same OSM data** as the map tiles
- Endpoint: `https://router.project-osrm.org`
- Supports: foot, car, bike routing

**For production** (high traffic), self-host OSRM or use alternatives:
- Valhalla (free, self-hostable): https://github.com/valhalla/valhalla
- GraphHopper free tier: 500 req/day with key
- OpenRouteService free tier: 2000 req/day with key (free signup)

None of these require Google Maps.

## 9. Google Maps API Key — Final Answer

**You do NOT need it for ParkIt.**

| Feature | What ParkIt uses | Google Maps alternative |
|---|---|---|
| Map tiles | OpenStreetMap (free) | Maps JS API (paid after 28k loads/mo) |
| Walking route | OSRM (free) | Directions API ($5 per 1000 req) |
| Live position | navigator.geolocation | Same API |
| Geofence | watchPosition (free) | Geofencing API (paid) |

Your key would only be worth using if you add:
- Street View
- Places Autocomplete (search "find parking near me")
- Real-time traffic overlays

For a parking locator app, none of those are needed.
