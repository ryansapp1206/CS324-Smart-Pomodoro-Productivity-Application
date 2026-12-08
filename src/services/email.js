import { CONFIG } from '../config.js';
import { IS_EXTENSION } from '../core/platform.js';
import { DataError } from '../data/errors.js';
import { RESET_LINK_MINUTES } from '../data/model.js';

const SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send';

export function siteAddress() {
  if (!IS_EXTENSION && typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) {
    return location.origin + location.pathname;
  }
  return CONFIG.siteUrl;
}

export function resetLinkFor(code) {
  const url = new URL(siteAddress());
  url.search = '';
  url.hash = '';
  url.searchParams.set('reset', code);
  return url.toString();
}

export async function sendResetEmail(toEmail, name, link) {
  const { serviceId, templateId, publicKey } = CONFIG.emailjs;
  let response;
  try {
    response = await fetch(SEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: { to_email: toEmail, name, reset_link: link, minutes: RESET_LINK_MINUTES },
      }),
    });
  } catch {
    throw new DataError('network', 'auth.err.sendFailed');
  }
  if (!response.ok) throw new DataError('network', 'auth.err.sendFailed');
}
