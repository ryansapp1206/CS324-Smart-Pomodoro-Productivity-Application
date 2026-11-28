# Password reset by email: implementation plan

## Goal

Meet requirement 1.5, "reset a forgotten password through a link sent to their registered email address," without changing the local backend or adding a server. The app emails a one-time reset link through EmailJS, a service that sends email straight from the browser.

Today `resetPassword` only checks that the email has an account in this browser, then lets anyone set a new password. That shortcut gets replaced.

## How it works

1. On **Forgot password**, the user types their email. The app checks that the email has an account in this browser.
2. The app makes a random one-time code and saves it in the browser, with the email and an expiry 30 minutes out.
3. EmailJS sends the user an email with a link: the site's address plus `?reset=<code>`.
4. The user opens the link. The app checks that the code matches, hasn't expired and hasn't been used.
5. If it's valid, the app shows the existing **Set a new password** screen. Saving the password deletes the code.
6. If it's invalid or expired, the app says so and sends the user back to **Forgot password**.

The screen after step 1 should say "If that email has an account here, we sent a reset link," so it doesn't reveal which emails have accounts.

## Setup (done)

EmailJS is set up and connected to 219pomodoro@gmail.com. Its IDs are in `CONFIG.emailjs` in `src/config.js` on `main`, and the extension builds are allowed to reach EmailJS. Nothing goes in a `.env` file: the site has no server or build step, and the EmailJS public key is meant to be public.

The "Password Reset" template sends to `{{to_email}}`. Send these in `template_params`:

| Variable | What to send |
| --- | --- |
| `to_email` | the account's email |
| `name` | the account's display name |
| `reset_link` | the site's address with `?reset=<code>` |
| `minutes` | how long the link works (30) |

## Code changes

Each row is a small commit or PR of its own. There's no bundler, so call EmailJS's REST endpoint with `fetch` instead of loading its SDK.

| File | Change |
| --- | --- |
| `src/services/email.js` (new) | `sendResetEmail(toEmail, name, link)`: one `fetch` POST to `https://api.emailjs.com/api/v1.0/email/send` with `service_id`, `template_id`, `user_id` (the public key) and `template_params`, all from `CONFIG.emailjs`. A failure throws `DataError('network', …)` so the app shows Retry |
| `src/core/storage.js` | Add a `passwordReset` key to `STORAGE_KEYS` |
| `src/data/local-backend.js` | `resetPassword(email)`: make a 32-byte random code with `crypto.getRandomValues`, save `{ email, codeHash, expiresAt }` (store a SHA-256 hash of the code, not the code), then call `sendResetEmail`. New `checkResetCode(code)`: returns the email if the code is valid. `confirmPasswordReset(code, newPassword)`: takes the code instead of the email, checks it again, sets the password and deletes the saved code |
| `src/data/index.js` | Export `checkResetCode`, and change `confirmPasswordReset` to take the code |
| `src/app/account.js` | On start-up, if the address has `?reset=`, call `checkResetCode`, open the reset screen (or show "link expired"), and remove the code from the address bar with `history.replaceState` |
| `src/screens/auth.js` | `forgot` handler: show the "check your email" screen and stop going straight to the reset screen. `reset` handler: pass the code to `confirmPasswordReset` |
| `src/core/copy.js` | Text for "check your email," "link expired or already used" and "couldn't send the email" |

## Testing and limits

Check each of these before merging:

- [ ] A reset email arrives, and its link opens the new-password screen
- [ ] After saving, the new password logs in and the old one doesn't
- [ ] The same link used a second time is refused
- [ ] A link older than 30 minutes is refused
- [ ] A made-up `?reset=` code is refused
- [ ] An email with no account here shows the same "check your email" screen and sends nothing
- [ ] With the network off, the app shows "couldn't send the email" with Retry
- [ ] The old way of setting a new password without an email no longer works

Known limits:

- The link only works in the browser that holds the account, the same as all local data.
- The link opens the website, so it won't reset an account that only exists in the Chrome or Firefox extension build.
- The free EmailJS plan allows 200 emails a month, which is plenty for testing and the demo.
