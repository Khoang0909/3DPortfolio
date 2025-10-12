# 3D Portfolio Website 🚀

A modern, interactive 3D portfolio website showcasing my projects and skills with stunning animations and 3D models.

## ✨ Features

- **Interactive 3D Models**: Three.js powered 3D models including computer, Hollow Knight, and animated world
- **Horizontal Portfolio Scroll**: Unique horizontal scrolling portfolio section with smooth transitions
- **Custom Gradients**: Project-specific color gradients for each portfolio item
- **Smooth Animations**: Powered by Framer Motion for fluid page transitions and element animations
- **Type Animation**: Dynamic typing effects in the hero section
- **Contact Form**: EmailJS integration for functional contact form
- **Scroll Progress Indicator**: Visual progress wheel with orange glow effect
- **Responsive Design**: Fully responsive layout that works on all devices
- **Modern UI**: Clean and professional design with custom orange theme

## 🛠️ Built With

- **React 18.3.1** - UI library
- **Vite 7.1.9** - Build tool and dev server
- **Framer Motion (motion/react)** - Animation library
- **Three.js & React Three Fiber** - 3D graphics and models
- **@react-three/drei** - Useful helpers for react-three-fiber
- **React Type Animation** - Typing animation effects
- **EmailJS** - Contact form integration
- **React LazyLoad** - Performance optimization

## 🎨 Color Theme

**Primary Orange Gradient:**
- Orange: `#ff6b35` → Red: `#ff4757`

**Project Gradients:**
- **Mandelbrot Visualizer**: Red/Orange theme
- **Google Drive Clone**: Google Blue/Green (`#4285f4` → `#34a853`)
- **AI Notes App**: Purple/Pink (`#a855f7` → `#ec4899`)

**Base Colors:**
- Dark: `#112452`
- Secondary: `#607e96`
- Lightest: `#dee4e9`

## 🎯 Projects Showcased

1. **Mandelbrot Set Fractal Visualizer** - Python fractal explorer with Pygame
2. **Google Drive Clone** - React app with Firebase and OAuth 2.0
3. **Generative-AI Notes App** - UGAHacks X project with facial recognition and speech-to-text

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/Khoang0909/3DPortfolio.git

# Navigate to project directory
cd 3DPortfolio

# Install dependencies
npm install

# Create .env file for EmailJS
# Add your EmailJS credentials:
VITE_SERVICE_ID=your_service_id
VITE_TEMPLATE_ID=your_template_id
VITE_PUBLIC_KEY=your_public_key

# Start development server
npm run dev
```

## 🖥️ Development

The development server will start on `http://localhost:5173` (or the next available port).

### Environment Variables

Create a `.env` file in the root directory with your EmailJS credentials:

```env
VITE_SERVICE_ID=your_emailjs_service_id
VITE_TEMPLATE_ID=your_emailjs_template_id
VITE_PUBLIC_KEY=your_emailjs_public_key
```

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
3DPortfolio/
├── src/
│   ├── components/
│   │   ├── hero/          # Hero section with animations
│   │   ├── services/      # Services section
│   │   ├── portfolio/     # Portfolio showcase
│   │   └── contact/       # Contact section
│   ├── constants/         # Color palette and constants
│   ├── App.jsx           # Main app component
│   └── index.css         # Global styles
├── public/               # Static assets
└── package.json
```

## 👤 Author

**Kenneth Hoang**
- GitHub: [@Khoang0909](https://github.com/Khoang0909)

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

Built with ❤️ using React and Vite