# User Manual

RAModoro is a Pomodoro timer with a task list, stats, a points shop and optional sync between your devices. This manual walks through each part of the app. The screenshots are from a phone-sized screen. On a computer the same screens fill a wider window.

## Contents
1. [Getting started](#getting-started)
2. [The Pomodoro timer](#1-the-pomodoro-timer)
3. [Task management](#2-task-management)
4. [Stats dashboard](#3-stats-dashboard)
5. [Sync across devices](#4-sync-across-devices)
6. [Shop and customization](#5-shop-and-customization)
7. [Forgot your password?](#6-forgot-your-password)
8. [Troubleshooting](#troubleshooting)

## Getting Started
1. **Register**: On the log in screen, choose **Create an account**. Enter your email and a password of at least 8 characters. The display name is optional.
2. **Setup**: Once signed in, you land on the **Timer** screen. The tabs along the bottom take you to **Timer**, **Tasks**, **Stats**, **Shop** and **Settings**.
3. **Log in later**: Use the email and password you registered with. Your account and data are stored in your browser on this device.

<img src="screenshots/manual/01-log-in.png" alt="The log in screen" width="240"> <img src="screenshots/manual/02-create-account.png" alt="The create account screen" width="240">

## Core Features

### 1. The Pomodoro Timer
- **Focus**: Start a 25-minute focus session.
- **Short Break**: 5-minute rest after every session.
- **Long Break**: 15-minute rest after every 4 focus sessions. The dots under the clock show how far you are through the 4 sessions.
- **Start, pause and reset**: Press **Start** to begin. While the timer runs you can pause, resume or reset it. Press the **Space** bar to start or pause when you are on the Timer screen.
- **Change the lengths**: Press **Edit times** under the clock to set the focus, short break and long break lengths. A session that is already running keeps its current length. You can also change them in **Settings**.
- **Auto-start**: Turn it on in Settings to automatically begin the next phase.

<img src="screenshots/manual/05-timer.png" alt="The Timer screen" width="240"> <img src="screenshots/manual/08-edit-times.png" alt="The Timer lengths pop-up" width="240">

### 2. Task Management
- Navigate to the **Tasks** tab.
- Click **Add task** to create a new todo item. Give it a title. The description, priority and due date are optional.
- Set **Priority** (Low, Medium, High) to color-code your list. Choose a due date with **Today**, **Tomorrow** or **Pick date**.
- Press **Complete** on a task when it is done. Finished tasks move to the **Completed** tab, where you can reopen them. The **⋮** menu on a task lets you edit or delete it.
- Use **Sort by** to order the list by due date or priority.
- Link a task to your timer: on the Timer screen, press the task bar under the clock (it says "No task selected") and pick a task. The Timer screen then shows "Working on" with that task, and a **Complete** button for it.

<img src="screenshots/manual/09-tasks.png" alt="The Tasks screen" width="240"> <img src="screenshots/manual/10-add-task.png" alt="The New task form" width="240">

<img src="screenshots/manual/06-pick-task.png" alt="Picking a task to focus on" width="240"> <img src="screenshots/manual/07-timer-with-task.png" alt="The Timer screen with a task selected" width="240">

### 3. Stats Dashboard
- Open the **Stats** tab. It shows your points balance and how many focus sessions, how much focus time and how many tasks you finished today.
- View your **Streaks** (days in a row with at least one focus session).
- The **Last 7 days** chart shows your focus time for each day.
- Unlock **Achievements** as you reach milestones. Each one earns you points. You can hide the achievements card in Settings.

<img src="screenshots/manual/11-dashboard.png" alt="The Stats screen" width="240">

### 4. Sync Across Devices
Sync keeps your tasks, sessions and settings the same on devices that are on the same local network (LAN). Nothing goes through the internet.
1. On each device, start the small sync helper. Open **Settings > Devices and pairing**, download `pomodoro-sync.mjs`, and run `node pomodoro-sync.mjs` in a terminal (it needs Node.js 18 or newer).
2. Make sure both devices are on the same network and that you are logged in on both.
3. On one device, pick the other under **Nearby devices**. A 6-digit code appears on the other device.
4. Type that code on the first device and press **Confirm**. Then press **Accept** on the other device. Only accept a pairing you started yourself.
5. Leave **Sync automatically** on to send changes as you make them, or press **Sync** next to a paired device. Use **Unpair** to stop syncing with a device.

If a device doesn't show up, see **Troubleshooting** on the Devices screen.

<img src="screenshots/manual/13-settings.png" alt="The Settings screen" width="240"> <img src="screenshots/manual/14-devices.png" alt="The Devices screen" width="240">

### 5. Shop & Customization
- Earn **points** by completing focus sessions (10 each), finishing tasks (5 each) and unlocking achievements (25 each).
- Visit the **Shop** to buy new themes, sound packs and profile pictures. Items you own show **Equip**.
- Change your theme in the Shop or in **Settings** to customize the app's appearance.

<img src="screenshots/manual/12-shop.png" alt="The Shop screen" width="240">

### 6. Forgot your password?
You can reset a forgotten password with a link sent to your email. You need to open the link in the same browser where you made the account, because the account is stored in that browser.
1. On the log in screen, press **Forgot password?**.
2. Enter the email of your account and press **Send reset link**.
3. Check your email (and your spam folder). The message has a reset link. The link works once and for 30 minutes.
4. Open the link in the same browser. Enter a new password of at least 8 characters, enter it again to confirm, and press **Save new password**.
5. Log in with your new password.

The app shows the same "check your email" message whether or not the email has an account, so nobody can use it to find out who has one. If the link has expired or was already used, enter your email again to get a new one.

<img src="screenshots/manual/03-forgot-password.png" alt="The Reset your password screen" width="240"> <img src="screenshots/manual/04-set-new-password.png" alt="The Set a new password screen" width="240">

## Troubleshooting
- **Notification not showing**: Ensure you have granted notification permissions to the browser.
- **Sync failing**: Check that the `pomodoro-sync.mjs` service is running on each device and that they are on the same network. Guest Wi-Fi, a VPN or a firewall can keep devices apart. The Devices screen has troubleshooting steps and lets you add a device by its IP address.
- **Reset email didn't arrive**: Check your spam folder and that you typed the email you registered with. Then try again.
- **Reset link says it expired**: The link works once and for 30 minutes. Go back to **Forgot password?** and request a new one.
