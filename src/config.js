/* =====================================================================
   APP CONFIG
   backend:   'local' → accounts and data are kept on this device
              (src/data/local-backend.js) and synced with your other
              devices over the local network (src/sync/).
   syncPort:  the port the local sync service uses on every device
              (sync-service/pomodoro-sync.mjs, TCP and UDP).
   syncDownloadUrl: where the Devices screen links to download the
              sync service (the website also serves it at downloads/).
   devTools:  true shows the developer console (Ctrl+Shift+D or ?dev) to
              every account. The demo account always has it.
   emailjs:   the EmailJS account for password reset emails (req 1.5),
              connected to 219pomodoro@gmail.com. The public key is meant
              to be public. The "Password Reset" template sends to
              {{to_email}} and uses {{name}}, {{reset_link}} and {{minutes}}.
   ===================================================================== */

export const CONFIG = {
  backend: 'local',
  syncPort: 47821,
  syncDownloadUrl: 'https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/downloads/pomodoro-sync.mjs',
  devTools: false,
  siteUrl: 'https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/',
  emailjs: {
    serviceId: 'service_cq5ad7b',
    templateId: 'template_d1whwx8',
    publicKey: 'ylsIvvhNWMM4PF6lx',
  },
};
