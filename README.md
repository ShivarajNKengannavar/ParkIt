<p align="center">
  <img src="docs/parkit-logo.svg" alt="ParkIt" width="420" />
</p>

<p align="center"><strong>Park. Find. Go.</strong></p>

ParkIt remembers where you parked and points you back to your car, even with no internet.

## What it does

- **Park in one tap.** Your car drives into its bay on screen and the spot is saved on the phone.
- **Find it again.** A big arrow turns towards your car, with the distance and a walking route on a map.
- **Works in basements.** Where there is no GPS, save the level, bay, a note and a photo.
- **Paid parking.** Set the time and get a reminder 10 minutes before it ends.
- **My cars.** Pick the shape and colour of each one, and it shows up everywhere in the app.
- **Past spots.** The last 20 are kept, with street names and photos.
- **Share.** Send the spot to whoever is picking up the car.

## The opening

A car drives in, paints a P behind it and parks inside: that is the logo. The full film plays the first time and a short one after that. Add `?intro=full`, `?intro=short` or `?intro=off` to the address to choose. It is drawn in code (`src/presentation/launch`), so it works offline and has no video file.

## Built with

React 18, TypeScript, Capacitor 8 (Android), Leaflet with OpenStreetMap, plain CSS.

```text
src/
  core/            state, types and helpers
  data/            saving, GPS, routes and street names
  presentation/
    brand/         the logo
    launch/        the opening film
    screens/       Park, Find, Past, Cars and the welcome screen
    parts/         the pieces the screens are made of
    styles/        colours, type and layout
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

- **Your spots stay on your phone.** There is no account and no ParkIt server.
- **What goes online:** with internet on, the position is sent to OpenStreetMap services to load the map, look up the street name and work out a walking route.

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
