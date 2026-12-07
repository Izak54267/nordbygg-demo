// Copy this file to config.js inside the customer's own deployment.
// Only public settings belong here. Never place service-role or secret keys
// in this browser-readable file.
window.NORDBYGG_CONFIG = Object.freeze({
  supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
  publishableKey: "YOUR_SUPABASE_PUBLISHABLE_KEY",
  companyId: "YOUR_COMPANY_UUID",
  privacyUrl: "https://YOUR_DOMAIN/integritet.html"
});
