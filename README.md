# 🌱 Hatchable

**Plan tomorrow, stay calm today, and watch your pet hatch as you study.**

### 👉 [Open Hatchable](https://mama1904.github.io/Hatchable/)

Free, no sign-up, and works offline after your first visit.

## Why students use it

- **Less overwhelm:** pick just 3 top priorities for the day.
- **Nothing gets lost:** unfinished tasks are one tap away from today.
- **Better focus:** a timer with a floating window on supported desktop browsers.
- **Room to breathe:** guided breathing, calm sounds and small games between study sessions.
- **A reason to return:** every finished task helps your pet grow.
- **Private:** your data stays on your device.

## What makes it different

Many planners only list your work. Hatchable puts planning, focus, rest and motivation in one place.

- 🥚 **Pets that hatch:** earn XP, grow your pet and fill a collection shelf.
- 🤍 **Kind by design:** miss a day and your pet simply waits for you.
- ⚖️ **Healthy pace:** XP is capped each day, so there is no reason to overwork.
- 🌙 **A space you enjoy:** hand-picked day and night scenery, and confetti when you finish something.

## Features

| Area | What you get |
|---|---|
| Planning | Top 3 priorities, time blocks, calendar, goals, quick notes |
| Staying on track | Reminders, streaks, daily mission, badges, exam countdown |
| Focus | 5, 15, 25 and 45 minute timer |
| Calm Corner | Breathing, four sounds, memory and number games, light drawing, journal |
| Personal touch | Day and night mode, text size, fonts, export and import |

Reminders notify you only while the app is open.

## Install as an app

| Device | Steps |
|---|---|
| Android | Open the link in Chrome, tap **⋮**, then **Install app** |
| iPhone or iPad | Open in Safari, tap **Share**, then **Add to Home Screen** |
| Computer | Open in Chrome, Edge or Brave and click the install icon in the address bar |

## Download and run on your computer

> Just want to use it? [Open the app](https://mama1904.github.io/Hatchable/) and install it. You don't need to download anything.

To run your own copy, first install [Node.js](https://nodejs.org) 20.9 or newer. The first run needs internet.

### Option 1: Download the ZIP (easiest)

1. **[⬇️ Download Hatchable](https://github.com/MaMa1904/Hatchable/archive/refs/heads/main.zip)** and extract it.
2. Open the extracted `Hatchable-main` folder.
3. **Windows:** double-click `start.bat`. **macOS or Linux:** open a terminal in the folder and run `sh start.sh`.
4. When it says it is ready, open <http://localhost:3000>.

### Option 2: One command

**Windows (PowerShell)**

```powershell
iwr https://github.com/MaMa1904/Hatchable/archive/refs/heads/main.zip -OutFile Hatchable.zip; Expand-Archive Hatchable.zip . -Force; cd Hatchable-main; .\start.bat
```

**macOS or Linux**

```bash
curl -L https://github.com/MaMa1904/Hatchable/archive/refs/heads/main.tar.gz | tar xz && cd Hatchable-main && sh start.sh
```

### Option 3: Git (any system)

```bash
git clone https://github.com/MaMa1904/Hatchable.git
cd Hatchable
npm install
npm run build
npm start
```

Keep the terminal open while you use the app. Press `Ctrl+C` to stop it.

## Built with

Next.js, TypeScript and Tailwind CSS.

## Coming next

A cloud version with sign-in and sync across devices.
