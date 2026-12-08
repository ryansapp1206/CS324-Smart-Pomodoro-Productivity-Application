export function captureEmails(mode = 'ok') {
  const sent = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (mode === 'offline') throw new TypeError('fetch failed');
    sent.push({ url, body: JSON.parse(options.body) });
    return { ok: mode === 'ok', status: mode === 'ok' ? 200 : 429 };
  };
  return {
    sent,
    restore() {
      globalThis.fetch = original;
    },
  };
}

/** The one-time code inside a captured reset email's link. */
export function codeFromEmail(email) {
  return new URL(email.body.template_params.reset_link).searchParams.get('reset');
}
