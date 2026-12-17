# Digital Twin Giga-Factory — PT. Ronal Kentung

Simulasi **3D Industrial Digital Twin** berbasis web menggunakan **Three.js** dan **Vite** untuk memantau serta mengendalikan kompleks pabrik pintar secara interaktif.

## Fitur Utama

- **Lingkungan 3D Mega-Plant (`110m × 80m × 16m`)**: Dibangun dengan `Three.js`, `OrbitControls`, `RoomEnvironment` IBL, *shadow mapping*, dan *ACES Filmic tone mapping*.
- **22 Mesin Terhubung (`MCH-001` – `MCH-022`) dalam 5 Zona**:
  - **Zone A · North CNC** (`MCH-001` – `MCH-005`) → menyuplai Line Alpha
  - **Zone B · North Press** (`MCH-006` – `MCH-009`) → menyuplai Line Alpha via robot arm
  - **Zone C · South CNC** (`MCH-010` – `MCH-013`) → menyuplai Line Beta via robot arm
  - **Zone D · South Press** (`MCH-014` – `MCH-018`) → menyuplai Line Beta
  - **Zone E · QC & Finishing** (`MCH-019` – `MCH-022`) → sel inspeksi laser inline di Line Alpha & Beta
- **Otomasi Logistik & Kru**:
  - Jalur konveyor terhubung beserta *feeder spurs*, lengan robot, dan *overhead bridge cranes*
  - Armada logistik otonom: AGV shuttles, forklift, dan **Aerial Couriers**
  - Animasi kru pabrik & *humanoid cobots*, serta area lansekap *eco-park* di sekitar kompleks
- **Dashboard Monitoring & Kontrol Real-Time**:
  - KPI pabrik: jumlah mesin aktif/nonaktif, OEE, konsumsi daya (`kW`), HVAC fan (`%`), suhu rata-rata pabrik, dan penghitung produksi (`Machined → QC Pass → Docked`)
  - Kontrol simulasi: kecepatan konveyor (`0.5 – 8.0 m/s`), *Pause/Run* konveyor, toggle armada logistik, kru/bot, dan *Flow Links*, serta tombol **Run All Fleet** & **E-Stop All Plant**
  - **Live Thermal Map**: overlay visual suhu mesin di scene 3D
  - **Inspeksi & Simulasi Mesin**: klik mesin pada viewport 3D atau daftar telemetri untuk melihat detail (suhu, daya, utilisasi, *upstream/downstream link*, koordinat) dan mengubah status (`RUNNING`, `STOPPED`, `MAINTENANCE`)
  - **Camera Presets & Cinematic Tour**: perpindahan kamera cepat ke berbagai area pabrik (*Mega Campus*, *Hall 1–3*, *Aerial Skyway*, *4-Bay Dock*, *Cargo Port*, *Wind & Solar*, *SCADA Deck*, *Eco-Plaza*) serta tur sinematik otomatis
  - **Plant Pulse**: feed aktivitas otonom pabrik secara *live*

## Teknologi

- [Vite](https://vite.dev/) (`^8.4.0`)
- [Three.js](https://threejs.org/) (`^0.187.0`)
- Vanilla JavaScript (ES Modules), HTML5, CSS3

## Prasyarat

- **Node.js** `^20.19.0` atau `>=22.12.0`
- **npm**

## Cara Menjalankan

1. **Clone repository**
   ```bash
   git clone https://github.com/if24davaramadani-RTX/Projek_digital_twin.git
   cd Projek_digital_twin
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Jalankan mode development**
   ```bash
   npm run dev
   ```
   Buka URL lokal yang ditampilkan Vite di terminal (umumnya `http://localhost:5173`).

4. **Build untuk produksi**
   ```bash
   npm run build
   ```

5. **Preview hasil build**
   ```bash
   npm run preview
   ```

## Kontrol Navigasi 3D

- **Klik kiri + geser**: Orbit / putar kamera
- **Klik kanan + geser**: Pan / geser posisi kamera
- **Scroll mouse**: Zoom in / out
- **Klik mesin**: Buka panel informasi & simulasi status mesin
- **Tombol `Esc` atau `×`**: Tutup panel informasi mesin

## Struktur Proyek

```text
├── index.html          # Struktur UI dashboard, panel telemetri, dan viewport
├── package.json        # Konfigurasi project, dependencies, dan scripts Vite
├── public/
│   ├── favicon.svg
│   └── models/         # 57 aset model 3D (.glb) mesin, robot, kendaraan, dan lingkungan
└── src/
    ├── main.js         # Scene Three.js, loader GLB, simulasi pabrik, dan binding UI
    └── style.css       # Styling dashboard dan HUD
```

## Kredit Aset 3D

Model `.glb` pada `public/models/` berasal dari:
**NVIDIA SimReady · openflow3d · Quaternius · Kenney · DuanHangyu · ArRoouf** (lisensi CC0 / CC-BY / Apache-2.0).
