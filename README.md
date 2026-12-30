# Popcorn

[![Download](https://img.shields.io/badge/Download-2EA44F)](https://github.com/SafaSalam/snail-and-strawberry/releases/latest)
![Electron](https://img.shields.io/badge/Electron-47848F?logo=electron&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

A focus app that is a popcorn machine. One kernel is one minute. Scoop as many as you want to work, pour them in, and one pops every minute until the popcorn is ready.

| The machine | Your week |
| --- | --- |
| ![The machine](docs/screenshots/machine.jpg) | ![Your week](docs/screenshots/week.jpg) |

<sub>The week shown is sample data.</sub>

- Hold the jar to fill the scoop. Use − and + to change the number.
- Tap the scoop, or drag it over the machine, to pour. The machine holds 120 kernels, and you can add more while it runs.
- Added too many? Hold the − on the machine and they hop back into the jar.
- When the last kernel pops, the machine plays a tune. Any click or key stops it.
- Click the machine to pause, and again to carry on. Kernels left inside are still there when you open the app again.
- The heap in the machine is today's work. Click the striped bag to see your week.
- Move the mouse and click the speaker, or press M, to turn the sounds off or on.

With the keyboard: up and down arrows change the scoop, Enter pours, Backspace takes a kernel out of the machine, space pauses and W shows your week.

## Download

[Download for Windows](https://github.com/SafaSalam/snail-and-strawberry/releases/latest/download/Popcorn-Setup.exe)

The app is not signed yet, so Windows may warn about an unknown publisher. Choose **More info**, then **Run anyway**.

## Run it from the code

```bash
npm install
npm start
```

`npm test` runs the tests. `npm run dist` builds the Windows installer into `dist/`. Pushing a tag such as `v0.4.0` that matches the version in `package.json` publishes a release.

This app was called Snail and Strawberry before version 0.4.0. Its app id and data folder keep the old name, so updating keeps the hours already saved.
