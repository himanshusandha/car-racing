# 🏎️ Car Racing Game

A retro-style endless car racing game built with React and HTML5 Canvas. Dodge traffic, avoid hazards, collect fuel and repairs to keep driving!

## 🎮 Gameplay

- **Objective**: Drive as far as you can while avoiding obstacles
- **Score points** by dodging enemy cars (+10 per car)
- **Manage resources**: Keep an eye on your fuel ⛽ and car condition 🔧
- **Survive** three different road themes: Day, Sunset, and Night mode with headlights!

### Controls

| Platform | Controls                |
| -------- | ----------------------- |
| Desktop  | Arrow keys or WASD      |
| Mobile   | On-screen D-pad buttons |

### Road Objects

| Object         | Effect                 |
| -------------- | ---------------------- |
| 🚗 Enemy Cars  | Game over on collision |
| ⛽ Fuel Cans   | +35 fuel               |
| 🔧 Repair Kits | +40 car condition      |
| 🚧 Hazards     | Game over on collision |
| 🕳️ Potholes    | -20 car condition      |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd car-racing

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Build for Production

```bash
pnpm build
pnpm preview
```

## 🛠️ Tech Stack

- **React 19** - UI framework
- **Vite (Rolldown)** - Build tool with blazing fast HMR
- **HTML5 Canvas** - Game rendering
- **SVG Graphics** - Scalable game assets

## 📁 Project Structure

```
car-racing/
├── src/
│   ├── CarRacing.jsx   # Main game component
│   ├── main.jsx        # App entry point
│   └── index.css       # Global styles
├── public/             # Static assets
├── index.html          # HTML template
└── vite.config.js      # Vite configuration
```

## ✨ Features

- 🎨 Three dynamic road themes that cycle every 100 points
- 🔦 Headlight effect during night driving
- 📱 Responsive design with mobile touch controls
- 💾 High score saved to local storage
- 🎬 Visual effects for theme transitions and damage
- 🏃 Progressive difficulty - speed increases over time

## 📄 License

MIT
