/**
 * GuideMe City · Log-ins → Google Sheet
 *
 * Paste this into the sheet "GuideMe City Log-ins":  Extensions → Apps Script → replace everything → Save.
 * Then: Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
 * Copy the web app URL into Netlify as SHEET_HOOK_URL, and the key below as SHEET_KEY.
 */
const SHEET_KEY = "CHANGE-ME-to-a-long-random-word";   // must match SHEET_KEY in Netlify
const TAB = "Log-ins";

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || "{}");
    if (!SHEET_KEY || d.key !== SHEET_KEY) return out({ ok: false, error: "bad key" });
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB) || SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const label = { signup: "Signed up", login: "Logged in", logout: "Logged out" }[d.event] || d.event;
    // a leading ' stops anything typed by a visitor from being read as a formula
    const safe = v => { v = String(v == null ? "" : v).slice(0, 200); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    sheet.appendRow([new Date(), label, safe(d.name), safe(d.email), safe(d.method), safe(d.home), safe(d.device), safe(d.country), safe(d.city), safe(d.page)]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

// Opening the web app address in a browser shows this, so you can check it's deployed
function doGet() { return out({ ok: true, service: "GuideMe City log-ins" }); }

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
