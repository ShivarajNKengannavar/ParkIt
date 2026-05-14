# ParkIt 🅿️

<p align="center">
  <img src="public/ParkIt-Logo.png" alt="ParkIt Logo" width="200"/>
</p>

<p align="center">
  <strong>The Ultimate Offline-First Parking Micro-Utility</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Capacitor-119EFF?style=for-the-badge&logo=capacitor&logoColor=white" alt="Capacitor" />
  <img src="https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
</p>

---

## 🌟 Overview

**ParkIt** is a high-fidelity, offline-first parking assistant designed to eliminate the stress of forgetting where you parked. Built with a premium **Dark Glassmorphism UI**, it combines advanced navigation, geofencing, AR-driven bearings, and session history into a single, lightning-fast micro-utility.

Whether you're in a multi-story parking garage or a crowded city street, ParkIt ensures you always find your way back to your vehicle—even without an active internet connection.

---

## ✨ Key Features

### 🛠️ Core Utility
- **One-Tap Parking**: Toggle between "Searching" and "Parked" states with persistent session tracking.
- **Precision GPS**: High-accuracy location capture with built-in permission management.
- **Visual Memory**: Capture pillar photos, floor numbers, and zone notes directly within the app.
- **Offline Intelligence**: Full functionality with zero connectivity—all data is stored locally.

### 🚀 Advanced Capabilities
- **🕒 Parking Timer**: Live elapsed counter with configurable alerts (30/60/90/120min) and native notifications.
- **🧭 AR Compass**: Real-time rotating bearing arrow pointing exactly toward your parked car using device orientation.
- **🗺️ Interactive Maps**: Dark-themed OpenStreetMap/Leaflet integration for visual navigation.
- **🔔 Geofence Alerts**: Background distance tracking that notifies you when you're within 50m of your car.
- **🚗 Vehicle Profiles**: Manage multiple vehicles with custom icons, plates, and colors.
- **📜 Session History**: Auto-archived logs of your last 20 parking sessions with coordinates and photos.
- **📲 Smart Sharing**: Instantly share your location via WhatsApp, OSM links, or native share sheets.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript |
| **Styling** | Vanilla CSS (Premium Glassmorphism) |
| **Native Bridge** | Capacitor 8 |
| **Mapping** | Leaflet.js & OpenStreetMap |
| **Icons** | Lucide React |
| **Storage** | LocalStorage / IndexedDB (Offline-First) |

---

## 📂 Project Architecture

```text
src/
├── core/                # Domain logic, types, and hooks
│   ├── models/          # Type definitions
│   └── hooks/           # Business logic & state management
├── data/                # Data persistence layer
│   └── storage/         # LocalStorage services
└── presentation/        # UI components and styling
    ├── components/      # Modular UI elements
    ├── context/         # React Context providers
    └── styles/          # Global design system
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: ≥ 18
- **npm**: ≥ 9

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ShivarajNKengannavar/ParkIt.git
   cd parkit
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Launch the development server:**
   ```bash
   npm start
   ```
   *The app will be available at `http://localhost:3000`.*

---

## 📱 Native Android Setup

ParkIt is optimized for mobile via Capacitor.

1. **Generate the production build:**
   ```bash
   npm run build
   ```

2. **Sync with Android project:**
   ```bash
   npx cap sync android
   ```

3. **Open in Android Studio:**
   ```bash
   npx cap open android
   ```

*For detailed permission configuration and release steps, refer to [ANDROID_SETUP.md](./ANDROID_SETUP.md).*

---

## 🛡️ Privacy & Security

- **Zero Data Harvesting**: Your location data never leaves your device.
- **No API Keys Required**: Uses OpenStreetMap, avoiding reliance on paid or tracking-heavy services like Google Maps.

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  Developed with ❤️ by <a href="https://github.com/ShivarajNKengannavar">Shivaraj N Kengannavar</a>
</p>
