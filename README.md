# Saltarín - ZX Spectrum Tribute

A modern web recreation of a classic ZX Spectrum-style platformer game. Jump your way to the top in this retro-styled infinite jumper!

## 🕹️ How to Play

### Objective
Jump on platforms to go as high as possible. Avoid falling off the bottom of the screen!

### Controls

**Desktop:**
- **Arrow Keys (← / →)**: Move Left / Right
- **Spacebar**: Jump

**Mobile:**
- **On-screen D-Pad**: Move Left / Right
- **JUMP Button**: Jump

### Game Rules
- You have **3 Lives**.
- Falling off the screen loses a life.
- Platforms get smaller and faster as you score higher.
- Watch out for moving platforms!

## 🚀 Deployment Instructions

This project is optimized for deployment on **Vercel**.

### Option 1: Vercel CLI (Recommended)

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Run the deploy command from the project root:
   ```bash
   vercel
   ```

3. Follow the prompts to deploy. The default settings (Vite) will work automatically.

### Option 2: Git Integration

1. Push this code to a GitHub, GitLab, or Bitbucket repository.
2. Log in to your [Vercel Dashboard](https://vercel.com).
3. Click **"Add New..."** -> **"Project"**.
4. Import your repository.
5. Vercel will automatically detect the Vite framework. Click **Deploy**.

## 🛠️ Local Development

To run the game locally:

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser at `http://localhost:5173`.
