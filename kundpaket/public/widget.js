(() => {
  const cfg = window.NORDBYGG_CONFIG || {};
  const $ = id => document.getElementById(id);
  const form = $('quoteForm');
  const result = $('result');
  const submit = $('submitButton');
  const privacy = $('privacyLink');
  const validConfig =
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.supabaseUrl || '') &&
    typeof cfg.publishableKey === 'string' && cfg.publishableKey.length > 10 &&
    /^[0-9a-f-]{36}$/i.test(cfg.companyId || '') &&
    typeof cfg.privacyUrl === 'string' && /^https:\/\//i.test(cfg.privacyUrl);
  if (!validConfig) {
    submit.disabled = true;
    result.textContent = 'Installationen är inte konfigurerad ännu.';
    result.classList.add('error');
    return;
  }
  privacy.href = cfg.privacyUrl;
  const endpoint = cfg.supabaseUrl + '/functions/v1/submit-quote';

  form.addEventListener('submit', async event => {
    event.preventDefault();
    result.classList.remove('error');
    result.textContent = 'Skickar …';
    submit.disabled = true;
    const payload = {
      companyId: cfg.companyId,
      namn: $('name').value.trim(),
      kontakt: $('phone').value.trim(),
      ort: $('city').value.trim(),
      typ: $('type').value,
      projekt: $('project').value.trim(),
      website: $('website').value
    };
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Förfrågan kunde inte skickas.');
      result.textContent = 'Tack! Förfrågan har skickats till byggföretaget.';
      form.reset();
    } catch (error) {
      result.textContent = error.message || 'Tjänsten kunde inte nås. Försök igen senare.';
      result.classList.add('error');
    } finally {
      submit.disabled = false;
    }
  });
})();
