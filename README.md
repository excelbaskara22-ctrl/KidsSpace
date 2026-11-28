# KidSpace — Protect. Guide. Educate.

KidSpace is a child digital wellbeing platform designed to empower parents to create safer digital environments, build healthier screen-time habits, and encourage meaningful learning experiences for children.

## Features

- **Parent Mode:** Screen-time monitoring, app management, schedules, reports, and parental guidance.
- **Kids Mode:** Child-friendly dashboard, healthy routines, achievements, and interactive learning.
- **Educational Games:** Eco Explorer, Math Adventure, Science Explorer, Memory Match, Slide Puzzle, and Creative World.
- **Smart Access Guardian:** A simulated parental approval workflow for restricted or unlisted applications and websites.
- **Healthy Digital Routines:** Bedtime and nap reminders to support balanced digital habits.

## Privacy & Prototype Limitations

KidSpace is an interactive prototype. Monitoring, app restrictions, access detection, and age-assurance functionality are simulated and are not connected to real device-level monitoring.

The prototype does not collect children's identity documents, facial images, or biometric data.

## Deployment

KidSpace can be deployed as a static website using GitHub Pages.

The compiled application is provided through `index.html`.

## Development

The source code is located in `src/app.jsx`.

To rebuild the application after modifying the source code:

```bash
npm install
node build.mjs
```

This regenerates `index.html`.

## Limitations

- Monitoring and app-blocking functionality are simulated.
- Reminders operate while the page is open.
- Demo progress is stored locally in the browser.
- Internet access is required for external scripts and fonts.

---

**KidSpace — Protect. Guide. Educate.**
