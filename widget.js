const SUPABASE_URL = 'https://kjuqtkmrzoecfnzsxicw.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_5OJFGrh4f2TUHvsL_hYzgQ_ix2eWff1';
const SUBMIT_URL = SUPABASE_URL + '/functions/v1/submit-test-quote?forceFunctionRegion=eu-central-1';
const TEST_COMPANIES = {
  alfa: { id: 'dc9f6cdb-2c7e-4bbc-8cde-e75df9bb0ea1', label: 'Fiktivt testföretag Alfa' },
  beta: { id: '65a5dc1f-a757-4ca5-ab14-606e54535e08', label: 'Fiktivt testföretag Beta' }
};
const company = TEST_COMPANIES[new URLSearchParams(location.search).get('company') || 'alfa'];
const get = id => document.getElementById(id);
const result = get('result');
const form = get('quoteForm');
const button = get('submitButton');

get('companyName').textContent = company ? company.label : 'Okänt testföretag';
if (!company) {
  result.textContent = 'Testföretaget känns inte igen. Använd Alfa eller Beta från installationssidan.';
  result.classList.add('error');
  button.disabled = true;
}

document.querySelectorAll('[data-question]').forEach(control => {
  control.addEventListener('click', () => {
    const answers = {
      altan: 'Vi hjälper gärna till med altanbyggen. I en riktig version kan assistenten ställa följdfrågor om storlek och material.',
      kök: 'Vi hjälper gärna till med köksrenovering. I en riktig version kan assistenten fråga om omfattning och önskad tidplan.',
      pris: 'Kostnaden beror på projektets omfattning. Nordbygg lämnar inga priser eller löften i den här testchatten.'
    };
    get('chatLog').textContent = answers[control.dataset.question] || 'Beskriv gärna ditt projekt i testformuläret.';
  });
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!company) return;
  result.classList.remove('error');
  result.textContent = 'Skickar fiktiv testförfrågan …';
  button.disabled = true;
  const payload = {
    companyId: company.id,
    namn: get('name').value.trim(),
    kontakt: get('phone').value.trim(),
    ort: get('city').value.trim(),
    typ: get('type').value,
    projekt: get('project').value.trim(),
    website: get('website').value
  };
  try {
    const response = await fetch(SUBMIT_URL, {
      method: 'POST',
      headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Testförfrågan kunde inte skickas.');
    result.textContent = 'Fiktiv testförfrågan sparad hos ' + company.label + '.';
    form.reset();
  } catch (error) {
    result.textContent = error.message || 'Testtjänsten kunde inte nås.';
    result.classList.add('error');
  } finally {
    button.disabled = false;
  }
});