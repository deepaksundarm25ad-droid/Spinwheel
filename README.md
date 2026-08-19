# 🎡 Spinwheel - Spin. Select. Discover.

A complete, professional, highly polished 61-number interactive spin wheel web application built with clean HTML5 Canvas, Vanilla CSS3, and JavaScript.

![Spinwheel Preview](https://img.shields.io/badge/Status-Complete-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- **61 Unique Numbers (1 to 61)**: Every number appears exactly once on equal, vibrant slices.
- **Strict Non-Repeating Random Logic**: Draws numbers randomly from a remaining pool (`1..61`). Once selected, a number will **never repeat** during the cycle.
- **Physical Rotation Physics**: Realistic acceleration, 6–9 full rotations, and smooth ease-out quintic deceleration.
- **100% Target Accuracy**: The top pointer and highlighted winning slice always mathematically match the selected random number.
- **Web Audio Ticking & Chimes**: Ticking sounds on section crossings and a victory chime when stopping.
- **Spin History & Real-Time Counters**: Displays remaining count, selected count, and a chronological history chain (`37 → 12 → 59...`).
- **Responsive & Modern Design**: Fits desktop, tablet, and mobile screens seamlessly with dark typography and soft UI shadows.

---

## 🛠️ Project Structure

```
├── index.html        # Main application markup & structure
├── style.css         # Modern design tokens, card styles & responsive layout
├── app.js            # Canvas rendering, spin physics & state management
├── vercel.json       # Vercel deployment configuration
└── README.md         # Documentation
```

---

## 🚀 How to Host & Deploy

### Option 1: Deploy to Vercel (Recommended)

#### Via Vercel Dashboard:
1. Push this repository to **GitHub**.
2. Go to [Vercel](https://vercel.com/new).
3. Select **Import Repository** and select your `spinwheel` repo.
4. Keep framework preset as **Other / Static Store**.
5. Click **Deploy**!

#### Via Vercel CLI:
```bash
npm i -g vercel
vercel
```

---

### Option 2: Deploy to GitHub Pages

1. Create a new repository on GitHub named `spinwheel`.
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Spinwheel App"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/spinwheel.git
   git push -u origin main
   ```
3. On GitHub, navigate to **Settings** > **Pages**.
4. Under **Source**, choose `Deploy from a branch`.
5. Select branch `main` and folder `/ (root)`, then click **Save**.
6. Your live site will be published at `https://YOUR-USERNAME.github.io/spinwheel/`.

---

## 📄 License

MIT License &copy; 2026 Spinwheel Application.
