# Interactive 3D Building Viewer

> A high-performance interactive 3D building visualization application built with **React 19**, **Three.js**, and **React Three Fiber (R3F)**, structured using **Clean Architecture** principles.

![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![Three.js](https://img.shields.io/badge/Three.js-r187-black?style=flat-square&logo=three.js)
![R3F](https://img.shields.io/badge/R3F-v9-orange?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-Fast-purple?style=flat-square&logo=vite)
[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen?style=flat-square&logo=vercel)](https://building-viewer-chi.vercel.app/)

---

## 📸 Preview

_Interactive 3D building viewer demo:_

🌐 **[Try Live Demo on Vercel](https://building-viewer-chi.vercel.app/)**

<img src="public/readme_assets/Record.gif" width="100%"></p>

---

## 🚀 Features

- **Interactive 3D Scene**: Powered by React Three Fiber and Three.js with soft shadows, custom lighting, and `OrbitControls` (with damping).
- **Raycasting & Selection**: Direct mouse raycasting on 3D meshes with hover highlighting and click selection of building floors.
- **Smooth Camera Rig**: Cinematic camera transitions (`lerp` interpolation and damping) that fly smoothly to focus on the selected floor.
- **Exploded View (Hybrid Spatial Binning)**: Instantly separates building floors vertically using bounding box analysis (`THREE.Box3`) to inspect interior structures, partitions, and roofs.
- **Clean Architecture**: Strict separation of concerns (`domain`, `application`, `infrastructure`, `presentation`) making core logic independent of UI frameworks.
- **State Management**: Global state powered by **Zustand**, connecting the 3D scene actions seamlessly with React UI panels.
- **Repository Pattern**: Mock data repository supplying apartment details, prices, and statuses to the info panel.

---

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript (Strict mode), Vite
- **3D Graphics**: Three.js, React Three Fiber (R3F), `@react-three/drei`
- **State & Logic**: Zustand
- **Testing**: Vitest

---

## 📁 Project Architecture

Following **Clean Architecture** principles, dependencies flow inwards:

```text
src/
  domain/          # Pure TypeScript: types (Building, Floor, Apartment), math rules
  application/     # State stores (Zustand) and scene commands
  infrastructure/  # External services (GLTF loader, ApartmentRepository mock)
  presentation/
    scene/         # R3F components: BuildingModel, CameraRig, Lights
    ui/            # React UI components: InfoPanel, header, controls
  shared/          # Utilities and constants
```

---

## 📦 Getting Started

### Prerequisites

Ensure you have **pnpm** installed (or npm/yarn).

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/building-viewer.git
   cd building-viewer
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Run the development server:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Running Tests

Unit tests are written using **Vitest**:

```bash
pnpm test
```
