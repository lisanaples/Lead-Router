const LEADS_KEY = "lead-router-leads-v1";
const TEAM_KEY = "lead-router-team-v1";
const SETTINGS_KEY = "lead-router-settings-v1";
const CLOUD_SESSION_KEY = "lead-router-cloud-session-v1";
const MY_OWNER_KEY = "lead-router-my-owner-v1";
const ACCOUNT_ROLE_KEY = "lead-router-account-role-v1";
const LAST_AUTO_SYNC_KEY = "lead-router-last-auto-sync-v1";
const OFFLINE_DB_NAME = "lead-relay-offline-workspace";
const OFFLINE_DB_VERSION = 1;
const OFFLINE_STORE_NAME = "snapshots";
const OFFLINE_WORKSPACE_KEY = "current-workspace";
const SUPABASE_URL = "https://bzjsalaacldusmswkygw.supabase.co";
const SUPABASE_KEY = "sb_publishable_wvNqklMeEgNe21HquCDiWg_F22bTjMA";
const CLOUD_RECORD_ID = "lead-router-shared-workspace";
const LEAD_RELAY_APP_URL = "https://lead-router-29yb.vercel.app/";
const TEAM_STATUSES = ["Available", "On call", "Backup only", "Paused", "Out of office", "Admin only"];
const ROUTING_STATUSES = ["Available", "On call"];
const FULL_ACCESS_ROLES = ["Full access"];
const MASTER_EMAILS = ["lisanaplesrealtor@gmail.com"];
const PIPELINE_GROUPS = [
  { key: "hot", label: "Hot" },
  { key: "warm", label: "Warm" },
  { key: "attempted", label: "Attempted" },
  { key: "noContact", label: "No contact made" },
  { key: "contacted", label: "Contacted" },
  { key: "appointment", label: "Appointment set" },
  { key: "consultation", label: "Consultation" },
  { key: "converted", label: "Converted" },
  { key: "nurture", label: "Nurture / Cold" },
  { key: "doNotContact", label: "Do not contact" },
];

const sampleLeads = [
  {
    id: 1,
    source: "Zillow",
    type: "Buyer",
    name: "Megan Carter",
    phone: "717-555-0148",
    email: "megan@example.com",
    property: "124 Maple Ridge Dr, Lititz",
    price: "$450K-$525K",
    urgency: "Hot",
    status: "new",
    assignedTo: "",
    message: "Interested in touring this weekend. Has a pre-approval and wants school district info.",
    createdAt: minutesAgo(24),
    updatedAt: minutesAgo(24),
    activity: [{ at: minutesAgo(24), text: "Lead received from Zillow and broadcast to active team members." }],
  },
  {
    id: 2,
    source: "Realtor.com",
    type: "Seller",
    name: "Tom Alvarez",
    phone: "717-555-0182",
    email: "tom@example.com",
    property: "East Petersburg",
    price: "$375K estimate",
    urgency: "Warm",
    status: "claimed",
    assignedTo: "Lisa",
    message: "Considering selling in late fall. Requested pricing guidance.",
    createdAt: minutesAgo(94),
    updatedAt: minutesAgo(76),
    activity: [
      { at: minutesAgo(94), text: "Lead received from Realtor.com and broadcast to active team members." },
      { at: minutesAgo(76), text: "Lisa claimed the lead." },
    ],
  },
];

const sampleTeam = [
  { id: 1, name: "Lisa", phone: "717-555-0101", email: "lisanaplesrealtor@gmail.com", status: "Available", accessRole: "Full access", inviteStatus: "Account created", claims: 1 },
  { id: 2, name: "Assistant", phone: "717-555-0102", email: "assistant@example.com", status: "Available", accessRole: "Full access", inviteStatus: "Not invited", claims: 0 },
  { id: 3, name: "Buyer Agent", phone: "717-555-0103", email: "buyeragent@example.com", status: "On call", accessRole: "Team member", inviteStatus: "Not invited", claims: 0 },
];

const defaultSettings = {
  notificationTemplate: "New {source} lead: {name}, {type}, {property}. Open Lead Relay to claim it.",
  allowReclaim: true,
  notifyAll: true,
  funnelAutomationEnabled: false,
};

const FUNNELS = {
  none: { label: "Not in a funnel", delayDays: 0 },
  newNoResponse: { label: "New lead — no response", delayDays: 2 },
  engaged: { label: "Engaged lead", delayDays: 3 },
  longTermNurture: { label: "Long-term nurture", delayDays: 28 },
  oldLeadReengagement: { label: "Old lead re-engagement", delayDays: 1 },
};

const FUNNEL_EMAIL_PREVIEWS = {
  newNoResponse: {
    label: "New lead — no response",
    timing: ["2 days after enrollment", "3 days after the first email", "4 days after the second email", "5 days after the third email"],
    emails: [
      { subject: "Would you like to tour [property]?", body: "Thank you for asking about [property]. I’d be happy to answer your questions or arrange a private tour.\n\nWould you prefer to see the home during the week or this weekend?\n\nYou can reply directly to this email or call or text me." },
      { subject: "Following up about [property]", body: "I wanted to follow up in case you are still interested in [property].\n\nI can help you check availability, get additional property information, or schedule a showing. If that particular home isn’t the right fit, I can also help you find similar properties.\n\nAre you still interested in taking a closer look?" },
      { subject: "Are you still looking for a home?", body: "I haven’t been able to reach you, so I wanted to check in one more time.\n\nAre you still interested in [property], or has your home search changed? Either answer is perfectly fine. I just don’t want you to miss the opportunity to get the information or assistance you need.\n\nIf you’re still looking, simply reply and tell me what would be most helpful." },
      { subject: "Should I close the loop on [property]?", body: "I wanted to make one final check-in about [property].\n\nIf you would still like details, a private tour, or similar homes, I’m happy to help. If your plans have changed, no problem at all.\n\nJust reply with what you would prefer, and I’ll follow your lead." },
    ],
    after: "After the fourth unanswered email, the lead moves to Long-Term Nurture and waits 28 days.",
  },
  engaged: {
    label: "Engaged lead",
    timing: ["3 days after enrollment", "4 days after the first email", "7 days after the second email"],
    emails: [
      { subject: "Next steps for your home search", body: "It was great connecting with you. Based on what you shared, I’d be happy to help you with the next step in your home search.\n\nI can help with scheduling a tour of [property], finding similar homes, answering neighborhood questions, or connecting you with a trusted lender if needed.\n\nWhat would be most helpful right now?" },
      { subject: "A few homes you may want to consider", body: "I wanted to check in and see whether you are still considering [property] or would like to explore some similar options.\n\nIf you tell me your preferred location, price range, and must-have features, I can narrow the search and help you focus on the strongest possibilities.\n\nWould you like me to put together a short list for you?" },
      { subject: "Would a quick home-search planning call help?", body: "I’d be glad to help you organize the next steps in your home search.\n\nA short call can help us review your timing, financing, preferred areas, and the features that matter most so I can focus on the best options for you.\n\nWould you like to choose a convenient time to talk?" },
    ],
    after: "After the third email, this funnel pauses for personal follow-up.",
  },
  longTermNurture: {
    label: "Long-term nurture",
    timing: ["28 days after enrollment", "28 days after email 1", "28 days after email 2", "28 days after email 3", "28 days after email 4", "28 days after email 5", "28 days after email 6", "28 days after email 7"],
    emails: [
      { subject: "How is your home search going?", body: "I wanted to check in and see how your home search is going.\n\nEven if you’re not ready to make a move immediately, I’m happy to keep an eye on the market and help you understand what is available in [property or area].\n\nHas anything changed regarding your timing, preferred area, or price range?" },
      { subject: "Would updated listings be helpful?", body: "Would it be helpful if I sent you updated listings that match what you’re looking for?\n\nI can adjust the search based on location, price range, home style, bedrooms and bathrooms, and the specific features that matter to you.\n\nJust reply with any updates, and I’ll make sure you receive useful options rather than homes that don’t fit." },
      { subject: "Have your preferred areas changed?", body: "As your plans develop, your preferred areas may change too.\n\nIf you would like, I can help compare neighborhoods, commute considerations, property taxes, and the types of homes available in different locations.\n\nAre there any areas you would like to add or remove from your search?" },
      { subject: "A quick financing check-in", body: "Financing options and monthly-payment goals can shape which homes make the most sense.\n\nIf you need an updated preapproval or would like to speak with a trusted lender, I can help make that connection. There is no obligation—this is simply a way to make your search more focused when you are ready.\n\nWould a lender introduction be helpful?" },
      { subject: "What features matter most now?", body: "I wanted to make sure I’m watching for homes that truly fit your needs.\n\nHave any of your must-have features changed—such as location, bedrooms, first-floor living, outdoor space, garage size, or condition?\n\nReply with your top priorities, and I can refine the options I send you." },
      { subject: "Would you like help planning home tours?", body: "When you are ready to tour homes, I can help organize the appointments so you can compare the strongest options efficiently.\n\nIf there are properties you have saved or neighborhoods you want to explore, send them my way and I’ll help with availability and scheduling.\n\nWould you like to plan a tour day?" },
      { subject: "Has your moving timeline changed?", body: "I know moving plans can change, so I wanted to check on your timing.\n\nWhether you hope to move soon, later this year, or are simply gathering information, knowing your approximate timeline helps me provide more useful guidance.\n\nHas anything changed with your plans?" },
      { subject: "Would you still like real estate updates?", body: "I want to make sure the information I send remains useful to you.\n\nWould you still like occasional listings and real estate updates, or would you prefer that I pause for now? Either choice is completely fine.\n\nJust reply and let me know what works best for you." },
    ],
    after: "The eight-email series repeats every 28 days until the funnel is paused or stopped.",
  },
  oldLeadReengagement: {
    label: "Old lead re-engagement",
    timing: ["1 day after enrollment", "7 days after email 1", "10 days after email 2", "12 days after email 3"],
    emails: [
      { subject: "Are you still considering a move?", body: "You previously requested real estate information, and I wanted to reconnect in case a move is still on your mind.\n\nYour plans may have changed since we last spoke, so there is no pressure. Are you still considering buying or selling, either now or later?" },
      { subject: "Would a fresh home search be helpful?", body: "The market and available homes may have changed since your earlier inquiry.\n\nIf you are still interested, I can create a fresh search based on your current preferred areas, price range, and must-have features.\n\nWould updated options be helpful?" },
      { subject: "Has your real estate timeline changed?", body: "I wanted to check whether your timing or real estate goals have changed.\n\nWhether you are ready soon, planning for later, or simply want an updated opinion, I’m happy to help you understand your options.\n\nWhat would be most useful right now?" },
      { subject: "Should I keep you updated?", body: "I’m making one final check-in so I only send information that is useful to you.\n\nWould you like occasional real estate updates, or would you prefer that I close the loop for now? Either answer is completely fine.\n\nJust reply and let me know what works best." },
    ],
    after: "After the fourth email, the sequence pauses and the assigned agent is notified to choose the next step.",
  },
};

// Never fall back to the old demonstration workspace. If this device has no
// local snapshot, keep the screen empty until the saved Supabase workspace is
// restored after sign-in.
let leads = loadJson(LEADS_KEY, []);
let team = loadJson(TEAM_KEY, []);
let settings = loadJson(SETTINGS_KEY, defaultSettings);
let activeView = "dashboard";
let searchTerm = "";
let statusFilter = "all";
let ownerFilter = "all";
let inboxView = "active";
let inboxPage = 1;
const INBOX_PAGE_SIZE = 50;
let reportRange = "week";
let workflowOwner = "";
let myOwner = localStorage.getItem(MY_OWNER_KEY) || "";
let accountRole = localStorage.getItem(ACCOUNT_ROLE_KEY) || "master";
let cloudSession = loadCloudSession();
let parsedLeadDraft = null;
let parsedLeadSubmitting = false;
let autoSyncTimer = null;
let leadFormAutoSaveTimer = null;
let teamFormAutoSaveTimer = null;
let syncState = "idle";
let lastAutoSync = localStorage.getItem(LAST_AUTO_SYNC_KEY) || "";
let passwordRecoveryMode = false;
let sessionRefreshPromise = null;
let cloudRefreshPromise = null;
let authBusy = false;
let lastCloudRefreshAt = 0;
let sessionNeedsSignIn = false;
let localStorageLeadSaveAvailable = true;
let mobileAccountExpanded = false;
const contactAttemptLocks = new Set();
const pendingLeadClaims = new Set();
const selectedLeadIds = new Set();
let claimRequestQueue = Promise.resolve();
let pendingOwnerRename = null;

team = team.map((member) => ({
  ...member,
  status: member.status || (member.active === false ? "Paused" : "Available"),
  accessRole: member.accessRole || (teamMemberStatus(member) === "Admin only" ? "Full access" : "Team member"),
  inviteStatus: member.inviteStatus || "Not invited",
}));
leads = leads.map((lead) => ({
  ...lead,
  phone: cleanLeadPhone(lead.phone),
  notes: Array.isArray(lead.notes) ? lead.notes : [],
  contactAttempts: Number(lead.contactAttempts || 0),
  lastContactAttemptAt: lead.lastContactAttemptAt || latestContactAttemptAt(lead),
  nextFollowUpDate: lead.nextFollowUpDate || "",
  firstAttemptedAt: lead.firstAttemptedAt || "",
  firstContactedAt: lead.firstContactedAt || "",
  appointmentSetAt: lead.appointmentSetAt || "",
  consultationCompletedAt: lead.consultationCompletedAt || "",
  convertedAt: lead.convertedAt || "",
  lostAt: lead.lostAt || "",
  outcomeNotes: lead.outcomeNotes || "",
  forewarnStatus: ["pass", "fail"].includes(lead.forewarnStatus) ? lead.forewarnStatus : "notChecked",
  forewarnNotes: lead.forewarnNotes || "",
}));
backfillClaimDates(leads);
repairFacebookLeadContacts(leads);
workflowOwner = team[0]?.name || "";
myOwner = team.some((member) => member.name === myOwner) ? myOwner : team[0]?.name || "";

function minutesAgo(value) {
  return new Date(Date.now() - value * 60000).toISOString();
}

function loadJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function cleanLeadPhone(value) {
  const original = String(value || "").trim();
  const digits = original.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  if (digits.length === 10) return digits;
  return original;
}

function normalizeLeadPhoneNumbers(records = leads, touchUpdatedAt = false) {
  let normalized = 0;
  records.forEach((lead) => {
    const phone = cleanLeadPhone(lead.phone);
    if (phone === String(lead.phone || "").trim()) return;
    lead.phone = phone;
    if (touchUpdatedAt) lead.updatedAt = new Date().toISOString();
    normalized += 1;
  });
  return normalized;
}

function loadCloudSession() {
  try {
    const saved = localStorage.getItem(CLOUD_SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function saveCloudSession(session) {
  const normalizedSession = session?.access_token ? {
    ...session,
    expires_at: Number(session.expires_at || 0) || (Number(session.expires_in || 0) ? Math.floor(Date.now() / 1000) + Number(session.expires_in) : 0),
  } : null;
  cloudSession = normalizedSession;
  sessionNeedsSignIn = false;
  if (normalizedSession?.access_token) localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify(normalizedSession));
  else localStorage.removeItem(CLOUD_SESSION_KEY);
  renderSyncStatus();
}

async function refreshCloudSession() {
  if (sessionRefreshPromise) return sessionRefreshPromise;
  const refreshToken = cloudSession?.refresh_token;
  if (!refreshToken) throw new Error("Your session expired. Sign in again; your saved leads remain on this device.");
  sessionRefreshPromise = (async () => {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok || !data?.access_token) {
      const error = new Error(data?.msg || data?.message || "Your session could not be renewed.");
      error.sessionInvalid = response.status === 400 || response.status === 401;
      throw error;
    }
    saveCloudSession({ ...cloudSession, ...data, refresh_token: data.refresh_token || refreshToken });
    return cloudSession;
  })();
  try {
    return await sessionRefreshPromise;
  } catch (error) {
    // A phone waking up can briefly be offline. Keep the session and locally
    // saved workspace intact unless Supabase explicitly rejects the refresh.
    sessionNeedsSignIn = Boolean(error.sessionInvalid);
    syncState = "error";
    renderSyncStatus();
    throw error;
  } finally {
    sessionRefreshPromise = null;
  }
}

async function ensureValidCloudSession(force = false) {
  if (!cloudSession?.access_token) return;
  const expiresAt = Number(cloudSession.expires_at || 0);
  const expiresSoon = expiresAt && expiresAt <= Math.floor(Date.now() / 1000) + 120;
  if (force || expiresSoon) await refreshCloudSession();
}

function processAuthCallback() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  const errorDescription = params.get("error_description");
  if (!accessToken) {
    if (errorDescription) {
      window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
      return { error: errorDescription };
    }
    return null;
  }

  saveCloudSession({
    access_token: accessToken,
    refresh_token: params.get("refresh_token") || "",
    token_type: params.get("token_type") || "bearer",
    expires_in: Number(params.get("expires_in") || 0),
    expires_at: Number(params.get("expires_at") || 0),
  });
  passwordRecoveryMode = params.get("type") === "recovery";
  window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
  return { type: passwordRecoveryMode ? "recovery" : "confirmation" };
}

function saveAll() {
  // Keep the small-storage copy for older installations, but do not let a
  // phone's localStorage quota prevent the larger IndexedDB copy from saving.
  if (localStorageLeadSaveAvailable) {
    try {
      localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
    } catch {
      localStorageLeadSaveAvailable = false;
    }
  }
  try { localStorage.setItem(TEAM_KEY, JSON.stringify(team)); } catch {}
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
  void saveOfflineSnapshot(localSnapshot());
}

function localSnapshot() {
  return { leads, team, settings };
}

function openOfflineDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Offline database is not supported on this device."));
      return;
    }
    const request = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(OFFLINE_STORE_NAME)) database.createObjectStore(OFFLINE_STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Offline database could not be opened."));
  });
}

async function saveOfflineSnapshot(snapshot) {
  try {
    const retainedSnapshot = structuredClone(snapshot);
    const database = await openOfflineDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(OFFLINE_STORE_NAME, "readwrite");
      transaction.objectStore(OFFLINE_STORE_NAME).put({
        savedAt: new Date().toISOString(),
        data: retainedSnapshot,
      }, OFFLINE_WORKSPACE_KEY);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Offline workspace could not be saved."));
      transaction.onabort = () => reject(transaction.error || new Error("Offline workspace save was interrupted."));
    });
    database.close();
  } catch {
    // The cloud workspace and any localStorage copy remain available.
  }
}

async function loadOfflineSnapshot() {
  try {
    const database = await openOfflineDatabase();
    const snapshot = await new Promise((resolve, reject) => {
      const transaction = database.transaction(OFFLINE_STORE_NAME, "readonly");
      const request = transaction.objectStore(OFFLINE_STORE_NAME).get(OFFLINE_WORKSPACE_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Offline workspace could not be read."));
    });
    database.close();
    return snapshot;
  } catch {
    return null;
  }
}

async function restoreRetainedWorkspace() {
  const stored = await loadOfflineSnapshot();
  if (!stored?.data) {
    // Seed the larger store from a working localStorage snapshot on the first
    // launch after this update.
    if (leads.length || team.length) void saveOfflineSnapshot(localSnapshot());
    return false;
  }
  applySnapshot(stored.data);
  return true;
}

function leadSnapshotTime(lead) {
  const time = Date.parse(lead?.updatedAt || lead?.claimedAt || lead?.createdAt || "");
  return Number.isFinite(time) ? time : 0;
}

function mergeLeadSnapshots(localLeads = [], cloudLeads = []) {
  const merged = new Map();
  cloudLeads.forEach((lead) => merged.set(String(lead.id), lead));
  localLeads.forEach((lead) => {
    const id = String(lead.id);
    const cloudLead = merged.get(id);
    if (!cloudLead || leadSnapshotTime(lead) > leadSnapshotTime(cloudLead)) merged.set(id, lead);
  });
  return [...merged.values()];
}

function normalizeClaimAssignment(status, assignedTo) {
  const owner = String(assignedTo || "").trim();
  let normalizedStatus = String(status || "new");
  if (normalizedStatus === "claimed" && !owner) normalizedStatus = "new";
  if (normalizedStatus === "new" && owner) normalizedStatus = "claimed";
  return { status: normalizedStatus, assignedTo: owner };
}

function inferredClaimDate(lead) {
  if (lead?.claimedAt) return lead.claimedAt;
  const importedDate = (Array.isArray(lead?.activity) ? lead.activity : [])
    .map((entry) => String(entry?.text || "").match(/Originally claimed\s+(\d{4}-\d{2}-\d{2})/i)?.[1])
    .find(Boolean);
  if (importedDate) return importedDate;
  const claimEvents = (Array.isArray(lead?.activity) ? lead.activity : [])
    .filter((entry) => /\bclaimed\b.*\blead\b|\blead\b.*\bclaimed\b/i.test(String(entry?.text || "")))
    .map((entry) => new Date(entry?.at))
    .filter((date) => Number.isFinite(date.getTime()))
    .sort((a, b) => a - b);
  return claimEvents[0] ? dateKey(claimEvents[0]) : "";
}

function backfillClaimDates(records = leads, touchUpdatedAt = false) {
  let recovered = 0;
  records.forEach((lead) => {
    if (lead.claimedAt) return;
    const claimedAt = inferredClaimDate(lead);
    if (!claimedAt) return;
    lead.claimedAt = claimedAt;
    if (touchUpdatedAt) lead.updatedAt = new Date().toISOString();
    recovered += 1;
  });
  return recovered;
}

function repairFacebookLeadContacts(records = leads, touchUpdatedAt = false) {
  let repaired = 0;
  records.forEach((lead) => {
    const raw = String(lead.message || "");
    if (!/facebook ads campaign/i.test(raw) || !/(?:first|last)\s+name\s*:/i.test(raw)) return;
    const parsed = parseLeadEmail(raw);
    let changed = false;
    if (/^(email address|phone number|new lead|new buyer)$/i.test(String(lead.name || "").trim()) && parsed.name !== "New Lead") {
      lead.name = parsed.name;
      changed = true;
    }
    if ((!lead.email || /^(clientsuccess|notifications?|noreply|no-reply|support|unsubscribe)@/i.test(lead.email)) && parsed.email) {
      lead.email = parsed.email;
      changed = true;
    }
    if ((!lead.phone || !/\d{10}/.test(String(lead.phone).replace(/\D/g, ""))) && parsed.phone) {
      lead.phone = parsed.phone;
      changed = true;
    }
    if (/^(email lead|website|reminder media)$/i.test(String(lead.source || "")) && parsed.source === "Facebook") {
      lead.source = "Facebook";
      changed = true;
    }
    if (changed) {
      addActivity(lead, "Facebook lead contact details repaired from the original intake message.");
      if (touchUpdatedAt) lead.updatedAt = new Date().toISOString();
      repaired += 1;
    }
  });
  return repaired;
}

function applySnapshot(snapshot) {
  if (!snapshot) return { recoveredClaimDates: 0 };
  leads = (Array.isArray(snapshot.leads) ? snapshot.leads : leads).map((lead) => ({
    ...lead,
    ...normalizeClaimAssignment(lead.status, lead.assignedTo),
  }));
  const recoveredClaimDates = backfillClaimDates(leads, true);
  const repairedLeadContacts = repairFacebookLeadContacts(leads, true);
  const normalizedPhoneNumbers = normalizeLeadPhoneNumbers(leads, true);
  team = Array.isArray(snapshot.team) ? snapshot.team : team;
  settings = snapshot.settings || settings;
  team = team.map((member) => ({
    ...member,
    status: member.status || (member.active === false ? "Paused" : "Available"),
    accessRole: member.accessRole || (teamMemberStatus(member) === "Admin only" ? "Full access" : "Team member"),
    inviteStatus: member.inviteStatus || "Not invited",
  }));
  applySignedInTeamAccess();
  saveAll();
  renderAll();
  return { recoveredClaimDates, repairedLeadContacts, normalizedPhoneNumbers };
}

async function supabaseRequest(path, options = {}) {
  const isTokenRequest = path.startsWith("/auth/v1/token");
  const { retryAfterRefresh = true, ...fetchOptions } = options;
  if (!isTokenRequest) await ensureValidCloudSession();
  const headers = {
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
    ...(fetchOptions.headers || {}),
  };
  if (cloudSession?.access_token && !isTokenRequest) headers.Authorization = `Bearer ${cloudSession.access_token}`;
  const response = await fetch(`${SUPABASE_URL}${path}`, { ...fetchOptions, headers, cache: "no-store" });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (response.status === 401 && retryAfterRefresh && !isTokenRequest && cloudSession?.refresh_token) {
    await ensureValidCloudSession(true);
    return supabaseRequest(path, { ...fetchOptions, retryAfterRefresh: false });
  }
  if (!response.ok) throw new Error(data?.msg || data?.message || "Supabase request failed.");
  return data;
}

async function appApiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error("The Lead Relay API did not respond. Open the Vercel app, make sure the api folder was uploaded, and redeploy.");
  }
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(data?.error || data?.message || "Lead Relay request failed.");
  return data;
}

async function authenticatedAppApiRequest(path, options = {}) {
  if (!cloudSession?.access_token) throw new Error("Sign in before creating and notifying.");
  await ensureValidCloudSession();
  return appApiRequest(path, {
    ...options,
    headers: {
      Authorization: `Bearer ${cloudSession.access_token}`,
      ...(options.headers || {}),
    },
  });
}

async function signIn(email, password) {
  const data = await supabaseRequest("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveCloudSession(data);
  const refreshed = await refreshFromCloud({ silent: true });
  applySignedInTeamAccess();
  mobileAccountExpanded = false;
  renderAll();
  await maintainPushRegistration();
  showToast(refreshed ? "Signed in and refreshed cloud data." : "Signed in, but cloud data could not be refreshed yet. Tap Refresh cloud data.");
}

async function createAccount(email, password) {
  const redirectTo = new URL(LEAD_RELAY_APP_URL).toString();
  const data = await supabaseRequest(`/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (data?.access_token) {
    saveCloudSession(data);
    await syncCloudSnapshot();
    showToast("Account created and local leads uploaded.");
  } else {
    showToast("Account created. Check your email if Supabase asks you to confirm it.");
  }
}

async function requestPasswordReset(email) {
  const redirectTo = new URL(LEAD_RELAY_APP_URL).toString();
  await supabaseRequest(`/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  showToast("Password reset email sent. Check your inbox and spam folder.");
}

async function updatePassword(password) {
  if (!cloudSession?.access_token || !passwordRecoveryMode) {
    throw new Error("Open the newest password reset link from your email first.");
  }
  await supabaseRequest("/auth/v1/user", {
    method: "PUT",
    body: JSON.stringify({ password }),
  });
  passwordRecoveryMode = false;
  renderAll();
  showToast("Password updated. You are signed in to Lead Relay.");
}

let contactAttemptRevision = 0;

async function performRefreshFromCloud(options = {}) {
  if (!cloudSession?.access_token) {
    if (!options.silent) showToast("Sign in first to refresh cloud data.");
    return false;
  }
  const attemptRevision = contactAttemptRevision;
  try {
    const rows = await supabaseRequest(`/rest/v1/lead_router_records?id=eq.${encodeURIComponent(CLOUD_RECORD_ID)}&select=data&limit=1`);
    if (rows?.[0]?.data) {
      const repairedClaimAssignment = (rows[0].data.leads || []).some((lead) => lead.status === "claimed" && !String(lead.assignedTo || "").trim());
      const snapshot = rows[0].data;
      const preserveLocalEdits = attemptRevision !== contactAttemptRevision || ["pending", "saving", "error"].includes(syncState);
      const { recoveredClaimDates, repairedLeadContacts, normalizedPhoneNumbers } = applySnapshot(preserveLocalEdits
        ? { ...snapshot, leads: mergeLeadSnapshots(leads, snapshot.leads || []) }
        : snapshot);
      if (repairedClaimAssignment || recoveredClaimDates || repairedLeadContacts || normalizedPhoneNumbers) await syncCloudSnapshot({ silent: true });
      if (!options.silent) {
        if (normalizedPhoneNumbers) showToast(`Standardized ${normalizedPhoneNumbers} lead phone number${normalizedPhoneNumbers === 1 ? "" : "s"} to ten digits.`);
        else if (repairedLeadContacts) showToast(`Repaired contact details for ${repairedLeadContacts} Facebook lead${repairedLeadContacts === 1 ? "" : "s"}.`);
        else if (recoveredClaimDates) showToast(`Recovered claim dates for ${recoveredClaimDates} past lead${recoveredClaimDates === 1 ? "" : "s"}.`);
        else showToast("Cloud data refreshed.");
      }
    } else if (!options.silent) {
      await syncCloudSnapshot({ silent: true });
      showToast("Cloud workspace started and local data saved.");
    } else {
      await syncCloudSnapshot({ silent: true });
    }
    return true;
  } catch (error) {
    if (!options.silent || sessionNeedsSignIn) showToast(`Refresh failed: ${error.message}`);
    return false;
  }
}

async function refreshFromCloud(options = {}) {
  if (options.silent && Date.now() - lastCloudRefreshAt < 5000) return true;
  if (cloudRefreshPromise) return cloudRefreshPromise;
  cloudRefreshPromise = performRefreshFromCloud(options);
  renderSyncStatus();
  try {
    const refreshed = await cloudRefreshPromise;
    if (refreshed) lastCloudRefreshAt = Date.now();
    return refreshed;
  } finally {
    cloudRefreshPromise = null;
    renderSyncStatus();
  }
}

async function syncCloudSnapshot(options = {}) {
  if (!cloudSession?.access_token) {
    if (!options.silent) showToast("Sign in first to upload local data.");
    return;
  }
  try {
    syncState = "saving";
    renderSyncStatus();
    const existingRows = await supabaseRequest(`/rest/v1/lead_router_records?id=eq.${encodeURIComponent(CLOUD_RECORD_ID)}&select=data&limit=1`);
    const existingCloudData = existingRows?.[0]?.data || {};
    if (pendingOwnerRename?.oldName && pendingOwnerRename?.newName && existingCloudData.pushSubscriptions?.[pendingOwnerRename.oldName]) {
      existingCloudData.pushSubscriptions = { ...existingCloudData.pushSubscriptions };
      existingCloudData.pushSubscriptions[pendingOwnerRename.newName] = [
        ...(existingCloudData.pushSubscriptions[pendingOwnerRename.newName] || []),
        ...existingCloudData.pushSubscriptions[pendingOwnerRename.oldName],
      ].filter((subscription, index, all) => all.findIndex((entry) => entry?.endpoint === subscription?.endpoint) === index).slice(0, 5);
      delete existingCloudData.pushSubscriptions[pendingOwnerRename.oldName];
    }
    const mergedLeads = mergeLeadSnapshots(leads, existingCloudData.leads || []);
    leads = mergedLeads;
    await supabaseRequest("/rest/v1/lead_router_records?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({
        id: CLOUD_RECORD_ID,
        record_type: "workspace",
        data: { ...existingCloudData, ...localSnapshot(), leads: mergedLeads },
      }),
    });
    saveAll();
    pendingOwnerRename = null;
    syncState = "saved";
    lastAutoSync = new Date().toISOString();
    localStorage.setItem(LAST_AUTO_SYNC_KEY, lastAutoSync);
    renderSyncStatus();
    if (!options.silent) showToast("Lead data saved to Supabase.");
  } catch (error) {
    syncState = "error";
    renderSyncStatus();
    showToast(`Auto-save failed: ${error.message}`);
  }
}

function saveAndSync(options = {}) {
  saveAll();
  if (!cloudSession?.access_token) {
    renderSyncStatus();
    return;
  }
  window.clearTimeout(autoSyncTimer);
  syncState = "pending";
  renderSyncStatus();
  autoSyncTimer = window.setTimeout(() => {
    syncCloudSnapshot({ silent: options.silent !== false });
  }, options.immediate ? 0 : 900);
}

async function safeAutoRefreshFromCloud() {
  if (!cloudSession?.access_token || passwordRecoveryMode || document.hidden) return;
  if (syncState === "pending" || syncState === "saving") return;
  if (document.querySelector("dialog[open]")) return;
  await refreshFromCloud({ silent: true });
}

async function reconnectAndRefresh() {
  if (!cloudSession?.access_token || passwordRecoveryMode || document.hidden) return;
  try {
    await ensureValidCloudSession();
    await refreshFromCloud({ silent: true });
  } catch (error) {
    // The current local workspace remains visible and usable while offline.
    if (error.sessionInvalid) showToast("Your saved leads are still here. Sign in again to reconnect.");
  }
}

function currentAppVersion() {
  const script = document.querySelector('script[src*="app-v"]');
  return script?.src.match(/[?&]v=(\d+)/)?.[1] || "";
}

async function checkForAppUpdate(options = {}) {
  if (location.protocol === "file:") return;
  try {
    const response = await fetch(`${location.pathname || "/"}?leadRelayUpdate=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    const html = await response.text();
    const latestVersion = html.match(/app(?:-v\d+)?\.js\?v=(\d+)/)?.[1] || "";
    const currentVersion = currentAppVersion();
    if (latestVersion && currentVersion && latestVersion !== currentVersion) {
      showToast("Lead Relay has an update. Refreshing now.");
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.update()));
      }
      window.setTimeout(() => window.location.reload(), 750);
    } else if (!options.silent) {
      showToast("Lead Relay is up to date.");
    }
  } catch {
    if (!options.silent) showToast("Could not check for an app update.");
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function dateTimeLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function dateOnlyLabel(value) {
  if (!value) return "";
  const datePart = String(value).match(/^\d{4}-\d{2}-\d{2}(?=$|T)/)?.[0];
  const date = new Date(datePart ? `${datePart}T12:00:00` : value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function weekEndKey() {
  const end = new Date();
  end.setDate(end.getDate() + (6 - end.getDay()));
  return dateKey(end);
}

function leadAge(value) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function reportRangeLabel() {
  const labels = {
    week: "this week",
    month: "this month",
    year: "this year",
    all: "all time",
  };
  return labels[reportRange] || labels.week;
}

function startOfReportRange() {
  const now = new Date();
  if (reportRange === "all") return null;
  if (reportRange === "year") return new Date(now.getFullYear(), 0, 1);
  if (reportRange === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function leadInReportRange(lead) {
  const start = startOfReportRange();
  if (!start) return true;
  return new Date(lead.createdAt) >= start;
}

function madeContact(lead) {
  return ["contacted", "appointment", "consultation", "converted", "closed"].includes(lead.status);
}

function statusLabel(status) {
  const labels = {
    new: "Unclaimed",
    claimed: "Claimed",
    attempted: "Contact attempted",
    noContact: "No contact made",
    contacted: "Contacted",
    appointment: "Appointment set",
    consultation: "Consultation completed",
    converted: "Converted",
    nurture: "Nurture",
    doNotContact: "Archived - do not contact",
    archived: "Archived",
    lost: "Lost",
    closed: "Closed sale",
  };
  return labels[status] || status;
}

function normalizedEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function jwtPayload(token) {
  try {
    const payload = String(token || "").split(".")[1];
    if (!payload) return {};
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    return JSON.parse(atob(padded));
  } catch {
    return {};
  }
}

function signedInEmail() {
  return normalizedEmail(cloudSession?.user?.email || jwtPayload(cloudSession?.access_token).email);
}

function isMasterEmail(email = signedInEmail()) {
  return MASTER_EMAILS.includes(normalizedEmail(email));
}

function teamMemberForEmail(email = signedInEmail()) {
  const target = normalizedEmail(email);
  if (!target) return null;
  return team.find((member) => normalizedEmail(member.email) === target) || null;
}

function fullAccessFor(member) {
  return member && (FULL_ACCESS_ROLES.includes(member.accessRole) || teamMemberStatus(member) === "Admin only");
}

function applySignedInTeamAccess() {
  if (isMasterEmail()) {
    const lisa = teamMemberForEmail() || team.find((member) => member.name.toLowerCase() === "lisa") || team[0];
    if (lisa) {
      lisa.email = lisa.email || signedInEmail();
      lisa.accessRole = "Full access";
      myOwner = lisa.name;
      localStorage.setItem(MY_OWNER_KEY, myOwner);
    }
    accountRole = "master";
    localStorage.setItem(ACCOUNT_ROLE_KEY, accountRole);
    return;
  }
  const member = teamMemberForEmail();
  if (!member) {
    myOwner = "";
    accountRole = "team";
    return;
  }
  myOwner = member.name;
  localStorage.setItem(MY_OWNER_KEY, myOwner);
  accountRole = fullAccessFor(member) ? "master" : "team";
  localStorage.setItem(ACCOUNT_ROLE_KEY, accountRole);
}

function visibleLeads() {
  if (accountRole === "team") {
    return leads.filter((lead) => lead.status === "new" || lead.assignedTo === myOwner);
  }
  return leads;
}

function canManageAll() {
  return accountRole === "master";
}

function applyAccountAccess() {
  if (cloudSession?.access_token) applySignedInTeamAccess();
  const lockedIdentity = Boolean(cloudSession?.access_token) && !isMasterEmail();
  document.querySelector("#accountRoleSelect").value = accountRole;
  for (const selector of ["#accountRoleSelect", "#myOwnerSelect"]) {
    const control = document.querySelector(selector);
    control.disabled = lockedIdentity;
    control.closest("label").classList.toggle("hidden", lockedIdentity);
  }
  const identity = document.querySelector("#signedInIdentity");
  identity.classList.toggle("hidden", !lockedIdentity);
  identity.textContent = lockedIdentity && myOwner ? `Signed in as ${myOwner}` : "";
  document.querySelectorAll(".master-only").forEach((element) => {
    element.classList.toggle("hidden", !canManageAll());
  });
  document.querySelector("#intakeInstructions").textContent = canManageAll()
    ? "Paste the full email, review the details, then create and notify the team."
    : "Paste the full email and review the details. The lead will be assigned to you.";
  document.querySelector("#createParsedLeadButton").textContent = canManageAll() ? "Create and notify" : "Add to My Leads";
  if (!canManageAll() && ["team"].includes(activeView)) switchView("myLeads");
}

function latestResponseLabel(lead) {
  if (lead.convertedAt) return `Converted ${dateOnlyLabel(lead.convertedAt)}`;
  if (lead.lostAt) return `Lost ${dateOnlyLabel(lead.lostAt)}`;
  if (lead.consultationCompletedAt) return `Consultation ${dateOnlyLabel(lead.consultationCompletedAt)}`;
  if (lead.appointmentSetAt) return `Appointment ${dateOnlyLabel(lead.appointmentSetAt)}`;
  if (lead.firstContactedAt) return `Contacted ${dateOnlyLabel(lead.firstContactedAt)}`;
  if (lead.firstAttemptedAt) return `Attempted ${dateOnlyLabel(lead.firstAttemptedAt)}`;
  return "No response tracked";
}

function latestContactAttemptAt(lead) {
  if (lead?.lastContactAttemptAt) return lead.lastContactAttemptAt;
  const attempt = (Array.isArray(lead?.activity) ? lead.activity : []).find((entry) => /attempt\s+#\d+\s+logged/i.test(String(entry?.text || "")));
  return attempt?.at || "";
}

function lastContactAttemptLabel(lead) {
  const value = latestContactAttemptAt(lead);
  if (!value || !Number.isFinite(Date.parse(value))) return "No attempts yet";
  return `Last attempt ${dateTimeLabel(value)}`;
}

function contactAttemptBadge(lead) {
  const count = Number(lead.contactAttempts || 0);
  return `<span class="contact-attempt-badge" title="${escapeAttr(lastContactAttemptLabel(lead))}">${count} attempt${count === 1 ? "" : "s"}</span>`;
}

function teamMemberStatus(member) {
  return member.status || (member.active === false ? "Paused" : "Available");
}

function teamStatusOptions(selected = "Available") {
  return TEAM_STATUSES.map((status) => `
    <option ${status === selected ? "selected" : ""}>${status}</option>
  `).join("");
}

function ownerOptions(selected = "", includeUnassigned = true) {
  return [
    includeUnassigned ? `<option value="">Unassigned</option>` : "",
    ...team.map((member) => `
      <option value="${escapeHtml(member.name)}" ${member.name === selected ? "selected" : ""}>${escapeHtml(member.name)}</option>
    `),
  ].join("");
}

function ownerFilterOptions(selected = "all") {
  return [
    `<option value="all" ${selected === "all" ? "selected" : ""}>All owners</option>`,
    `<option value="" ${selected === "" ? "selected" : ""}>Unassigned</option>`,
    ...team.map((member) => `
      <option value="${escapeHtml(member.name)}" ${member.name === selected ? "selected" : ""}>${escapeHtml(member.name)}</option>
    `),
  ].join("");
}

function showToast(message, tone = "") {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.toggle("success", tone === "success");
  toast.classList.toggle("error", tone === "error");
  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible", "success", "error"), tone === "success" ? 7000 : 5200);
}

function urlBase64ToUint8Array(value) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replaceAll("-", "+").replaceAll("_", "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

let verifiedPushOwner = "";

async function pushRegistrationReady() {
  let timer;
  try {
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => {
        timer = window.setTimeout(() => reject(new Error("Push setup did not finish. Reopen Lead Relay in Chrome and try again.")), 8000);
      }),
    ]);
  } finally {
    window.clearTimeout(timer);
  }
}

async function enablePushAlerts() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    showToast("Push is unavailable here. On Android, open Lead Relay directly in Chrome. On iPhone, open it from its Home Screen icon.");
    return;
  }
  if (location.protocol === "file:") {
    showToast("Push alerts work from the hosted app, not the local file.");
    return;
  }
  if (!cloudSession?.access_token) {
    showToast("Sign in with your team email before connecting push alerts.");
    return;
  }
  if (!myOwner) {
    const message = `Ask your administrator to match your Team profile email to ${signedInEmail() || "the email you used to sign in"}.`;
    await updatePushStatus(message);
    showToast(message);
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      await updatePushStatus("Allow notifications for Lead Relay in your browser settings.");
      showToast("Push permission was not approved.");
      return;
    }
    const config = await appApiRequest("/api/public-config");
    if (!config.pushEnabled || !config.vapidPublicKey) {
      showToast("Push is not turned on in Vercel yet.");
      return;
    }
    if (!config.cloudSaveEnabled) {
      showToast("Push cannot save yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy.");
      return;
    }
    const registration = await pushRegistrationReady();
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.vapidPublicKey),
      });
    }
    const result = await authenticatedAppApiRequest("/api/push-subscription", {
      method: "POST",
      body: JSON.stringify({ owner: myOwner, subscription: subscription.toJSON() }),
    });
    verifiedPushOwner = result.owner;
    await updatePushStatus();
    showToast(`Push alerts connected for ${result.owner || myOwner} on this device. Now send a test push.`);
  } catch (error) {
    await updatePushStatus(error.message);
    showToast(`Push setup failed: ${error.message}`);
  }
}

async function disconnectDevicePush() {
  const button = document.querySelector("#disconnectPushButton");
  button.disabled = true;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription) {
      await subscription.unsubscribe();
      verifiedPushOwner = "";
      if (cloudSession?.access_token) {
        await authenticatedAppApiRequest("/api/push-subscription", {
          method: "POST",
          body: JSON.stringify({ disconnect: true, subscription: { endpoint: subscription.endpoint } }),
        });
      }
    }
    await updatePushStatus();
    showToast("Push alerts disconnected on this device.");
  } catch (error) {
    await updatePushStatus(error.message);
    showToast(`Push disconnect needs attention: ${error.message}`);
  } finally {
    button.disabled = false;
  }
}

async function updatePushStatus(problem = "") {
  const status = document.querySelector("#pushStatus");
  if (!status) return;
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    status.textContent = "Push is not supported by this browser.";
    status.dataset.state = "error";
    return;
  }
  if (Notification.permission === "denied") {
    status.textContent = "Push is blocked in this phone's notification settings.";
    status.dataset.state = "error";
    return;
  }
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription && !problem && myOwner && verifiedPushOwner === myOwner) {
      status.textContent = `Push connected on this device for ${verifiedPushOwner}.`;
      status.dataset.state = "connected";
    } else {
      status.textContent = problem ? `Push needs attention: ${problem}` : subscription ? "Push account needs verification. Connect or repair push alerts." : "Push is not connected on this device.";
      status.dataset.state = "error";
    }
  } catch (error) {
    status.textContent = problem || error.message;
    status.dataset.state = "error";
  }
}

async function maintainPushRegistration() {
  if (!cloudSession?.access_token || passwordRecoveryMode || !myOwner) return;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || Notification.permission !== "granted") {
    await updatePushStatus();
    return;
  }
  try {
    const config = await appApiRequest("/api/public-config");
    if (!config.pushEnabled || !config.vapidPublicKey) return;
    const registration = await pushRegistrationReady();
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return updatePushStatus();
    const result = await authenticatedAppApiRequest("/api/push-subscription", {
      method: "POST",
      body: JSON.stringify({ owner: myOwner, subscription: subscription.toJSON() }),
    });
    verifiedPushOwner = result.owner;
    await updatePushStatus();
  } catch (error) {
    await updatePushStatus(error.message);
  }
}

async function sendTestPush() {
  if (location.protocol === "file:") {
    showToast("Test push works from the hosted app, not the local file.");
    return;
  }
  if (!myOwner) {
    showToast("Choose who you are in Working as first.");
    return;
  }
  try {
    const result = await authenticatedAppApiRequest("/api/test-push", {
      method: "POST",
      body: JSON.stringify({ owner: myOwner }),
    });
    showToast(`Test push sent to ${result.owner || myOwner}.`);
  } catch (error) {
    showToast(`Test push failed: ${error.message}`);
  }
}

function activeTeam() {
  return team.filter((member) => ROUTING_STATUSES.includes(teamMemberStatus(member)));
}

function broadcastLead(lead) {
  const recipients = settings.notifyAll ? activeTeam() : activeTeam().slice(0, 1);
  const names = recipients.map((member) => member.name).join(", ") || "no active team members";
  const message = settings.notificationTemplate
    .replaceAll("{source}", lead.source)
    .replaceAll("{name}", lead.name)
    .replaceAll("{type}", lead.type)
    .replaceAll("{property}", lead.property || "No property")
    .replaceAll("{id}", lead.id);
  addActivity(lead, `Simulated email/push alert sent to ${names}: ${message}`);
}

function addActivity(lead, text) {
  lead.activity = Array.isArray(lead.activity) ? lead.activity : [];
  lead.activity.unshift({ at: new Date().toISOString(), text });
  lead.updatedAt = new Date().toISOString();
}

function isHistoricalFiveStreetLead(lead) {
  return Boolean(lead?.importCategory)
    || (Array.isArray(lead?.activity) && lead.activity.some((entry) => /Imported from FiveStreet CSV/i.test(String(entry?.text || ""))));
}

function isOldUnclaimedLead(lead) {
  return lead.status === "new" && isHistoricalFiveStreetLead(lead);
}

function isNewUnclaimedLead(lead) {
  return lead.status === "new" && !isHistoricalFiveStreetLead(lead);
}

function forewarnBadge(lead) {
  const status = ["pass", "fail"].includes(lead.forewarnStatus) ? lead.forewarnStatus : "notChecked";
  if (status === "notChecked") return "";
  return `<span class="forewarn-badge forewarn-${status}">Forewarn ${status === "pass" ? "Pass" : "Fail"}</span>`;
}

function leadCard(lead, compact = false) {
  const assigned = lead.assignedTo ? `Assigned to ${escapeHtml(lead.assignedTo)}` : "Available to claim";
  const temperature = lead.urgency || "Warm";
  const latestNote = Array.isArray(lead.notes) && lead.notes.length ? lead.notes[0] : null;
  return `
    <article class="lead-card ${temperature.toLowerCase()} status-${lead.status} ${isNewUnclaimedLead(lead) ? "new-unclaimed" : ""} ${lead.status === "new" ? "" : "claimed"}" data-open-lead="${lead.id}">
      <div class="lead-main">
        <div>
          <div class="lead-name-with-counter"><button class="lead-name-button" type="button" data-edit-lead="${escapeAttr(lead.id)}">${escapeHtml(lead.name)}</button>${contactAttemptBadge(lead)}</div>
          <span>${escapeHtml(lead.source || "Lead")}${lead.property ? ` - ${escapeHtml(lead.property)}` : ""}</span>
          <span class="last-contact-attempt">${escapeHtml(lastContactAttemptLabel(lead))}</span>
        </div>
        <div class="lead-badges">
          <span class="temperature-pill temperature-${temperature.toLowerCase()}">${escapeHtml(temperature)}</span>
          <span class="status-pill">${statusLabel(lead.status)}</span>
          ${lead.funnel && lead.funnel !== "none" && FUNNELS[lead.funnel] ? `<span>${escapeHtml(FUNNELS[lead.funnel].label)}${lead.funnelPaused ? " · Paused" : ""}</span>` : ""}
          ${forewarnBadge(lead)}
        </div>
      </div>
      ${latestNote ? `
        <div class="lead-sticky-note" title="${escapeAttr(latestNote.text || "")}">
          <span>Note</span>
          <p>${escapeHtml(latestNote.text || "")}</p>
        </div>
      ` : ""}
      ${compact ? "" : `
        <div class="lead-meta">
          <span>${escapeHtml(lead.type)}</span>
          <span>${escapeHtml(lead.urgency)}</span>
          <span>${leadAge(lead.createdAt)}</span>
          <span>${assigned}</span>
        </div>
      `}
      <div class="lead-actions">
        ${lead.status === "new" ? claimButtons(lead) : ""}
        <button class="contact-attempt-button" type="button" data-attempt-lead="${lead.id}" data-attempt-type="Contact">+ Add contact attempt</button>
        ${compact ? "" : `
          <button class="ghost-button" type="button" data-response-lead="${lead.id}" data-response="attempted">Attempted</button>
          <button class="ghost-button" type="button" data-response-lead="${lead.id}" data-response="noContact">No contact</button>
          <button class="ghost-button" type="button" data-status-lead="${lead.id}" data-status="contacted">Contacted</button>
          <button class="ghost-button" type="button" data-status-lead="${lead.id}" data-status="appointment">Appointment</button>
          <button class="ghost-button" type="button" data-status-lead="${lead.id}" data-status="nurture">Nurture</button>
          <button class="ghost-button" type="button" data-response-lead="${lead.id}" data-response="doNotContact">Archive DNC</button>
        `}
      </div>
    </article>
  `;
}

function claimButtons(lead) {
  const pending = pendingLeadClaims.has(String(lead.id));
  if (!canManageAll()) {
    const member = team.find((entry) => entry.name === myOwner);
    return member ? `<button class="primary-button claim-button${pending ? " claiming" : ""}" type="button" data-claim-lead="${lead.id}" data-member="${member.id}" ${pending ? "disabled" : ""}>${pending ? "Claiming…" : "Claim lead"}</button>` : "";
  }
  const members = activeTeam();
  if (!members.length) return `<button class="ghost-button" type="button" disabled>No active agents</button>`;
  return members.map((member) => `
    <button class="primary-button" type="button" data-claim-lead="${lead.id}" data-member="${member.id}">Claim: ${escapeHtml(member.name)}</button>
  `).join("");
}

function metricCard(label, value, helper, accent = "teal", inboxTarget = "") {
  const tag = inboxTarget ? "button" : "article";
  const action = inboxTarget ? ` type="button" data-view="inbox" data-inbox-view-link="${escapeAttr(inboxTarget)}" aria-label="Open ${escapeAttr(label)} leads"` : "";
  return `
    <${tag} class="metric-card metric-${accent}${inboxTarget ? " metric-card-clickable" : ""}"${action}>
      <span>${label}</span>
      <strong>${value}</strong>
      <span>${helper}</span>
    </${tag}>
  `;
}

function renderMetrics() {
  const scope = visibleLeads();
  const unclaimed = scope.filter(isNewUnclaimedLead).length;
  const oldUnclaimed = scope.filter(isOldUnclaimedLead).length;
  const claimed = scope.filter((lead) => !["new", "closed", "converted", "lost", "doNotContact", "archived"].includes(lead.status)).length;
  const appointments = scope.filter((lead) => lead.status === "appointment").length;
  const hot = scope.filter((lead) => lead.urgency === "Hot" && lead.status !== "closed").length;
  const converted = scope.filter((lead) => lead.status === "converted").length;
  document.querySelector("#metricsGrid").innerHTML = [
    metricCard("Unclaimed", unclaimed, "New leads needing response · Tap to open", "rose", "attention"),
    metricCard("Old unclaimed", oldUnclaimed, "FiveStreet history", "gold"),
    metricCard("Claimed active", claimed, "Being worked", "teal"),
    metricCard("Appointments", appointments, "Set from leads", "green"),
    metricCard("Hot leads", hot, "High priority", "gold"),
    metricCard("Converted", converted, "Became clients", "blue"),
  ].join("");
}

let followUpWeekOffset = 0;

function renderFollowUpCalendar(scope = visibleLeads()) {
  const start = new Date();
  start.setHours(12, 0, 0, 0);
  const today = localCalendarDate(start);
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 + followUpWeekOffset * 7);
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
  const tasks = scope.filter((lead) => lead.nextFollowUpDate
    && (canManageAll() || lead.assignedTo === myOwner)
    && !["archived", "doNotContact", "closed", "lost", "converted"].includes(lead.status));
  const taskButton = (lead) => `<button class="ghost-button" type="button" data-edit-lead="${escapeAttr(lead.id)}">${escapeHtml(lead.name)}${canManageAll() && lead.assignedTo ? `<small>${escapeHtml(lead.assignedTo)}</small>` : ""}</button>`;
  const overdue = followUpWeekOffset === 0 ? tasks.filter((lead) => lead.nextFollowUpDate < today).sort((a, b) => a.nextFollowUpDate.localeCompare(b.nextFollowUpDate)) : [];
  const shortDate = (day) => day.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  document.querySelector("#followUpWeekLabel").textContent = `${shortDate(days[0])} – ${shortDate(days[6])}, ${days[6].getFullYear()}`;
  document.querySelector("#followUpCalendar").innerHTML = `
    <div class="follow-up-week">${days.map((day) => {
      const key = localCalendarDate(day);
      const due = tasks.filter((lead) => lead.nextFollowUpDate === key);
      return `<div class="follow-up-day"${key === today ? ' aria-current="date"' : ""}><strong>${day.toLocaleDateString(undefined, { weekday: "short" })} ${shortDate(day)}</strong>${due.map(taskButton).join("") || "<small>No follow-ups</small>"}</div>`;
    }).join("")}</div>
    ${overdue.length ? `<details class="overdue-follow-ups"><summary>${overdue.length} overdue follow-up${overdue.length === 1 ? "" : "s"}</summary>${overdue.map((lead) => `<div><small>${escapeHtml(dateOnlyLabel(lead.nextFollowUpDate))}</small>${taskButton(lead)}</div>`).join("")}</details>` : ""}`;
}

function localCalendarDate(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((value) => String(value).padStart(2, "0")).join("-");
}

function dashboardLeadRow(lead, showClaim = false) {
  const urgency = String(lead.urgency || "Warm").toLowerCase();
  const priority = ["hot", "warm", "cold", "nurture"].includes(urgency) ? urgency : "warm";
  return `<article class="dashboard-lead-row priority-${priority}">
    <button class="dashboard-lead-open" type="button" data-edit-lead="${escapeAttr(lead.id)}">
      <span><strong>${escapeHtml(lead.name)}</strong>${contactAttemptBadge(lead)}<small>${escapeHtml(lead.property || lead.source || "")}</small></span>
      <span class="dashboard-lead-stage">${escapeHtml(statusLabel(lead.status))}${lead.funnel && lead.funnel !== "none" && FUNNELS[lead.funnel] ? `<small>${escapeHtml(FUNNELS[lead.funnel].label)}</small>` : ""}</span>
    </button>
    ${showClaim && lead.status === "new" ? (canManageAll() ? `<details class="dashboard-claim-options"><summary>Assign</summary><div class="lead-actions">${claimButtons(lead)}</div></details>` : `<div class="lead-actions dashboard-claim-options">${claimButtons(lead)}</div>`) : ""}
  </article>`;
}

function renderDashboard() {
  const scope = visibleLeads();
  renderDuplicateDashboardAlert();
  renderFollowUpCalendar(scope);
  const completionAlerts = scope
    .filter((lead) => lead.funnelCompletedAt && !lead.funnelCompletionAcknowledged && (canManageAll() || lead.assignedTo === myOwner))
    .sort((a, b) => new Date(b.funnelCompletedAt) - new Date(a.funnelCompletedAt));
  const unclaimed = scope.filter(isNewUnclaimedLead).sort(sortHotToCold);
  const claimed = scope.filter((lead) => !["new", "closed", "converted", "lost", "doNotContact", "archived"].includes(lead.status)).sort(sortHotToCold);
  const recentCutoff = Date.now() - (7 * 24 * 60 * 60 * 1000);
  const recent = scope
    .filter((lead) => !["archived", "doNotContact"].includes(lead.status) && Number.isFinite(new Date(lead.createdAt).getTime()) && new Date(lead.createdAt).getTime() >= recentCutoff)
    .sort(sortNewest);
  document.querySelector("#unclaimedCount").textContent = unclaimed.length;
  document.querySelector("#claimedCount").textContent = claimed.length;
  document.querySelector("#recentLeadCount").textContent = recent.length;
  document.querySelector("#funnelCompletionAlerts").innerHTML = completionAlerts.length ? `
    <article class="panel funnel-completion-panel">
      <div class="panel-header"><div><span class="eyebrow">Action needed</span><h2>Email sequences completed</h2><p>Review these leads and choose the next step.</p></div><span class="count-pill">${completionAlerts.length}</span></div>
      <div class="funnel-completion-list">
        ${completionAlerts.map((lead) => `<div class="funnel-completion-row">
          <div><strong>${escapeHtml(lead.name)}</strong><span>${escapeHtml(lead.funnelCompletionLabel || "Email funnel")} · ${escapeHtml(lead.funnelCompletionNext || "Review next step")}</span></div>
          <div class="setup-actions"><button class="primary-button small-button" type="button" data-edit-lead="${lead.id}">Review lead</button><button class="ghost-button small-button" type="button" data-ack-funnel="${lead.id}">Mark reviewed</button></div>
        </div>`).join("")}
      </div>
    </article>` : "";
  const dashboardList = (items, view, emptyText) => items.length
    ? [
      ...items.slice(0, 20).map((lead) => dashboardLeadRow(lead, view === "attention")),
      items.length > 20 ? `<button class="dashboard-view-all ghost-button" type="button" data-view="inbox" data-inbox-view-link="${view}">View all ${items.length}</button>` : "",
    ].join("")
    : emptyState(emptyText);
  document.querySelector("#unclaimedLeads").innerHTML = dashboardList(unclaimed, "attention", "No new unclaimed leads.");
  document.querySelector("#claimedLeads").innerHTML = dashboardList(claimed, "active", "No claimed leads yet.");
  document.querySelector("#recentLeads").innerHTML = recent.length
    ? [
      ...recent.slice(0, 20).map((lead) => dashboardLeadRow(lead)),
      recent.length > 20 ? `<button class="dashboard-view-all ghost-button" type="button" data-view="inbox" data-inbox-view-link="active">View all active leads</button>` : "",
    ].join("")
    : emptyState("No leads received in the last 7 days.");
}

function acknowledgeFunnelCompletion(leadId) {
  const lead = leads.find((entry) => String(entry.id) === String(leadId));
  if (!lead) return;
  lead.funnelCompletionAcknowledged = true;
  addActivity(lead, `${lead.funnelCompletionLabel || "Email funnel"} completion reviewed by ${myOwner || "team member"}.`);
  saveAndSync();
  renderDashboard();
  showToast("Funnel completion marked reviewed.", "success");
}

function sortNewest(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt);
}

function urgencyRank(lead) {
  const urgency = String(lead.urgency || "Warm").toLowerCase();
  if (urgency === "hot") return 0;
  if (urgency === "warm") return 1;
  return 2;
}

function sortHotToCold(a, b) {
  return urgencyRank(a) - urgencyRank(b) || sortNewest(a, b);
}

function filteredLeads() {
  const term = searchTerm.trim().toLowerCase();
  return visibleLeads().filter((lead) => {
    const finalStatuses = ["closed", "converted", "lost"];
    const archiveStatuses = ["archived", "doNotContact"];
    const isDue = lead.nextFollowUpDate && lead.nextFollowUpDate <= dateKey();
    const isOldUnclaimed = isOldUnclaimedLead(lead);
    const matchesView = inboxView === "attention"
      ? isNewUnclaimedLead(lead) || (isDue && lead.status !== "new" && !finalStatuses.includes(lead.status) && !archiveStatuses.includes(lead.status))
      : inboxView === "oldUnclaimed"
      ? isOldUnclaimed
      : inboxView === "closed"
      ? finalStatuses.includes(lead.status)
      : inboxView === "archive"
      ? archiveStatuses.includes(lead.status)
      : !finalStatuses.includes(lead.status) && !archiveStatuses.includes(lead.status) && !isOldUnclaimed;
    const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
    const matchesOwner = ownerFilter === "all" || String(lead.assignedTo || "") === ownerFilter;
    const haystack = [lead.name, lead.source, lead.type, lead.phone, lead.email, lead.property, lead.price, lead.message, lead.assignedTo, lead.previousOwner]
      .join(" ")
      .toLowerCase();
    return matchesView && matchesStatus && matchesOwner && haystack.includes(term);
  }).sort(sortNewest);
}

function inboxLeadRow(lead) {
  const quickClaim = lead.status === "new" && !canManageAll() ? claimButtons(lead) : "";
  const selectable = lead.status === "new";
  return `
    <article class="inbox-lead-row${quickClaim ? " has-quick-claim" : ""}">
      ${selectable ? `<label class="lead-select-box" title="Select ${escapeAttr(lead.name)}"><input type="checkbox" data-select-lead="${lead.id}" ${selectedLeadIds.has(String(lead.id)) ? "checked" : ""} /><span class="sr-only">Select ${escapeHtml(lead.name)}</span></label>` : ""}
      <button class="inbox-lead-open" type="button" data-edit-lead="${lead.id}">
        <span class="inbox-lead-name"><span class="lead-name-with-counter"><strong>${escapeHtml(lead.name)}</strong>${contactAttemptBadge(lead)}</span><small>${escapeHtml(lastContactAttemptLabel(lead))}</small></span>
        <span><span class="status-pill">${statusLabel(lead.status)}</span></span>
        <span>${escapeHtml(lead.assignedTo || "Unassigned")}</span>
        <span>${lead.createdAt ? dateOnlyLabel(String(lead.createdAt).slice(0, 10)) : "No date"}</span>
        <span class="inbox-property"><strong>${escapeHtml(lead.property || "No property")}</strong><small>${escapeHtml(lead.source || "Lead")} · ${escapeHtml(lead.urgency || "Warm")}</small></span>
      </button>
      ${quickClaim ? `<div class="inbox-quick-claim">${quickClaim}</div>` : ""}
    </article>
  `;
}

function renderInbox() {
  const rows = filteredLeads();
  const totalPages = Math.max(1, Math.ceil(rows.length / INBOX_PAGE_SIZE));
  inboxPage = Math.min(Math.max(1, inboxPage), totalPages);
  const start = (inboxPage - 1) * INBOX_PAGE_SIZE;
  const pageRows = rows.slice(start, start + INBOX_PAGE_SIZE);
  document.querySelector("#leadTable").innerHTML = pageRows.length ? pageRows.map(inboxLeadRow).join("") : emptyState(inboxView === "archive" ? "No archived leads match this search." : "No leads match this view.");
  document.querySelector("#inboxPagination").innerHTML = rows.length ? `
    <span>Showing ${start + 1}-${Math.min(start + INBOX_PAGE_SIZE, rows.length)} of ${rows.length}</span>
    <div>
      <button class="ghost-button" type="button" data-inbox-page="${inboxPage - 1}" ${inboxPage === 1 ? "disabled" : ""}>Previous</button>
      <span>Page ${inboxPage} of ${totalPages}</span>
      <button class="ghost-button" type="button" data-inbox-page="${inboxPage + 1}" ${inboxPage === totalPages ? "disabled" : ""}>Next</button>
    </div>
  ` : "";
  document.querySelectorAll("[data-inbox-view]").forEach((button) => button.classList.toggle("active", button.dataset.inboxView === inboxView));
  const visibleUnclaimedIds = pageRows.filter((lead) => lead.status === "new").map((lead) => String(lead.id));
  const selectedVisible = visibleUnclaimedIds.filter((id) => selectedLeadIds.has(id)).length;
  const bar = document.querySelector("#bulkClaimBar");
  bar.classList.toggle("hidden", !visibleUnclaimedIds.length || ["closed", "archive"].includes(inboxView));
  document.querySelector("#selectedLeadCount").textContent = `${selectedLeadIds.size} selected`;
  document.querySelector("#claimSelectedLeadsButton").disabled = selectedLeadIds.size === 0;
  const selectAll = document.querySelector("#selectVisibleUnclaimed");
  selectAll.checked = Boolean(visibleUnclaimedIds.length) && selectedVisible === visibleUnclaimedIds.length;
  selectAll.indeterminate = selectedVisible > 0 && selectedVisible < visibleUnclaimedIds.length;
  selectAll.dataset.visibleLeadIds = visibleUnclaimedIds.join(",");
}

function renderTeam() {
  document.querySelector("#teamGrid").innerHTML = team.map((member) => `
    <article class="team-card ${ROUTING_STATUSES.includes(teamMemberStatus(member)) ? "" : "paused"}">
      <strong>${escapeHtml(member.name)}</strong>
      <span>${escapeHtml(member.phone || "No phone")}</span>
      <span>${escapeHtml(member.email || "No email")}</span>
      <span>${escapeHtml(teamMemberStatus(member))}</span>
      <span>${escapeHtml(member.accessRole || "Team member")}</span>
      <span>${escapeHtml(member.inviteStatus || "Not invited")}</span>
      <div class="lead-actions">
        <button class="ghost-button" type="button" data-edit-team="${member.id}">Edit</button>
        <button class="ghost-button" type="button" data-invite-team="${member.id}">Prepare invite email</button>
        <button class="ghost-button" type="button" data-download-owner="${escapeHtml(member.name)}">Download leads</button>
      </div>
    </article>
  `).join("");
}

function renderOwnerControls() {
  document.querySelector("#ownerFilter").innerHTML = ownerFilterOptions(ownerFilter);
  document.querySelector("#downloadOwnerSelect").innerHTML = ownerOptions(team[0]?.name || "", false);
  myOwner = team.some((member) => member.name === myOwner) ? myOwner : team[0]?.name || "";
  document.querySelector("#myOwnerSelect").innerHTML = ownerOptions(myOwner, false);
  const workflowSelect = document.querySelector("#workflowOwnerSelect");
  workflowOwner = team.some((member) => member.name === workflowOwner) ? workflowOwner : team[0]?.name || "";
  workflowSelect.innerHTML = ownerOptions(workflowOwner, false);
  const leadOwnerSelect = document.querySelector("#leadOwnerSelect");
  const selectedLeadOwner = leadOwnerSelect.value;
  leadOwnerSelect.innerHTML = ownerOptions(selectedLeadOwner, true);
  leadOwnerSelect.value = team.some((member) => member.name === selectedLeadOwner) ? selectedLeadOwner : "";
  const csvImportOwner = document.querySelector("#csvImportOwner");
  const selectedImportOwner = csvImportOwner.value;
  csvImportOwner.innerHTML = [
    '<option value="">Use the owner in each CSV row</option>',
    ...team.map((member) => `<option value="${escapeAttr(member.name)}">Assign every imported lead to ${escapeHtml(member.name)}</option>`),
  ].join("");
  csvImportOwner.value = team.some((member) => member.name === selectedImportOwner) ? selectedImportOwner : "";
}

function leadRank(lead) {
  if (lead.status === "converted") return 6;
  if (lead.status === "consultation") return 5;
  if (lead.status === "appointment") return 4;
  if (lead.status === "contacted") return 3;
  if (lead.status === "attempted") return 2;
  if (lead.urgency === "Hot") return 0;
  if (lead.urgency === "Warm") return 1;
  return 7;
}

function pipelineGroupKey(lead) {
  if (lead.status === "archived") return "doNotContact";
  if (lead.status === "converted") return "converted";
  if (lead.status === "consultation") return "consultation";
  if (lead.status === "appointment") return "appointment";
  if (lead.status === "contacted") return "contacted";
  if (lead.status === "noContact") return "noContact";
  if (lead.status === "attempted") return "attempted";
  if (lead.urgency === "Hot") return "hot";
  if (lead.urgency === "Warm") return "warm";
  return "nurture";
}

function ownerLeads(owner) {
  return leads
    .filter((lead) => lead.assignedTo === owner && !["closed", "lost", "doNotContact", "archived"].includes(lead.status))
    .sort((a, b) => leadRank(a) - leadRank(b) || sortNewest(a, b));
}

function dailyWorkflowLeads(owner) {
  const today = dateKey();
  return ownerLeads(owner)
    .filter((lead) => !lead.nextFollowUpDate || lead.nextFollowUpDate <= today || lead.status === "new")
    .sort((a, b) => (a.nextFollowUpDate || "0000-00-00").localeCompare(b.nextFollowUpDate || "0000-00-00") || leadRank(a) - leadRank(b));
}

function workflowLeadCard(lead) {
  return `
    <article class="workflow-task status-${lead.status} ${lead.urgency.toLowerCase()}" data-open-lead="${lead.id}">
      <div class="workflow-task-main">
        <strong>${escapeHtml(lead.name)}</strong>
        <span>${escapeHtml(lead.source || "Lead")} · ${escapeHtml(taskReason(lead))}</span>
        <em>${Number(lead.contactAttempts || 0)} attempts · ${escapeHtml(statusLabel(lead.status))}</em>
      </div>
      <div class="workflow-task-actions">
        <button type="button" data-attempt-lead="${lead.id}" data-attempt-type="Call">Call</button>
        <button type="button" data-attempt-lead="${lead.id}" data-attempt-type="Text">Text</button>
        <button type="button" data-attempt-lead="${lead.id}" data-attempt-type="Email">Email</button>
        <button type="button" data-response-lead="${lead.id}" data-response="contacted">Contacted</button>
        <button type="button" data-followup-lead="${lead.id}" data-days="1">Tomorrow</button>
        <button type="button" data-followup-lead="${lead.id}" data-days="7">Next week</button>
      </div>
    </article>
  `;
}

function miniLeadTile(lead) {
  return `
    <article class="lead-mini-tile status-${lead.status} ${lead.urgency.toLowerCase()}" data-open-lead="${lead.id}" title="${escapeAttr(statusLabel(lead.status))}${lead.source ? ` - ${escapeAttr(lead.source)}` : ""}">
      <span class="lead-name-with-counter"><strong>${escapeHtml(lead.name)}</strong>${contactAttemptBadge(lead)}</span>
      <small>${escapeHtml(lastContactAttemptLabel(lead))}</small>
    </article>
  `;
}

function renderWorkflow() {
  const owner = workflowOwner || team[0]?.name || "";
  const daily = dailyWorkflowLeads(owner);
  document.querySelector("#dailyWorkflowCount").textContent = daily.length;
  document.querySelector("#dailyWorkflowList").innerHTML = daily.length ? daily.map(workflowLeadCard).join("") : emptyState("No contacts due for this owner.");
  document.querySelector("#ownerPipeline").innerHTML = PIPELINE_GROUPS.map((group) => {
    const groupLeads = ownerLeads(owner).filter((lead) => pipelineGroupKey(lead) === group.key);
    return `
      <section class="pipeline-column-card">
        <div class="section-title">
          <h3>${group.label}</h3>
          <span>${groupLeads.length}</span>
        </div>
        <div class="lead-list compact">
          ${groupLeads.length ? groupLeads.map((lead) => leadCard(lead, true)).join("") : emptyState("None")}
        </div>
      </section>
    `;
  }).join("");
}

function renderLeadBucket(listId, countId, items, emptyText) {
  document.querySelector(`#${countId}`).textContent = items.length;
  document.querySelector(`#${listId}`).innerHTML = items.length ? items.map(miniLeadTile).join("") : emptyState(emptyText);
}

function hotTasksFor(owner) {
  const today = dateKey();
  return ownerLeads(owner)
    .filter((lead) => (
      !lead.nextFollowUpDate ||
      lead.nextFollowUpDate <= today ||
      (lead.urgency === "Hot" && !madeContact(lead))
    ))
    .sort((a, b) => (a.nextFollowUpDate || "0000-00-00").localeCompare(b.nextFollowUpDate || "0000-00-00") || leadRank(a) - leadRank(b));
}

function taskReason(lead) {
  const today = dateKey();
  if (!lead.nextFollowUpDate) return "Needs follow-up date";
  if (lead.nextFollowUpDate < today) return `Overdue ${dateOnlyLabel(lead.nextFollowUpDate)}`;
  if (lead.nextFollowUpDate === today) return "Due today";
  if (lead.urgency === "Hot" && !madeContact(lead)) return "Hot lead";
  return statusLabel(lead.status);
}

function renderHotTasks() {
  const tasks = hotTasksFor(myOwner);
  document.querySelector("#hotTaskCount").textContent = tasks.length;
  document.querySelector("#hotTaskList").innerHTML = tasks.length ? tasks.map((lead) => `
    <article class="hot-task status-${lead.status}" data-open-lead="${lead.id}">
      <strong>${escapeHtml(lead.name)}</strong>
      <span>${escapeHtml(taskReason(lead))}</span>
    </article>
  `).join("") : emptyState("No hot tasks right now.");
}

function renderMyLeads() {
  const mine = ownerLeads(myOwner);
  const isNurture = (lead) => lead.status === "nurture" || lead.urgency === "Nurture";
  const nurture = mine.filter(isNurture);
  const active = mine.filter((lead) => !isNurture(lead));
  const newOrClaimed = active.filter((lead) => ["new", "claimed"].includes(lead.status));
  const attempted = active.filter((lead) => ["attempted", "noContact"].includes(lead.status));
  const contacted = active.filter((lead) => lead.status === "contacted");
  const appointment = active.filter((lead) => ["appointment", "consultation"].includes(lead.status));

  renderLeadBucket("myDueLeads", "myDueCount", newOrClaimed, "No new or claimed leads.");
  renderLeadBucket("myNewLeads", "myNewCount", attempted, "No attempted leads.");
  renderLeadBucket("myHotLeads", "myHotCount", contacted, "No contacted leads.");
  renderLeadBucket("myContactedLeads", "myContactedCount", appointment, "No appointments yet.");
  renderLeadBucket("myNurtureLeads", "myNurtureCount", nurture, "No nurture leads.");
  renderHotTasks();
}

function countBy(items, getKey) {
  return items.reduce((totals, item) => {
    const key = getKey(item) || "Unassigned";
    totals[key] = (totals[key] || 0) + 1;
    return totals;
  }, {});
}

function weeklyCheckInLeads() {
  const today = dateKey();
  const end = weekEndKey();
  return visibleLeads()
    .filter((lead) => !["closed", "converted", "lost", "doNotContact", "archived"].includes(lead.status))
    .filter((lead) => !lead.nextFollowUpDate || lead.nextFollowUpDate <= end)
    .sort((a, b) => (a.nextFollowUpDate || "0000-00-00").localeCompare(b.nextFollowUpDate || "0000-00-00") || leadRank(a) - leadRank(b))
    .map((lead) => ({
      ...lead,
      checkInStatus: !lead.nextFollowUpDate ? "Needs follow-up date" : lead.nextFollowUpDate < today ? "Overdue" : "Due this week",
    }));
}

function statRows(title, totals) {
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return `
    <article class="report-card">
      <h3>${title}</h3>
      ${entries.length ? entries.map(([label, value]) => `
        <div class="stat-row">
          <span>${escapeHtml(label)}</span>
          <strong>${value}</strong>
        </div>
      `).join("") : `<div class="empty-state">No data</div>`}
    </article>
  `;
}

function chartColor(index) {
  return ["#123849", "#d9a441", "#20bfd4", "#e5487b", "#6c7a89", "#7fb069", "#9a6dd7", "#f28c38"][index % 8];
}

function donutChart(title, totals) {
  const entries = Object.entries(totals).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  let cursor = 0;
  const segments = entries.map(([, value], index) => {
    const start = cursor;
    const size = total ? (value / total) * 100 : 0;
    cursor += size;
    return `${chartColor(index)} ${start}% ${cursor}%`;
  }).join(", ");
  return `
    <article class="report-card chart-card">
      <h3>${title}</h3>
      ${total ? `
        <div class="donut-wrap">
          <div class="donut-chart" style="background: conic-gradient(${segments});">
            <span>${total}</span>
          </div>
          <div class="chart-legend">
            ${entries.map(([label, value], index) => `
              <div class="legend-row">
                <i style="background:${chartColor(index)}"></i>
                <span>${escapeHtml(label)}</span>
                <strong>${value}</strong>
              </div>
            `).join("")}
          </div>
        </div>
      ` : `<div class="empty-state">No chart data</div>`}
    </article>
  `;
}

function barChart(title, rows, valueKey = "total") {
  const max = Math.max(1, ...rows.map((row) => row[valueKey] || 0));
  return `
    <article class="report-card wide-report-card">
      <h3>${title}</h3>
      ${rows.length ? rows.map((row, index) => `
        <div class="bar-row">
          <span>${escapeHtml(row.owner || row.label)}</span>
          <div class="bar-track">
            <i style="width:${Math.max(4, ((row[valueKey] || 0) / max) * 100)}%; background:${chartColor(index)}"></i>
          </div>
          <strong>${row[valueKey] || 0}</strong>
        </div>
      `).join("") : `<div class="empty-state">No chart data</div>`}
    </article>
  `;
}

function percentLabel(value, total) {
  if (!total) return "0%";
  return `${Math.round((value / total) * 100)}%`;
}

function reportScope() {
  return visibleLeads().filter((lead) => (canManageAll() || lead.assignedTo === myOwner) && leadInReportRange(lead));
}

function funnelReportProgress(lead) {
  const sequence = FUNNEL_EMAIL_PREVIEWS[lead.funnel];
  const ongoing = lead.funnel === "longTermNurture";
  const sent = Math.max(0, Number(lead.funnelStep) || 0);
  const total = sequence?.emails.length || 0;
  const completed = Boolean(sequence && !ongoing && sent >= total);
  const closed = ["closed", "converted", "lost", "doNotContact", "archived"].includes(lead.status) || lead.emailOptOut;
  const reviewed = Boolean(lead.funnelCompletionAcknowledged);
  const completionIsCurrent = lead.funnelCompletedAt && (!lead.funnelStartedAt || Date.parse(lead.funnelCompletedAt) >= Date.parse(lead.funnelStartedAt));
  const needsReview = !closed && (completed ? !reviewed || !completionIsCurrent : !sequence && Boolean(lead.funnelCompletedAt && !reviewed));
  const state = closed ? "Email stopped" : completed ? "Sequence complete" : !sequence ? "No active sequence" : lead.funnelPaused ? "Paused" : ongoing ? "Ongoing" : "In progress";
  const next = closed ? statusLabel(lead.status) + (lead.emailOptOut ? " · Opted out" : "")
    : needsReview ? "Needs next step"
    : completed ? "Reviewed"
    : lead.funnelPaused ? "Paused"
    : lead.nextAutomatedEmailAt ? `Next email ${dateOnlyLabel(lead.nextAutomatedEmailAt)}` : "No email scheduled";
  return { sent, total: ongoing ? 0 : total, completed, needsReview, state, next };
}

function renderFunnelLeadReport() {
  const ownerSelect = document.querySelector("#funnelReportOwner");
  const master = canManageAll();
  const selected = ownerSelect.options.length ? ownerSelect.value : "all";
  document.querySelector("#funnelReportOwnerControl").classList.toggle("hidden", !master);
  const roster = visibleLeads().filter((lead) => !lead.mergedIntoLeadId
    && (master || lead.assignedTo === myOwner)
    && (FUNNEL_EMAIL_PREVIEWS[lead.funnel] || lead.funnelCompletedAt));
  ownerSelect.innerHTML = ownerFilterOptions(selected);
  if (selected === "") ownerSelect.value = "";
  if (!Array.from(ownerSelect.options).some((option) => option.value === selected)) ownerSelect.value = "all";
  const owner = ownerSelect.value;
  const rows = roster.filter((lead) => !master || owner === "all" || (lead.assignedTo || "") === owner)
    .map((lead) => ({ lead, progress: funnelReportProgress(lead) }))
    .sort((a, b) => Number(b.progress.needsReview) - Number(a.progress.needsReview) || sortNewest(a.lead, b.lead));
  const groups = new Map();
  for (const row of rows) {
    const name = row.lead.assignedTo || "Unassigned";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(row);
  }
  document.querySelector("#funnelLeadReport").innerHTML = rows.length ? `
    <div class="funnel-report-scroll" tabindex="0" role="region" aria-label="Funnel progress by team member"><table class="funnel-report-table">
      <thead><tr><th scope="col">Lead</th><th scope="col">Funnel</th><th scope="col">Emails sent</th><th scope="col">Status / next step</th></tr></thead>
      ${[...groups].sort(([a], [b]) => a.localeCompare(b)).map(([name, ownerRows]) => `<tbody>
      <tr class="funnel-owner-heading"><th scope="rowgroup" colspan="4">${escapeHtml(name)} · ${ownerRows.length} lead${ownerRows.length === 1 ? "" : "s"}</th></tr>
      ${ownerRows.map(({ lead, progress }) => `<tr>
        <th scope="row"><button class="ghost-button small-button" type="button" data-edit-lead="${escapeAttr(lead.id)}">${escapeHtml(lead.name)}</button></th>
        <td>${escapeHtml(FUNNEL_EMAIL_PREVIEWS[lead.funnel]?.label || "No active funnel")}</td>
        <td>${progress.sent}${progress.total ? ` of ${progress.total}` : " in this funnel"}${lead.funnel === "longTermNurture" && lead.funnelCompletionLabel === "New Lead — No Response" ? "<small>4 in prior No Response</small>" : ""}</td>
        <td><span>${escapeHtml(progress.state)}</span><small class="${progress.needsReview ? "funnel-report-action" : ""}">${escapeHtml(progress.next)}</small></td>
      </tr>`).join("")}</tbody>`).join("")}
    </table></div>` : emptyState("No funnel leads for this selection.");
}

function ownerPerformanceRows(scope) {
  const owners = canManageAll()
    ? team.map((member) => member.name)
    : [myOwner];
  const assignedOwners = [...new Set(scope.map((lead) => lead.assignedTo).filter(Boolean))];
  const rowOwners = [...new Set([...owners, ...assignedOwners])].filter(Boolean);
  return rowOwners.map((owner) => {
    const ownerLeadsForRange = scope.filter((lead) => lead.assignedTo === owner);
    const contacted = ownerLeadsForRange.filter(madeContact).length;
    const noContact = ownerLeadsForRange.filter((lead) => lead.status === "noContact").length;
    const archived = ownerLeadsForRange.filter((lead) => ["doNotContact", "archived"].includes(lead.status)).length;
    const attempts = ownerLeadsForRange.reduce((sum, lead) => sum + (Number(lead.contactAttempts) || 0), 0);
    const attempted = ownerLeadsForRange.filter((lead) => Number(lead.contactAttempts) > 0 || lead.firstAttemptedAt).length;
    return { owner, total: ownerLeadsForRange.length, contacted, noContact, archived, attempts, attempted };
  }).filter((row) => row.total || canManageAll());
}

function ownerPerformanceReport(scope) {
  const rows = ownerPerformanceRows(scope);
  return `
    <article class="report-card wide-report-card">
      <h3>${canManageAll() ? "Team member performance" : "My lead performance"}</h3>
      ${rows.length ? rows.map((row) => `
        <div class="performance-row">
          <strong>${escapeHtml(row.owner)}</strong>
          <span>${row.total} received</span>
          <span>${row.attempts} attempts across ${row.attempted} leads</span>
          <span>${row.contacted} contacted (${percentLabel(row.contacted, row.total)})</span>
          <span>${row.noContact} no contact</span>
          <span>${row.archived} archived</span>
        </div>
      `).join("") : `<div class="empty-state">No leads in this range.</div>`}
    </article>
  `;
}

function renderReports() {
  const selectedReport = document.querySelector("#reportViewSelect").value;
  document.querySelector("#reportRangeControl").classList.toggle("hidden", selectedReport === "funnels");
  document.querySelectorAll("[data-report-view]").forEach((panel) => {
    panel.classList.toggle("hidden", panel.dataset.reportView !== selectedReport);
  });
  if (selectedReport === "funnels") {
    renderFunnelLeadReport();
    return;
  }
  const rangeSelect = document.querySelector("#reportRangeSelect");
  if (rangeSelect) rangeSelect.value = reportRange;
  const scope = reportScope();
  const active = scope.filter((lead) => !["closed", "converted", "lost", "doNotContact", "archived"].includes(lead.status));
  const weekly = weeklyCheckInLeads();
  const overdue = weekly.filter((lead) => lead.checkInStatus === "Overdue").length;
  const noDate = weekly.filter((lead) => lead.checkInStatus === "Needs follow-up date").length;
  const contacted = scope.filter(madeContact).length;
  const noContact = scope.filter((lead) => lead.status === "noContact").length;
  const archived = scope.filter((lead) => ["doNotContact", "archived"].includes(lead.status)).length;
  document.querySelector("#reportMetrics").innerHTML = [
    metricCard("Leads received", scope.length, reportRangeLabel()),
    metricCard("Made contact", contacted, `${percentLabel(contacted, scope.length)} of received`),
    metricCard("No contact made", noContact, `${percentLabel(noContact, scope.length)} of received`),
    metricCard("Archived", archived, "Saved outside active work"),
    metricCard("Active funnel", active.length, "Open leads"),
    metricCard("Due follow-ups", weekly.length, `${overdue} overdue · ${noDate} no date`),
  ].join("");
  const ownerRows = ownerPerformanceRows(scope);
  document.querySelector("#leadPerformanceReport").innerHTML = [
    donutChart("Lead source mix", countBy(scope, (lead) => lead.source || "Unknown source")),
    donutChart("Contact outcome mix", {
      "Made contact": contacted,
      "No contact made": noContact,
      "Archived": archived,
      "Not worked yet": scope.filter((lead) => ["new", "claimed"].includes(lead.status)).length,
    }),
    barChart(canManageAll() ? "Leads received by team member" : "My leads received", ownerRows),
    ownerPerformanceReport(scope),
    statRows("Lead sources", countBy(scope, (lead) => lead.source || "Unknown source")),
    statRows("Contact outcomes", {
      "Made contact": contacted,
      "No contact made": noContact,
      "Archived": archived,
      "Not worked yet": scope.filter((lead) => ["new", "claimed"].includes(lead.status)).length,
    }),
  ].join("");
  document.querySelector("#weeklyCheckInReport").innerHTML = weekly.length ? weekly.map((lead) => `
    <div class="table-row report-row">
      <strong>${escapeHtml(lead.name)}</strong>
      <span>${escapeHtml(lead.assignedTo || "Unassigned")}</span>
      <span>${escapeHtml(lead.source)} · ${escapeHtml(lead.urgency)}</span>
      <span>${lead.nextFollowUpDate ? dateOnlyLabel(lead.nextFollowUpDate) : "No date"} · ${lead.checkInStatus}</span>
      <button class="ghost-button" type="button" data-edit-lead="${lead.id}">Open</button>
    </div>
  `).join("") : emptyState("No weekly check-ins needed.");
  document.querySelector("#overallStatsReport").innerHTML = [
    statRows("By status", countBy(scope, (lead) => statusLabel(lead.status))),
    statRows("By source", countBy(scope, (lead) => lead.source)),
    statRows("By owner", countBy(scope, (lead) => lead.assignedTo || "Unassigned")),
    statRows("By urgency", countBy(scope, (lead) => lead.urgency)),
  ].join("");
}

function renderSettings() {
  document.querySelector("#notificationTemplate").value = settings.notificationTemplate;
  document.querySelector("#allowReclaim").checked = settings.allowReclaim;
  document.querySelector("#notifyAll").checked = settings.notifyAll;
  document.querySelector("#funnelAutomationEnabled").checked = Boolean(settings.funnelAutomationEnabled);
  document.querySelector("#funnelAutomationState").textContent = settings.funnelAutomationEnabled
    ? "Enabled — enrolled leads will receive emails when their scheduled dates arrive."
    : "Draft mode — no automated lead emails will be sent.";
  renderMySignature();
  renderFunnelEmailPreviews();
}

function renderFunnelEmailPreviews() {
  const container = document.querySelector("#funnelEmailPreviews");
  if (!container) return;
  const member = teamMemberForEmail();
  const signature = member ? `
    <div class="funnel-preview-signature">
      ${member.photoUrl ? `<img src="${escapeAttr(member.photoUrl)}" alt="${escapeAttr(member.name)}" />` : ""}
      <div><strong>${escapeHtml(member.name)}</strong>
      <span>Lisa Naples Team</span>
      ${member.signatureTitle && member.signatureTitle.trim().toLowerCase() !== "lisa naples team" ? `<span>${escapeHtml(member.signatureTitle)}</span>` : ""}
      ${member.signatureCompany && member.signatureCompany.trim().toLowerCase() !== "lisa naples team" ? `<span>${escapeHtml(member.signatureCompany)}</span>` : ""}
      ${member.phone ? `<span>Mobile: ${escapeHtml(member.phone)}</span>` : ""}
      ${member.officePhone ? `<span>Office: ${escapeHtml(member.officePhone)}</span>` : ""}
      ${member.email ? `<span>${escapeHtml(member.email)}</span>` : ""}</div>
    </div>` : `<p class="form-helper">Sign in with a connected team account to preview your personal signature.</p>`;
  container.innerHTML = Object.entries(FUNNEL_EMAIL_PREVIEWS).map(([funnelKey, funnel], funnelIndex) => `
    <details class="funnel-preview-group" ${funnelIndex === 0 ? "open" : ""}>
      <summary>${escapeHtml(funnel.label)} <span>${funnel.emails.length} emails</span></summary>
      <div class="funnel-preview-sequence">
        ${funnel.emails.map((email, index) => {
          const saved = member?.funnelTemplates?.[funnelKey]?.[index] || {};
          const subject = saved.subject || email.subject;
          const body = saved.body || email.body;
          return `
          <article class="funnel-email-preview">
            <div class="funnel-email-preview-heading"><strong>Email ${index + 1}</strong><span>${escapeHtml(funnel.timing[index] || "")}</span></div>
            <label>Subject
              <input type="text" data-funnel-subject="${escapeAttr(funnelKey)}" data-step="${index}" value="${escapeAttr(subject)}" ${member ? "" : "disabled"} />
            </label>
            <label>Message
              <textarea data-funnel-body="${escapeAttr(funnelKey)}" data-step="${index}" ${member ? "" : "disabled"}>${escapeHtml(body)}</textarea>
            </label>
            <div class="setup-actions">
              <button class="ghost-button small-button" type="button" data-copy-funnel="subject">Copy subject</button>
              <button class="ghost-button small-button" type="button" data-copy-funnel="body">Copy message</button>
            </div>
            ${signature}
          </article>`;
        }).join("")}
        <p class="funnel-preview-after"><strong>What happens next:</strong> ${escapeHtml(funnel.after)}</p>
      </div>
    </details>`).join("");
}

function saveFunnelTemplates(event) {
  event.preventDefault();
  const member = teamMemberForEmail();
  if (!member) {
    showToast("Sign in with your team account before editing funnel emails.", "error");
    return;
  }
  const templates = {};
  Object.keys(FUNNEL_EMAIL_PREVIEWS).forEach((funnelKey) => {
    templates[funnelKey] = FUNNEL_EMAIL_PREVIEWS[funnelKey].emails.map((fallback, index) => ({
      subject: String(document.querySelector(`[data-funnel-subject="${funnelKey}"][data-step="${index}"]`)?.value || fallback.subject).trim(),
      body: String(document.querySelector(`[data-funnel-body="${funnelKey}"][data-step="${index}"]`)?.value || fallback.body).trim(),
    }));
  });
  member.funnelTemplates = templates;
  saveAndSync();
  renderFunnelEmailPreviews();
  showToast("Your personal funnel emails were saved.", "success");
}

function resetFunnelTemplates() {
  const member = teamMemberForEmail();
  if (!member) return;
  if (!window.confirm("Restore all of your funnel emails to the approved defaults?")) return;
  member.funnelTemplates = {};
  saveAndSync();
  renderFunnelEmailPreviews();
  showToast("Your funnel emails were restored to the approved defaults.", "success");
}

function renderMySignature() {
  const member = teamMemberForEmail();
  const unavailable = document.querySelector("#mySignatureUnavailable");
  const fields = document.querySelector("#mySignatureFields");
  unavailable.classList.toggle("hidden", Boolean(member));
  fields.classList.toggle("hidden", !member);
  if (!member) return;
  document.querySelector("#mySignatureName").value = member.name || "";
  document.querySelector("#mySignatureEmail").value = member.email || signedInEmail();
  document.querySelector("#mySignaturePhone").value = member.phone || "";
  document.querySelector("#mySignatureOfficePhone").value = member.officePhone || "";
  document.querySelector("#mySignatureTitle").value = member.signatureTitle || "Realtor®";
  document.querySelector("#mySignatureCompany").value = member.signatureCompany || "Berkshire Hathaway HomeServices Homesale Realty";
  document.querySelector("#mySignaturePhotoUrl").value = member.photoUrl || "";
  renderMySignaturePreview();
}

function renderMySignaturePreview() {
  const member = teamMemberForEmail();
  const preview = document.querySelector("#mySignaturePreview");
  if (!member || !preview) return;
  const previewName = String(document.querySelector("#mySignatureName").value || member.name || "").trim();
  const photoUrl = String(document.querySelector("#mySignaturePhotoUrl").value || "").trim();
  const phone = cleanLeadPhone(document.querySelector("#mySignaturePhone").value);
  const officePhone = cleanLeadPhone(document.querySelector("#mySignatureOfficePhone").value);
  const title = String(document.querySelector("#mySignatureTitle").value || "").trim();
  const company = String(document.querySelector("#mySignatureCompany").value || "").trim();
  preview.innerHTML = `
    ${photoUrl ? `<img src="${escapeAttr(photoUrl)}" alt="${escapeAttr(previewName)}" />` : `<span class="signature-photo-placeholder">Photo</span>`}
    <div>
      <strong>${escapeHtml(previewName)}</strong>
      <span>Lisa Naples Team</span>
      ${title && title.toLowerCase() !== "lisa naples team" ? `<span>${escapeHtml(title)}</span>` : ""}
      ${company && company.toLowerCase() !== "lisa naples team" ? `<span>${escapeHtml(company)}</span>` : ""}
      ${phone ? `<span>Mobile: ${escapeHtml(phone)}</span>` : ""}
      ${officePhone ? `<span>Office: ${escapeHtml(officePhone)}</span>` : ""}
      <span>${escapeHtml(member.email || signedInEmail())}</span>
    </div>`;
}

function saveMySignature(event) {
  event.preventDefault();
  const member = teamMemberForEmail();
  if (!member) {
    showToast("Your account is not connected to a team profile yet.");
    return;
  }
  const oldName = member.name;
  const newName = String(document.querySelector("#mySignatureName").value || "").trim();
  if (!newName) {
    showToast("Enter your first and last name before saving.");
    return;
  }
  const duplicateName = team.find((entry) => entry.id !== member.id && String(entry.name || "").trim().toLowerCase() === newName.toLowerCase());
  if (duplicateName) {
    showToast("That name is already used by another team member.");
    return;
  }
  if (oldName !== newName) {
    member.name = newName;
    leads.forEach((lead) => {
      if (lead.assignedTo === oldName) lead.assignedTo = newName;
    });
    pendingOwnerRename = { oldName, newName };
    myOwner = newName;
    localStorage.setItem(MY_OWNER_KEY, myOwner);
  }
  member.phone = cleanLeadPhone(document.querySelector("#mySignaturePhone").value);
  member.officePhone = cleanLeadPhone(document.querySelector("#mySignatureOfficePhone").value);
  member.signatureTitle = String(document.querySelector("#mySignatureTitle").value || "").trim();
  member.signatureCompany = String(document.querySelector("#mySignatureCompany").value || "").trim();
  member.photoUrl = String(document.querySelector("#mySignaturePhotoUrl").value || "").trim();
  saveAndSync();
  renderMySignature();
  showToast(oldName === newName
    ? "Your email signature was saved for future funnel emails."
    : `Your name was updated to ${newName}, including your assigned leads and push profile.`);
}

function renderSyncStatus() {
  const signedIn = Boolean(cloudSession?.access_token) && !sessionNeedsSignIn;
  const pushAvailable = "serviceWorker" in navigator && "PushManager" in window && location.protocol !== "file:";
  const syncLabels = {
    pending: "Auto-save pending",
    saving: "Saving to cloud...",
    saved: "Connected to Supabase • Auto-saved",
    error: sessionNeedsSignIn ? "Session expired • Sign in again" : "Auto-save needs attention",
    idle: "Connected to Supabase",
  };
  const lastSavedText = lastAutoSync ? ` Last saved ${dateTimeLabel(lastAutoSync)}.` : "";
  document.querySelector("#syncStatus").textContent = signedIn ? syncLabels[syncState] || syncLabels.idle : "Local mode";
  document.querySelector("#syncHelper").textContent = passwordRecoveryMode
    ? "Enter and save your new password below."
    : signedIn
    ? `Changes save automatically.${lastSavedText} Other-device claims refresh automatically.`
    : sessionNeedsSignIn
    ? "Your leads are still saved on this device. Sign in again to reconnect and refresh cloud data."
    : "Sign in to share leads and claims with the team.";
  document.querySelector("#authForm").classList.toggle("hidden", signedIn);
  document.querySelector("#passwordResetForm").classList.toggle("hidden", !passwordRecoveryMode);
  document.querySelector("#signOutButton").classList.toggle("hidden", !signedIn || passwordRecoveryMode);
  const refreshButton = document.querySelector("#refreshCloudButton");
  refreshButton.disabled = !signedIn || passwordRecoveryMode || Boolean(cloudRefreshPromise);
  refreshButton.textContent = cloudRefreshPromise ? "Refreshing…" : "Refresh cloud data";
  const signInButton = document.querySelector('#authForm button[type="submit"]');
  signInButton.disabled = authBusy;
  signInButton.textContent = authBusy ? "Signing in…" : "Sign in";
  document.querySelector("#testPushButton").disabled = !pushAvailable || !myOwner;
  const accountPanel = document.querySelector(".sync-panel");
  const accountToggle = document.querySelector("#toggleAccountPanel");
  const canCollapse = signedIn && !passwordRecoveryMode;
  accountPanel.classList.toggle("hidden", canCollapse && !mobileAccountExpanded);
  accountToggle.classList.toggle("hidden", !canCollapse);
  accountToggle.setAttribute("aria-expanded", String(canCollapse && mobileAccountExpanded));
  accountToggle.textContent = mobileAccountExpanded ? "Account ▴" : "Account ▾";
  accountToggle.dataset.syncState = signedIn ? syncState : "";
}

function emptyState(text) {
  return `<div class="empty-state">${text}</div>`;
}

const viewRenderers = {
  dashboard: () => {
    renderMetrics();
    renderDashboard();
  },
  inbox: renderInbox,
  team: () => {
    renderTeam();
    renderDuplicateSearch();
  },
  myLeads: renderMyLeads,
  workflow: renderWorkflow,
  reports: renderReports,
  settings: renderSettings,
};

function renderAll() {
  renderOwnerControls();
  applyAccountAccess();
  viewRenderers[activeView]?.();
  renderSyncStatus();
}

function switchView(view) {
  if (view === "settings") void updatePushStatus();
  activeView = view;
  document.querySelectorAll(".view").forEach((section) => section.classList.toggle("active", section.id === `${view}View`));
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  viewRenderers[view]?.();
}

function fillLeadForm(lead = {}) {
  window.clearTimeout(leadFormAutoSaveTimer);
  const form = document.querySelector("#leadForm");
  form.elements.assignedTo.innerHTML = ownerOptions(lead.assignedTo || "", true);
  form.elements.leadId.value = lead.id || "";
  form.elements.source.value = lead.source || "";
  form.elements.type.value = lead.type || "Buyer";
  form.elements.name.value = lead.name || "";
  form.elements.phone.value = lead.phone || "";
  form.elements.email.value = lead.email || "";
  form.elements.property.value = lead.property || "";
  form.elements.price.value = lead.price || "";
  form.elements.urgency.value = lead.urgency || "Warm";
  form.elements.status.value = lead.status || "new";
  form.elements.assignedTo.value = lead.assignedTo || "";
  form.elements.nextFollowUpDate.value = lead.nextFollowUpDate || "";
  form.elements.firstAttemptedAt.value = lead.firstAttemptedAt || "";
  form.elements.claimedAt.value = lead.claimedAt || "";
  form.elements.firstContactedAt.value = lead.firstContactedAt || "";
  form.elements.appointmentSetAt.value = lead.appointmentSetAt || "";
  form.elements.consultationCompletedAt.value = lead.consultationCompletedAt || "";
  form.elements.convertedAt.value = lead.convertedAt || "";
  form.elements.lostAt.value = lead.lostAt || "";
  form.elements.outcomeNotes.value = lead.outcomeNotes || "";
  form.elements.forewarnStatus.value = ["pass", "fail"].includes(lead.forewarnStatus) ? lead.forewarnStatus : "notChecked";
  form.elements.forewarnNotes.value = lead.forewarnNotes || "";
  form.elements.funnel.value = lead.funnel || "none";
  form.elements.funnelPaused.checked = Boolean(lead.funnelPaused);
  form.elements.emailOptOut.checked = Boolean(lead.emailOptOut);
  form.elements.message.value = lead.message || "";
  document.querySelector("#leadNoteText").value = "";
  renderLeadNotes(lead);
  renderDeliveryHistory(lead);
  document.querySelector("#engagementDraft").value = "";
  document.querySelector("#engagementSubject").value = lead.property ? `Your inquiry about ${lead.property}` : "Your real estate inquiry";
  renderContactAttemptSummary(lead);
  renderDuplicateMergeOptions(lead);
  renderFunnelSummary(lead);
}

function funnelNextDate(funnel, fromDate = new Date()) {
  const days = FUNNELS[funnel]?.delayDays || 0;
  if (!days) return "";
  const next = new Date(fromDate);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

function renderFunnelSummary(lead = {}) {
  const funnel = lead.funnel || "none";
  const label = FUNNELS[funnel]?.label || FUNNELS.none.label;
  const state = lead.emailOptOut
    ? "Email opt-out — automation blocked"
    : lead.funnelPaused
    ? "Paused"
    : funnel === "none"
    ? "Not enrolled"
    : lead.nextAutomatedEmailAt
    ? `Next email planned ${dateTimeLabel(lead.nextAutomatedEmailAt)}`
    : "Waiting to be scheduled";
  document.querySelector("#funnelStatusSummary").textContent = `${label} · ${state}`;
  const history = Array.isArray(lead.automationHistory) ? lead.automationHistory : [];
  document.querySelector("#funnelEmailHistory").innerHTML = history.length
    ? history.map((entry) => `<article class="note-entry"><strong>${dateTimeLabel(entry.at)}</strong><p>${escapeHtml(entry.text)}</p></article>`).join("")
    : emptyState("No automated emails have been sent.");
}

function normalizedLeadName(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function duplicateKeys(lead) {
  const name = normalizedLeadName(lead.name);
  const email = normalizedEmail(lead.email);
  const phone = cleanLeadPhone(lead.phone);
  return [
    name.length >= 5 && !["newlead", "newbuyer", "newseller", "unknown", "unnamed", "emailaddress"].includes(name) ? ["Name", name] : null,
    email ? ["Email", email] : null,
    /^\d{10}$/.test(phone) ? ["Phone", phone] : null,
  ].filter(Boolean);
}

let duplicateSearchStarted = false;
let recentDuplicatesOnly = false;

function activeDuplicateKeys(lead) {
  return duplicateKeys(lead).map(([field, value]) => `${field}: ${value}`);
}

function isRecentDuplicateLead(lead) {
  const received = Date.parse(lead.createdAt);
  const now = Date.now();
  return received >= now - 7 * 24 * 60 * 60 * 1000 && received <= now;
}

function renderDuplicateDashboardAlert() {
  const alert = document.querySelector("#duplicateDashboardAlert");
  alert.innerHTML = "";
  if (!canManageAll()) return;
  const active = leads.filter((lead) => !lead.mergedIntoLeadId && lead.status !== "archived");
  const counts = new Map();
  for (const lead of active) {
    for (const key of activeDuplicateKeys(lead)) counts.set(key, (counts.get(key) || 0) + 1);
  }
  const count = active.filter((lead) => isRecentDuplicateLead(lead) && activeDuplicateKeys(lead).some((key) => counts.get(key) > 1)).length;
  if (count) alert.innerHTML = `
    <article class="panel funnel-completion-panel">
      <div class="panel-header">
        <div><h2>Possible duplicate leads</h2><p>${count} lead${count === 1 ? "" : "s"} received in the last 7 days match${count === 1 ? "es" : ""} another active record.</p></div>
        <button class="primary-button" type="button" id="reviewRecentDuplicates">Review duplicates</button>
      </div>
    </article>`;
}

function renderDuplicateSearch() {
  const results = document.querySelector("#duplicateSearchResults");
  if (!canManageAll() || !duplicateSearchStarted) {
    results.innerHTML = "";
    return;
  }
  const query = document.querySelector("#duplicateSearch").value.trim().toLowerCase();
  const includeArchived = document.querySelector("#includeArchivedDuplicates").checked;
  const groups = new Map();
  for (const lead of leads) {
    if (lead.mergedIntoLeadId || (!includeArchived && lead.status === "archived")) continue;
    for (const [field, value] of duplicateKeys(lead)) {
      const key = `${field}: ${value}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(lead);
    }
  }
  const uniqueGroups = new Map();
  for (const [key, records] of groups) {
    if (records.length < 2) continue;
    if (recentDuplicatesOnly && !records.some(isRecentDuplicateLead)) continue;
    if (query && !records.some((lead) => [lead.name, lead.email, lead.phone, lead.property, lead.assignedTo].some((value) => String(value || "").toLowerCase().includes(query))
      || (/^[\d()+.\s-]+$/.test(query) && cleanLeadPhone(lead.phone).includes(query.replace(/\D/g, ""))))) continue;
    const ids = records.map((lead) => String(lead.id)).sort().join(",");
    if (uniqueGroups.has(ids)) uniqueGroups.get(ids).keys.push(key);
    else uniqueGroups.set(ids, { keys: [key], records });
  }
  const matches = [...uniqueGroups.values()].sort((a, b) => b.keys.length - a.keys.length);
  results.innerHTML = matches.length ? `<p>${matches.length} possible duplicate group${matches.length === 1 ? "" : "s"} to review.</p>` + matches.slice(0, 40).map(({ keys, records }) => `
    <article class="note-entry">
      <strong>${escapeHtml(keys.map((key) => key.split(":")[0]).join(" + "))} match · ${records.length} records</strong>
      ${[...records].sort(sortNewest).map((lead) => `
        <div class="filter-row">
          <button class="ghost-button small-button" type="button" data-edit-lead="${escapeAttr(lead.id)}">Open ${escapeHtml(lead.name)}</button>
          <span>${escapeHtml([lead.assignedTo || "Unassigned", statusLabel(lead.status), lead.property, lead.email, lead.phone, lead.claimedAt ? `Claimed ${dateOnlyLabel(lead.claimedAt)}` : dateOnlyLabel(lead.createdAt)].filter(Boolean).join(" · "))}</span>
          <div class="setup-actions" data-duplicate-row="${escapeAttr(lead.id)}">
            <label>Owner <select data-duplicate-owner>${ownerOptions(lead.assignedTo || "", true)}</select></label>
            ${lead.status !== "archived" ? '<button class="ghost-button small-button" type="button" data-duplicate-action="assign">Save owner</button><button class="ghost-button small-button" type="button" data-duplicate-action="archive">Archive</button>' : ""}
            <button class="ghost-button small-button" type="button" data-duplicate-action="merge">Merge into this record</button>
          </div>
        </div>`).join("")}
    </article>`).join("") + (matches.length > 40 ? "<p>Showing the first 40 groups. Narrow the search to see others.</p>" : "")
    : emptyState("No possible duplicates found.");
}

let duplicateActionPending = false;

async function actOnDuplicate(button) {
  if (!canManageAll() || duplicateActionPending) return;
  const row = button.closest("[data-duplicate-row]");
  const lead = leads.find((entry) => String(entry.id) === row.dataset.duplicateRow);
  if (!lead) return;
  const action = button.dataset.duplicateAction;
  if (action === "merge") {
    openLeadDialog(lead);
    document.querySelector("#duplicateMergeSection").scrollIntoView({ block: "start" });
    document.querySelector("#duplicateLeadSelect").focus({ preventScroll: true });
    return;
  }
  const owner = row.querySelector("[data-duplicate-owner]").value;
  if (action === "archive" && !window.confirm(`Archive ${lead.name} (${lead.assignedTo || "Unassigned"})? You can still find it under Archived.`)) return;
  duplicateActionPending = true;
  button.disabled = true;
  try {
    const { lead: saved } = await authenticatedAppApiRequest("/api/merge-leads", {
      method: "POST",
      body: JSON.stringify({ action, leadId: lead.id, owner }),
    });
    const current = leads.find((entry) => String(entry.id) === String(saved.id));
    if (current) Object.assign(current, saved);
    saveAll();
    renderAll();
    showToast(action === "archive" ? "Lead moved to Archived." : owner ? `Lead assigned to ${owner}.` : "Lead unassigned.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    duplicateActionPending = false;
    button.disabled = false;
  }
}

function likelyDuplicateLeads(lead = {}) {
  if (!lead.id) return [];
  const keys = new Set(duplicateKeys(lead).map(([field, value]) => `${field}:${value}`));
  return leads.filter((entry) => {
    if (String(entry.id) === String(lead.id) || entry.mergedIntoLeadId) return false;
    return duplicateKeys(entry).some(([field, value]) => keys.has(`${field}:${value}`));
  }).sort(sortNewest);
}

function renderDuplicateMergeOptions(lead = {}) {
  const section = document.querySelector("#duplicateMergeSection");
  const select = document.querySelector("#duplicateLeadSelect");
  const duplicates = likelyDuplicateLeads(lead);
  section.classList.toggle("hidden", !canManageAll() || !duplicates.length || Boolean(lead.mergedIntoLeadId));
  select.innerHTML = '<option value="">Choose a duplicate record</option>' + duplicates.map((entry) => `<option value="${escapeAttr(entry.id)}">${escapeHtml([entry.name, entry.assignedTo || "Unassigned", entry.property || entry.email || entry.phone, dateOnlyLabel(entry.createdAt)].filter(Boolean).join(" · "))}</option>`).join("");
  document.querySelector("#duplicateMergeOwner").innerHTML = '<option value="">Keep existing assignment</option>' + ownerOptions("", false);
  document.querySelector("#mergeDuplicateLeadButton").disabled = !duplicates.length;
}

async function mergeDuplicateLead() {
  window.clearTimeout(leadFormAutoSaveTimer);
  const primaryId = Number(document.querySelector("#leadForm").elements.leadId.value);
  const duplicateId = Number(document.querySelector("#duplicateLeadSelect").value);
  const primary = leads.find((entry) => entry.id === primaryId);
  const duplicate = leads.find((entry) => entry.id === duplicateId);
  const owner = document.querySelector("#duplicateMergeOwner").value;
  if (!primary || !duplicate || primary.id === duplicate.id) {
    showToast("Choose a valid duplicate lead first.");
    return;
  }
  if (!window.confirm(`Merge ${duplicate.name} into ${primary.name}${owner ? ` and assign the merged lead to ${owner}` : ""}? The duplicate record will move to Archived.`)) return;
  const button = document.querySelector("#mergeDuplicateLeadButton");
  button.disabled = true;
  button.textContent = "Merging…";
  try {
    const result = await authenticatedAppApiRequest("/api/merge-leads", {
      method: "POST",
      body: JSON.stringify({ primaryId, duplicateId, owner }),
    });
    for (const saved of [result.primary, result.duplicate]) {
      const local = leads.find((entry) => String(entry.id) === String(saved.id));
      if (local) Object.assign(local, saved);
    }
    saveAll();
    renderAll();
    const refreshedPrimary = leads.find((entry) => String(entry.id) === String(result.primary.id));
    if (refreshedPrimary) fillLeadForm(refreshedPrimary);
    showToast("Duplicate merged in the shared workspace. The extra record is now Archived.");
  } catch (error) {
    showToast(`Merge failed: ${error.message}`);
    renderDuplicateMergeOptions(primary);
  } finally {
    button.disabled = false;
    button.textContent = "Merge selected duplicate";
  }
}

function renderContactAttemptSummary(lead = {}) {
  const attempts = Number(lead.contactAttempts || 0);
  document.querySelector("#contactAttemptCount").textContent = `${attempts} contact attempt${attempts === 1 ? "" : "s"}`;
  document.querySelector("#lastContactAttempt").textContent = lastContactAttemptLabel(lead);
  const undoButton = document.querySelector("#undoContactAttemptButton");
  undoButton.dataset.undoAttemptLead = lead.id || "";
  undoButton.disabled = !lead.id || attempts < 1;
  const form = document.querySelector("#leadForm");
  if (form?.elements?.firstAttemptedAt) form.elements.firstAttemptedAt.value = lead.firstAttemptedAt || "";
  if (form?.elements?.status) form.elements.status.value = lead.status || "new";
  if (form?.elements?.assignedTo) form.elements.assignedTo.value = lead.assignedTo || "";
  if (form?.elements?.claimedAt) form.elements.claimedAt.value = lead.claimedAt || "";
}

function renderLeadNotes(lead = {}) {
  const notes = Array.isArray(lead.notes) ? lead.notes.filter(Boolean) : [];
  document.querySelector("#leadNotesLog").innerHTML = notes.length ? notes.map((note) => `
    <article class="note-entry">
      <strong>${dateTimeLabel(note.at)}</strong>
      <p>${escapeHtml(note.text)}</p>
    </article>
  `).join("") : emptyState("No notes yet.");
}

function deliveryStatus(label, delivered, detail) {
  const state = delivered ? "delivered" : detail && !/not configured|not enabled/i.test(detail) ? "failed" : "not-enabled";
  const text = delivered ? `${label}: Delivered${detail ? ` (${detail})` : ""}` : `${label}: ${detail || "Not delivered"}`;
  return `<span class="delivery-status ${state}">${escapeHtml(text)}</span>`;
}

function renderDeliveryHistory(lead = {}) {
  const history = Array.isArray(lead.notificationHistory) ? lead.notificationHistory.filter(Boolean) : [];
  document.querySelector("#deliveryHistory").innerHTML = history.length ? history.map((delivery) => {
    const recipients = Array.isArray(delivery.recipients) ? delivery.recipients.filter(Boolean) : [];
    return `
      <article class="delivery-entry">
        <div class="delivery-heading">
          <strong>${escapeHtml(delivery.action || "Notifications sent")}</strong>
          <span>${dateTimeLabel(delivery.at)}</span>
        </div>
        ${recipients.length ? recipients.map((recipient) => `
          <div class="delivery-recipient">
            <strong>${escapeHtml(recipient.member || "Team member")}</strong>
            <div>
              ${deliveryStatus("Email", recipient.email, recipient.emailError || recipient.emailSkipped)}
              ${deliveryStatus("Phone push", recipient.push, recipient.pushError || recipient.pushSkipped || (recipient.pushCount ? `${recipient.pushCount} device(s)` : ""))}
            </div>
          </div>
        `).join("") : `<p>No eligible team members were found for this send.</p>`}
      </article>
    `;
  }).join("") : emptyState("No detailed delivery history yet. Use Resend notifications to create one for this lead.");
}

function reminderNoticeLabel(lead = {}) {
  const number = Number(lead.reminderNoticeCount || 0) + 2;
  const words = { 2: "Second notice", 3: "Third notice", 4: "Fourth notice", 5: "Fifth notice" };
  if (words[number]) return words[number];
  const remainder = number % 100;
  const suffix = remainder >= 11 && remainder <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[number % 10] || "th");
  return `${number}${suffix} notice`;
}

function updateReminderButton(lead) {
  const button = document.querySelector("#resendLeadButton");
  const canRemind = Boolean(lead && lead.status === "new" && !lead.assignedTo && canManageAll());
  button.classList.toggle("hidden", !canRemind);
  button.dataset.resendLead = canRemind ? lead.id : "";
  button.textContent = canRemind ? `Send ${reminderNoticeLabel(lead)}` : "Send reminder";
}

function openLeadDialog(lead) {
  window.clearTimeout(leadFormAutoSaveTimer);
  fillLeadForm(lead);
  const form = document.querySelector("#leadForm");
  form.elements.assignedTo.disabled = !canManageAll();
  if (!lead && !canManageAll()) {
    form.elements.assignedTo.value = myOwner;
    form.elements.status.value = "claimed";
  }
  document.querySelector("#leadDialogTitle").textContent = lead ? "Edit Lead" : "Add Lead";
  document.querySelector("#archiveLeadButton").classList.toggle("hidden", !lead);
  document.querySelector("#archiveLeadButton").dataset.archiveLead = lead?.id || "";
  updateReminderButton(lead);
  document.querySelector("#leadDialog").showModal();
}

async function resendLeadNotifications(leadId) {
  const button = document.querySelector("#resendLeadButton");
  if (!leadId || button.disabled) return;
  const originalLabel = button.textContent;
  const lead = leads.find((entry) => String(entry.id) === String(leadId));
  if (!lead || lead.status !== "new" || lead.assignedTo) {
    showToast("This lead is already claimed. No reminder was sent.");
    updateReminderButton(lead);
    return;
  }
  if (!window.confirm(`Send ${reminderNoticeLabel(lead)} by email and push notification for ${lead.name}?`)) return;
  button.disabled = true;
  button.textContent = "Resending...";
  try {
    const result = await authenticatedAppApiRequest("/api/resend-lead", {
      method: "POST",
      body: JSON.stringify({ leadId }),
    });
    await refreshFromCloud({ silent: true });
    const refreshedLead = leads.find((lead) => String(lead.id) === String(leadId));
    if (refreshedLead) {
      fillLeadForm(refreshedLead);
      updateReminderButton(refreshedLead);
    }
    showToast(`${result.noticeLabel || "Reminder"} sent. ${notificationDeliveryText(result.notifications || [])}`);
  } catch (error) {
    showToast(`Notifications could not be resent: ${error.message}`);
  } finally {
    button.disabled = false;
    if (!button.classList.contains("hidden") && button.textContent === "Resending...") button.textContent = originalLabel;
  }
}

function notificationDeliveryText(notifications = []) {
  const emailsSent = notifications.filter((entry) => entry.email).length;
  const pushesSent = notifications.reduce((total, entry) => total + Number(entry.pushCount || (entry.push ? 1 : 0)), 0);
  const pushNotEnabled = notifications.filter((entry) => entry.pushSkipped).map((entry) => entry.member);
  const missing = pushNotEnabled.length ? ` Push not enabled for: ${pushNotEnabled.join(", ")}.` : "";
  return `${notifications.length} eligible team member(s); ${emailsSent} email(s) and ${pushesSent} phone push(es) delivered.${missing}`;
}

function currentLeadFromForm() {
  const form = document.querySelector("#leadForm");
  return {
    source: form.elements.source.value.trim() || "your inquiry",
    type: form.elements.type.value || "Buyer",
    name: form.elements.name.value.trim() || "there",
    phone: form.elements.phone.value.trim(),
    email: form.elements.email.value.trim(),
    property: form.elements.property.value.trim(),
    price: form.elements.price.value.trim(),
    message: form.elements.message.value.trim(),
  };
}

function firstName(name) {
  return String(name || "there").trim().split(/\s+/)[0] || "there";
}

function leadDraft(type) {
  const lead = currentLeadFromForm();
  const greeting = `Hi ${firstName(lead.name)},`;
  const agentName = myOwner || "Lisa Naples";
  const propertyLine = lead.property ? ` about ${lead.property}` : "";
  const buyerNeed = lead.property
    ? `I saw your inquiry about ${lead.property}.`
    : "I saw your inquiry and would love to help you with the next step.";
  const sellerNeed = lead.property
    ? `I saw your inquiry about ${lead.property}.`
    : "I saw your inquiry about selling and would be happy to help.";
  if (type === "tour-when") {
    return `${greeting} this is ${agentName}. I received your inquiry${propertyLine}. When would you like to see the home?`;
  }
  if (type === "tour-today-tomorrow") {
    return `${greeting} this is ${agentName}. I received your inquiry${propertyLine}. Would today or tomorrow work better for a showing?`;
  }
  if (type === "tour-best-time") {
    return `${greeting} this is ${agentName}. I would be happy to arrange a tour${propertyLine}. What day and time generally work best for you?`;
  }
  if (type === "tour-weekend") {
    return `${greeting} this is ${agentName}. I received your inquiry${propertyLine}. Would you like to see it this weekend? If so, is Saturday or Sunday better?`;
  }
  if (type === "tour-follow-up") {
    return `${greeting} this is ${agentName}, following up on your inquiry${propertyLine}. Are you still interested in scheduling a tour?`;
  }
  if (type === "buyer-text") {
    return `${greeting} this is Lisa Naples. ${buyerNeed} Are you hoping to see it, get more details, or talk through whether it could be a good fit?`;
  }
  if (type === "buyer-email") {
    return `${greeting}\n\nThank you for reaching out through ${lead.source}. ${buyerNeed}\n\nI can help with the property details, showing availability, recent comparable sales, and how it may fit what you are looking for.\n\nWhat is the best next step for you: setting up a showing, getting more information first, or talking through your search goals?\n\nThanks,\nLisa`;
  }
  if (type === "showing") {
    return `${greeting}\n\nThank you for reaching out${propertyLine}. I can check showing availability and help coordinate a time that works.\n\nAre you available today or tomorrow, and are there any must-have questions you want me to look into before we schedule?\n\nThanks,\nLisa`;
  }
  if (type === "buyer-preapproval") {
    return `${greeting}\n\nI would be happy to help you with this property and your search. If you are planning to tour or make an offer, the strongest next step is making sure your financing/pre-approval is current.\n\nIf you already have a lender, great. If not, I can point you toward a few good local options so you are ready when the right home comes along.\n\nWould you like to start with the property details or talk through financing first?\n\nThanks,\nLisa`;
  }
  if (type === "seller-text") {
    return `${greeting} this is Lisa Naples. ${sellerNeed} Are you looking for a quick value estimate, advice on timing, or a plan for getting the home ready?`;
  }
  if (type === "seller-email") {
    return `${greeting}\n\nThank you for reaching out through ${lead.source}. ${sellerNeed}\n\nI can help you understand likely value, timing, preparation, and what the current market means for your specific home.\n\nA short conversation would help me give you better guidance. Are you thinking soon, later this year, or just exploring options?\n\nThanks,\nLisa`;
  }
  if (type === "seller-value") {
    return `${greeting}\n\nThank you for reaching out. I would be glad to help you get a realistic sense of value.\n\nOnline estimates can be a starting point, but they usually miss condition, updates, setting, competition, and buyer demand. I can put together a more thoughtful range once I know a little more about the home and your timing.\n\nWould you prefer a quick call first, or would you like to send me a few details about the property?\n\nThanks,\nLisa`;
  }
  if (type === "seller-prep") {
    return `${greeting}\n\nIf you are thinking about selling, one of the most useful things we can do early is talk through preparation: what is worth doing, what is not worth doing, timing, photos, staging, and how to launch well.\n\nI would be happy to walk through that with you before you spend time or money on projects.\n\nWhat does your ideal timing look like?\n\nThanks,\nLisa`;
  }
  if (type === "still-interested") {
    return `${greeting}\n\nI wanted to check back in on your ${lead.source} inquiry${propertyLine}. Are you still interested, or has your search changed direction?\n\nEither way is completely fine. I just do not want to miss helping you if this is still on your radar.\n\nThanks,\nLisa`;
  }
  if (type === "no-pressure") {
    return `${greeting}\n\nJust a quick, no-pressure follow-up. I know real estate timing can shift quickly, and sometimes an online inquiry is just the beginning of figuring things out.\n\nIf you would like help, I am happy to be a resource. If now is not the right time, that is okay too.\n\nThanks,\nLisa`;
  }
  return lead.type === "Seller" ? leadDraft("seller-email") : leadDraft("buyer-email");
}

function prepareEngagementDraft(type) {
  const agentName = teamMemberForEmail()?.name || myOwner || "Lead Relay";
  document.querySelector("#engagementDraft").value = leadDraft(type).replace(/\nLisa$/, () => `\n${agentName}`);
}

async function copyDraftField(field, label) {
  const text = field?.value.trim();
  if (!text) {
    showToast("Choose a draft first.");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} copied.`);
  } catch {
    if (!field.disabled) {
      field.focus();
      field.select();
    }
    showToast("Clipboard access is unavailable. Select and copy the text manually.");
  }
}

async function sendEngagementEmail() {
  const button = document.querySelector("#sendLeadEmailButton");
  const lead = currentLeadFromForm();
  const leadId = document.querySelector("#leadForm").elements.leadId.value;
  const subject = document.querySelector("#engagementSubject").value.trim();
  const message = document.querySelector("#engagementDraft").value.trim();
  if (button.disabled) return;
  if (!leadId || !lead.email || !subject || !message) {
    showToast("Save the lead with an email address and enter a subject and message.");
    return;
  }
  if (!window.confirm(`Send this email to ${lead.email}?`)) return;
  button.disabled = true;
  button.textContent = "Sending…";
  try {
    await authenticatedAppApiRequest("/api/run-funnels?action=send-lead-email", {
      method: "POST",
      body: JSON.stringify({ leadId, email: lead.email, subject, message }),
    });
    showToast(`Email sent to ${lead.email}.`, "success");
  } catch (error) {
    showToast(`Email could not be sent: ${error.message}`);
  } finally {
    button.disabled = false;
    button.textContent = "Send email";
  }
}

function openTextDraft() {
  const lead = currentLeadFromForm();
  const body = document.querySelector("#engagementDraft").value.trim();
  if (!body) {
    showToast("Choose a text first.");
    return;
  }
  const phone = String(lead.phone || "").replace(/[^\d+]/g, "");
  if (!phone) {
    showToast("Add the lead's phone number first.");
    return;
  }
  const separator = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
  window.location.href = `sms:${encodeURIComponent(phone)}${separator}body=${encodeURIComponent(body)}`;
}

function openEmailDraft() {
  const lead = currentLeadFromForm();
  const body = document.querySelector("#engagementDraft").value.trim();
  if (!body) {
    showToast("Choose a draft first.");
    return;
  }
  const subject = document.querySelector("#engagementSubject").value.trim();
  window.location.href = `mailto:${encodeURIComponent(lead.email || "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function saveLead(form, options = {}) {
  const data = new FormData(form);
  const existingId = String(data.get("leadId") || "");
  const existing = existingId ? leads.find((lead) => String(lead.id) === existingId) : null;
  if (existingId && !existing) {
    showToast("This record is no longer in the workspace. Refresh before editing it.");
    return null;
  }
  const hasDraftContent = ["source", "name", "phone", "email", "property", "price", "message"].some((key) => String(data.get(key) || "").trim());
  if (!existing && !hasDraftContent) return null;
  const personalOwner = !canManageAll() ? (existing ? existing.assignedTo : teamMemberForEmail()?.name) : "";
  if (!canManageAll() && !existing && !personalOwner) {
    if (options.toast || options.close) showToast("Sign in with your team email to add a lead.");
    return null;
  }
  const claimAssignment = normalizeClaimAssignment(
    !existing && personalOwner && data.get("status") === "new" ? "claimed" : String(data.get("status") || existing?.status || "new"),
    String(canManageAll() ? data.get("assignedTo") || "" : personalOwner || "")
  );
  let selectedFunnel = String(data.get("funnel") || "none");
  if (selectedFunnel === "newNoResponse" && ["contacted", "appointment", "consultation"].includes(claimAssignment.status)) {
    selectedFunnel = "engaged";
  }
  const previousFunnel = existing?.funnel || "none";
  const funnelChanged = selectedFunnel !== previousFunnel;
  const selectedStatus = claimAssignment.status;
  const automationBlockedByStatus = ["doNotContact", "archived", "lost", "closed", "converted"].includes(selectedStatus);
  const lead = {
    id: existing?.id || Date.now(),
    source: String(data.get("source") || "").trim() || "Manual lead",
    type: String(data.get("type") || "Buyer"),
    name: String(data.get("name") || "").trim() || "New lead",
    phone: cleanLeadPhone(data.get("phone")),
    email: String(data.get("email") || "").trim(),
    property: String(data.get("property") || "").trim(),
    price: String(data.get("price") || "").trim(),
    urgency: String(data.get("urgency") || "Warm"),
    status: selectedStatus,
    assignedTo: claimAssignment.assignedTo,
    nextFollowUpDate: data.get("nextFollowUpDate") || "",
    firstAttemptedAt: data.get("firstAttemptedAt") || "",
    claimedAt: data.get("claimedAt") || existing?.claimedAt || (claimAssignment.status === "claimed" ? dateKey() : ""),
    firstContactedAt: data.get("firstContactedAt") || "",
    appointmentSetAt: data.get("appointmentSetAt") || "",
    consultationCompletedAt: data.get("consultationCompletedAt") || "",
    convertedAt: data.get("convertedAt") || "",
    lostAt: data.get("lostAt") || "",
    outcomeNotes: String(data.get("outcomeNotes") || "").trim(),
    forewarnStatus: ["pass", "fail"].includes(String(data.get("forewarnStatus"))) ? String(data.get("forewarnStatus")) : "notChecked",
    forewarnNotes: String(data.get("forewarnNotes") || "").trim(),
    funnel: FUNNELS[selectedFunnel] ? selectedFunnel : "none",
    funnelPaused: data.get("funnelPaused") === "on" || automationBlockedByStatus,
    emailOptOut: data.get("emailOptOut") === "on" || selectedStatus === "doNotContact",
    funnelStartedAt: selectedFunnel !== "none" ? (funnelChanged ? new Date().toISOString() : existing?.funnelStartedAt || new Date().toISOString()) : "",
    nextAutomatedEmailAt: selectedFunnel !== "none" && data.get("emailOptOut") !== "on" && !automationBlockedByStatus
      ? (funnelChanged ? funnelNextDate(selectedFunnel) : existing?.nextAutomatedEmailAt || funnelNextDate(selectedFunnel))
      : "",
    automationHistory: existing?.automationHistory || [],
    funnelStep: funnelChanged ? 0 : Number(existing?.funnelStep || 0),
    message: String(data.get("message") || "").trim(),
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: existing?.notes || [],
    contactAttempts: Number(existing?.contactAttempts || 0),
    lastContactAttemptAt: existing?.lastContactAttemptAt || "",
    activity: existing?.activity || [],
  };
  if (existing) {
    Object.assign(existing, lead);
    if (funnelChanged) addActivity(existing, selectedFunnel === "none" ? "Removed from automated email funnels." : `Moved to ${FUNNELS[selectedFunnel].label}.`);
    if (options.activity !== false) addActivity(existing, "Lead details updated.");
  } else {
    lead.activity = [{ at: new Date().toISOString(), text: `Lead received from ${lead.source}.` }];
    leads.unshift(lead);
    if (options.broadcast && canManageAll()) broadcastLead(lead);
    form.elements.leadId.value = lead.id;
    renderContactAttemptSummary(lead);
  }
  saveAndSync({ silent: options.silent !== false });
  if (options.close) {
    form.reset();
    document.querySelector("#leadDialog").close();
  }
  renderAll();
  if (options.toast) showToast(existing ? "Lead updated." : "Lead added.");
  return lead;
}

async function archiveLead(leadId) {
  const id = Number(leadId);
  const lead = leads.find((entry) => entry.id === id);
  if (!lead) return;
  const confirmed = window.confirm(`Archive ${lead.name || "this lead"}? You can still find it later by filtering for Archived.`);
  if (!confirmed) return;
  window.clearTimeout(leadFormAutoSaveTimer);
  const button = document.querySelector("#archiveLeadButton");
  button.disabled = true;
  button.textContent = "Archiving…";
  try {
    await authenticatedAppApiRequest("/api/archive-lead", {
      method: "POST",
      body: JSON.stringify({ leadId: id }),
    });
    const refreshed = await refreshFromCloud({ silent: true });
    if (!refreshed) throw new Error("The archive saved, but this device could not refresh. Tap Refresh cloud data.");
    const dialog = document.querySelector("#leadDialog");
    if (dialog?.open) dialog.close();
    renderAll();
    showToast("Lead archived in the shared workspace.");
  } catch (error) {
    showToast(`Archive failed: ${error.message}`);
  } finally {
    button.disabled = false;
    button.textContent = "Archive lead";
  }
}

function claimConfirmationSummary(confirmation = {}) {
  const delivered = [];
  if (confirmation.email) delivered.push("email");
  if (confirmation.push) delivered.push("push notification");
  return delivered.length ? ` Confirmation sent by ${delivered.join(" and ")}.` : " The lead is assigned, but no confirmation channel was available.";
}

async function claimLead(leadId, memberId) {
  const lead = leads.find((entry) => entry.id === Number(leadId));
  const member = team.find((entry) => entry.id === Number(memberId));
  if (!lead || !member) return;
  if (lead.status !== "new" && !settings.allowReclaim) {
    showToast("This lead has already been claimed.");
    return;
  }
  const claimKey = String(lead.id);
  if (pendingLeadClaims.has(claimKey)) return;
  pendingLeadClaims.add(claimKey);
  const previousStatus = lead.status;
  const previousOwner = lead.assignedTo;
  lead.status = "claimed";
  lead.assignedTo = member.name;
  renderAll();
  showToast(`Claiming ${lead.name} for ${member.name}…`);
  const performClaim = async () => {
  try {
    const result = await appApiRequest("/api/claim-lead", {
      method: "POST",
      body: JSON.stringify({ leadId: lead.id, owner: member.name, skipConfirmation: true }),
    });
    const currentLead = leads.find((entry) => String(entry.id) === claimKey);
    if (result.lead && currentLead) Object.assign(currentLead, result.lead);
    saveAll();
    showToast(`Claimed ✓ ${lead.name} is now in My Leads.`, "success");
    void appApiRequest("/api/claim-lead", {
      method: "POST",
      body: JSON.stringify({ leadId: lead.id, owner: member.name, confirmationOnly: true }),
    }).catch(() => null);
  } catch (error) {
    const currentLead = leads.find((entry) => String(entry.id) === claimKey);
    if (currentLead && currentLead.assignedTo === member.name) {
      currentLead.status = previousStatus;
      currentLead.assignedTo = previousOwner;
    }
    void refreshFromCloud({ silent: true }).catch(() => false);
    showToast(error.message.includes("already been claimed") ? error.message : `Claim failed: ${error.message}`, "error");
  } finally {
    pendingLeadClaims.delete(claimKey);
    renderAll();
  }
  };
  claimRequestQueue = claimRequestQueue.then(performClaim, performClaim);
  return claimRequestQueue;
}

async function claimSelectedLeads() {
  const member = team.find((entry) => entry.name === myOwner);
  const ids = [...selectedLeadIds];
  if (!member || !ids.length) {
    showToast("Choose your team-member name and at least one unclaimed lead.", "error");
    return;
  }
  const eligible = ids.map((id) => leads.find((lead) => String(lead.id) === id)).filter((lead) => lead?.status === "new");
  if (!eligible.length) {
    selectedLeadIds.clear();
    renderInbox();
    showToast("Those leads are no longer unclaimed. Refresh and try again.", "error");
    return;
  }
  const snapshots = new Map(eligible.map((lead) => [String(lead.id), { status: lead.status, assignedTo: lead.assignedTo }]));
  eligible.forEach((lead) => {
    pendingLeadClaims.add(String(lead.id));
    lead.status = "claimed";
    lead.assignedTo = member.name;
  });
  renderAll();
  showToast(`Claiming ${eligible.length} leads for ${member.name}…`);
  const button = document.querySelector("#claimSelectedLeadsButton");
  button.disabled = true;
  button.textContent = "Claiming selected…";
  try {
    const result = await appApiRequest("/api/claim-leads", {
      method: "POST",
      body: JSON.stringify({ leadIds: eligible.map((lead) => lead.id), owner: member.name, skipConfirmation: true }),
    });
    (result.claimed || []).forEach((savedLead) => {
      const localLead = leads.find((lead) => String(lead.id) === String(savedLead.id));
      if (localLead) Object.assign(localLead, savedLead);
      selectedLeadIds.delete(String(savedLead.id));
    });
    (result.failed || []).forEach((failure) => {
      const localLead = leads.find((lead) => String(lead.id) === String(failure.leadId));
      const snapshot = snapshots.get(String(failure.leadId));
      if (localLead && snapshot) Object.assign(localLead, snapshot);
      selectedLeadIds.delete(String(failure.leadId));
    });
    saveAll();
    const claimedCount = (result.claimed || []).length;
    const failedCount = (result.failed || []).length;
    showToast(`${claimedCount} lead${claimedCount === 1 ? "" : "s"} successfully claimed and moved to My Leads${failedCount ? `; ${failedCount} could not be claimed` : ""}.`, failedCount ? "error" : "success");
    if (claimedCount) void appApiRequest("/api/claim-leads", {
      method: "POST",
      body: JSON.stringify({ leadIds: (result.claimed || []).map((lead) => lead.id), owner: member.name, confirmationOnly: true }),
    }).catch(() => null);
  } catch (error) {
    eligible.forEach((lead) => Object.assign(lead, snapshots.get(String(lead.id))));
    showToast(`Batch claim failed: ${error.message}`, "error");
  } finally {
    eligible.forEach((lead) => pendingLeadClaims.delete(String(lead.id)));
    button.textContent = "Claim selected leads";
    renderAll();
  }
}

function updateLeadStatus(leadId, status) {
  const lead = leads.find((entry) => entry.id === Number(leadId));
  if (!lead) return;
  lead.status = status;
  const today = dateKey();
  if (status === "noContact" && !lead.firstAttemptedAt) lead.firstAttemptedAt = today;
  if (status === "contacted" && !lead.firstContactedAt) lead.firstContactedAt = today;
  if (status === "appointment" && !lead.appointmentSetAt) lead.appointmentSetAt = today;
  addActivity(lead, `Status changed to ${statusLabel(status)}.`);
  saveAndSync();
  renderAll();
  showToast("Lead status updated.");
}

function logContactAttempt(leadId, attemptType = "Contact") {
  const lead = leads.find((entry) => String(entry.id) === String(leadId));
  if (!lead) return;
  const lockKey = String(lead.id);
  if (contactAttemptLocks.has(lockKey)) return;
  contactAttemptLocks.add(lockKey);
  window.setTimeout(() => contactAttemptLocks.delete(lockKey), 700);
  const now = new Date();
  const today = dateKey(now);
  const label = attemptType || "Contact";
  lead.contactAttempts = Number(lead.contactAttempts || 0) + 1;
  lead.firstAttemptedAt = lead.firstAttemptedAt || today;
  lead.lastContactAttemptAt = now.toISOString();
  if (lead.status === "new" && !lead.assignedTo && myOwner) {
    lead.assignedTo = myOwner;
    lead.claimedAt = lead.claimedAt || today;
    addActivity(lead, `${myOwner} claimed the lead by logging the first contact attempt.`);
  }
  if (["new", "claimed"].includes(lead.status)) lead.status = "attempted";
  addActivity(lead, `${label} attempt #${lead.contactAttempts} logged.`);
  contactAttemptRevision += 1;
  saveAndSync({ immediate: true });
  renderAll();
  if (document.querySelector("#leadDialog")?.open && String(document.querySelector("#leadForm")?.elements?.leadId?.value) === String(lead.id)) {
    renderContactAttemptSummary(lead);
  }
  showToast(`${label} attempt #${lead.contactAttempts} logged for ${lead.name}.`);
}

function undoLastContactAttempt(leadId) {
  const lead = leads.find((entry) => String(entry.id) === String(leadId));
  if (!lead) return;
  const currentCount = Number(lead.contactAttempts || 0);
  if (currentCount < 1) {
    showToast("There are no contact attempts to undo.");
    return;
  }
  const attemptIndex = (lead.activity || []).findIndex((entry) => /attempt #\d+ logged/i.test(String(entry?.text || "")));
  if (attemptIndex >= 0) lead.activity.splice(attemptIndex, 1);
  lead.contactAttempts = Math.max(0, currentCount - 1);
  const previousAttempt = (lead.activity || []).find((entry) => /attempt #\d+ logged/i.test(String(entry?.text || "")));
  lead.lastContactAttemptAt = previousAttempt?.at || "";
  if (lead.contactAttempts === 0) {
    lead.firstAttemptedAt = "";
    if (lead.status === "attempted") lead.status = lead.assignedTo ? "claimed" : "new";
  }
  addActivity(lead, `Contact attempt count corrected from ${currentCount} to ${lead.contactAttempts}.`);
  contactAttemptRevision += 1;
  saveAndSync({ immediate: true });
  renderAll();
  if (document.querySelector("#leadDialog")?.open && String(document.querySelector("#leadForm")?.elements?.leadId?.value) === String(lead.id)) {
    renderContactAttemptSummary(lead);
  }
  showToast(`Removed the most recent contact attempt for ${lead.name}.`);
}

function updateResponseMilestone(leadId, response) {
  const lead = leads.find((entry) => entry.id === Number(leadId));
  if (!lead) return;
  const today = dateKey();
  if (response === "attempted") {
    logContactAttempt(leadId);
    return;
  }
  const updates = {
    attempted: ["firstAttemptedAt", "attempted", "First contact attempt logged."],
    noContact: ["firstAttemptedAt", "noContact", "No contact made."],
    contacted: ["firstContactedAt", "contacted", "First contact made."],
    appointment: ["appointmentSetAt", "appointment", "Appointment set."],
    consultation: ["consultationCompletedAt", "consultation", "Consultation completed."],
    converted: ["convertedAt", "converted", "Lead converted to client."],
    doNotContact: ["lostAt", "doNotContact", "Lead archived as do not contact."],
    lost: ["lostAt", "lost", "Lead marked lost."],
  };
  const update = updates[response];
  if (!update) return;
  lead[update[0]] = lead[update[0]] || today;
  lead.status = update[1];
  if (response === "contacted" && lead.funnel === "newNoResponse") {
    lead.funnel = "engaged";
    lead.funnelStep = 0;
    lead.funnelStartedAt = new Date().toISOString();
    lead.nextAutomatedEmailAt = funnelNextDate("engaged");
    addActivity(lead, "Lead responded. Moved from New Lead — No Response to Engaged Lead.");
  }
  addActivity(lead, update[2]);
  saveAndSync();
  renderAll();
  showToast(update[2]);
}

function fillTeamForm(member = {}) {
  window.clearTimeout(teamFormAutoSaveTimer);
  const form = document.querySelector("#teamForm");
  form.elements.teamId.value = member.id || "";
  form.elements.name.value = member.name || "";
  form.elements.phone.value = member.phone || "";
  form.elements.officePhone.value = member.officePhone || "";
  form.elements.email.value = member.email || "";
  form.elements.accessRole.value = member.accessRole || "Team member";
  form.elements.status.innerHTML = teamStatusOptions(teamMemberStatus(member));
  form.elements.inviteStatus.value = member.inviteStatus || "Not invited";
  form.elements.signatureTitle.value = member.signatureTitle || "Realtor®";
  form.elements.signatureCompany.value = member.signatureCompany || "Berkshire Hathaway HomeServices Homesale Realty";
  form.elements.photoUrl.value = member.photoUrl || "";
}

function openTeamDialog(member) {
  window.clearTimeout(teamFormAutoSaveTimer);
  fillTeamForm(member);
  document.querySelector("#teamDialog h2").textContent = member ? "Edit Team Member" : "Add Team Member";
  document.querySelector("#teamDialog").showModal();
}

function saveTeamMember(form, options = {}) {
  const emailField = form.elements.email;
  const email = emailField.value.trim();
  const validEmail = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validEmail || !emailField.validity.valid) {
    if (options.close) {
      emailField.setCustomValidity("Enter the complete email address, including the domain.");
      emailField.reportValidity();
    }
    return null;
  }
  const data = new FormData(form);
  const existingId = Number(data.get("teamId"));
  const existing = team.find((member) => member.id === existingId);
  const oldName = existing?.name;
  const hasDraftContent = ["name", "phone", "email"].some((key) => String(data.get(key) || "").trim());
  if (!existing && !hasDraftContent) return null;
  const member = {
    id: existing?.id || Date.now(),
    name: String(data.get("name") || "").trim() || "New team member",
    phone: cleanLeadPhone(data.get("phone")),
    officePhone: cleanLeadPhone(data.get("officePhone")),
    email,
    accessRole: String(data.get("accessRole") || "Team member"),
    status: String(data.get("status") || "Available"),
    inviteStatus: String(data.get("inviteStatus") || "Not invited"),
    signatureTitle: String(data.get("signatureTitle") || "").trim(),
    signatureCompany: String(data.get("signatureCompany") || "").trim(),
    photoUrl: String(data.get("photoUrl") || "").trim(),
    funnelTemplates: existing?.funnelTemplates || {},
    claims: existing?.claims || 0,
  };
  if (existing) Object.assign(existing, member);
  else {
    team.push(member);
    form.elements.teamId.value = member.id;
  }
  if (oldName && oldName !== member.name) {
    pendingOwnerRename = { oldName, newName: member.name };
    leads.forEach((lead) => {
      if (lead.assignedTo === oldName) lead.assignedTo = member.name;
    });
  }
  saveAndSync({ silent: options.silent !== false });
  if (options.close) {
    form.reset();
    document.querySelector("#teamDialog").close();
  }
  renderAll();
  if (options.toast) showToast(existing ? "Team member updated." : "Team member added.");
  if (options.promptInvite && !existing && member.email) {
    const wantsInvite = window.confirm(`Prepare an invite email for ${member.name} now?`);
    if (wantsInvite) sendTeamInvite(member.id);
  }
  return member;
}

function scheduleLeadFormAutoSave(event) {
  if (["engagementDraft", "engagementSubject"].includes(event?.target?.id)) return;
  window.clearTimeout(leadFormAutoSaveTimer);
  leadFormAutoSaveTimer = window.setTimeout(() => {
    saveLead(document.querySelector("#leadForm"), { activity: false, silent: true });
  }, 650);
}

function scheduleTeamFormAutoSave() {
  window.clearTimeout(teamFormAutoSaveTimer);
  const form = document.querySelector("#teamForm");
  form.elements.email.setCustomValidity("");
  teamFormAutoSaveTimer = window.setTimeout(() => {
    if (document.activeElement !== form.elements.email) saveTeamMember(form, { silent: true });
  }, 650);
}

function addLeadNote() {
  const text = document.querySelector("#leadNoteText").value.trim();
  if (!text) {
    showToast("Type a note first.");
    return;
  }
  window.clearTimeout(leadFormAutoSaveTimer);
  const form = document.querySelector("#leadForm");
  const savedLead = saveLead(form, { activity: false, silent: true });
  if (!savedLead) {
    showToast("Add a lead name or source before adding a note.");
    return;
  }
  savedLead.notes = Array.isArray(savedLead.notes) ? savedLead.notes : [];
  savedLead.notes.unshift({ at: new Date().toISOString(), text });
  addActivity(savedLead, "Lead note added.");
  document.querySelector("#leadNoteText").value = "";
  renderLeadNotes(savedLead);
  saveAndSync({ immediate: true });
  renderAll();
  showToast("Note added.");
}

function leadRouterAppUrl() {
  if (location.protocol === "file:") return LEAD_RELAY_APP_URL;
  return location.origin + location.pathname;
}

function teamInviteBody(member) {
  const accessLine = fullAccessFor(member)
    ? "You will have full-access assistant/admin access, which means you can see the full team lead workspace."
    : "You will have team-member access, which means you can see unclaimed leads and the leads you claim.";
  return `Hi ${member.name},\n\nI am inviting you to Lead Relay, our first-to-claim lead app.\n\n${accessLine}\n\nPlease set it up this way:\n\n1. Open this link on your phone:\n${leadRouterAppUrl()}\n\n2. Create an account using this exact email address:\n${member.email}\n\n3. Sign in. Lead Relay will automatically lock Working as to your team-member name so your leads and push alerts stay connected to the correct person.\n\n4. Add Lead Relay to your phone Home Screen:\n- iPhone: open the link in Safari, tap Share, then Add to Home Screen. Push notifications must be enabled from the Home Screen app, not an ordinary Safari tab.\n- Android: open the link in Chrome, tap the menu, then Add to Home screen or Install app.\n\n5. Open Lead Relay from the Home Screen, go to Settings, and tap Connect or repair push alerts. When your phone asks whether to allow notifications, choose Allow.\n\n6. Wait for the green message that push is connected for your name, then tap Send test push. You should receive a Lead Relay test notification.\n\n7. Make sure your team status in Lead Relay is Available or On call so you receive new-lead alerts.\n\nIf an iPhone does not show the alert, open iPhone Settings > Notifications > Lead Relay and make sure Allow Notifications is turned on.\n\nWhen a real lead arrives, open the notification and claim it if you are the first available person to respond.\n\nThanks!`;
}

function sendTeamInvite(memberId) {
  const member = team.find((entry) => entry.id === Number(memberId));
  if (!member) return;
  if (!member.email) {
    showToast("Add an email before preparing an invite.");
    return;
  }
  member.inviteStatus = "Invited";
  saveAndSync({ immediate: true });
  renderAll();
  const subject = encodeURIComponent("Lead Relay app invitation");
  const body = encodeURIComponent(teamInviteBody(member));
  window.location.href = `mailto:${encodeURIComponent(member.email)}?subject=${subject}&body=${body}`;
  showToast(`Invite email prepared for ${member.name}.`);
}

function toggleTeamMember(id) {
  const member = team.find((entry) => entry.id === Number(id));
  if (!member) return;
  member.status = ROUTING_STATUSES.includes(teamMemberStatus(member)) ? "Paused" : "Available";
  saveAndSync();
  renderAll();
}

function isGreetingLine(line) {
  return /^(hi|hello|dear|good morning|good afternoon|good evening)\b/i.test(line.trim());
}

function cleanupLeadName(value) {
  return String(value || "")
    .replace(/^(name|lead name|contact name|customer name|client name|contact|from):?/i, "")
    .replace(/,$/, "")
    .trim();
}

function plainLeadLine(value) {
  return String(value || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[\*_`>#]/g, "")
    .trim();
}

function formatContactName(value) {
  let name = cleanupLeadName(plainLeadLine(value));
  if (/^[^,]+,[^,]+$/.test(name)) {
    const [last, first] = name.split(",").map((part) => part.trim());
    name = `${first} ${last}`;
  }
  if (name && (name === name.toUpperCase() || name === name.toLowerCase())) {
    name = name.toLowerCase().replace(/(^|[\s'-])[a-z]/g, (letter) => letter.toUpperCase());
  }
  return name;
}

function lineValueAfterLabel(lines, labels) {
  const labelPattern = labels.join("|");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const inlineMatch = plainLeadLine(line).match(new RegExp(`^(${labelPattern})\\s*:\\s*(.+)$`, "i"));
    if (inlineMatch?.[2]) {
      const value = cleanupLeadName(inlineMatch[2]);
      if (value && !isGreetingLine(value)) return value;
    }
    if (new RegExp(`^(${labelPattern})\\s*:?$`, "i").test(plainLeadLine(line))) {
      const next = lines.slice(index + 1).find((entry) => entry && !isGreetingLine(entry));
      const value = cleanupLeadName(next);
      if (value) return value;
    }
  }
  return "";
}

function plausiblePersonName(value) {
  const name = formatContactName(value)
    .replace(/^[\s,:;-]+|[\s,:;-]+$/g, "")
    .replace(/\s+/g, " ");
  const words = name.split(" ").filter(Boolean);
  if (!name || words.length < 1 || words.length > 5 || /[@\d]/.test(name)) return "";
  if (!words.every((word) => /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ.'’-]*$/.test(word))) return "";
  if (/^(hi|hello|dear|good morning|good afternoon|good evening)\b/i.test(name)) return "";
  const rejected = /^(new lead|new buyer|new seller|unknown|not provided|none|n\/a|interested|looking|searching|wanting|trying|hoping|ready|thinking|buying|selling|checking|inquiring|calling|email address|phone number|custom questions|contact details|higher volume|please|thank you|thanks|yes|no)$/i;
  if (rejected.test(name)) return "";
  if (/\b(street|st|avenue|ave|road|rd|drive|dr|lane|ln|court|ct|terrace|ter|boulevard|blvd|circle|cir|way|property|home|house)\b/i.test(name)) return "";
  return name;
}

function extractLeadName(lines) {
  const cleanLines = lines.map(plainLeadLine).filter(Boolean);
  const conversationalText = cleanLines.join(" ").replace(/\s+/g, " ");

  const firstName = lineValueAfterLabel(lines, ["first name", "firstname"]);
  const lastName = lineValueAfterLabel(lines, ["last name", "lastname", "surname"]);
  const combinedLabeledName = plausiblePersonName([firstName, lastName].filter(Boolean).join(" "));
  if (combinedLabeledName) return combinedLabeledName;

  const labeled = lineValueAfterLabel(lines, ["lead name", "contact name", "customer name", "client name", "full name", "name", "contact"]);
  const labeledName = plausiblePersonName(labeled);
  if (labeledName) return labeledName;

  const nameWords = "([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ.'’-]*(?:\\s+[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ.'’-]*){0,4}?)";
  const endOfName = "(?=\\s+(?:and|but|who|looking|interested|would|wants?|needs?|calling|inquiring|asking|from|at|with|about)\\b|[,.;!?]|$)";
  const introductions = [
    new RegExp(`\\bmy\\s+name\\s+(?:is|['’]s)\\s+${nameWords}${endOfName}`, "i"),
    new RegExp(`\\b(?:this\\s+is|name\\s+is|client\\s+is|customer\\s+is|lead\\s+is)\\s+${nameWords}${endOfName}`, "i"),
    new RegExp(`\\bi\\s+am\\s+${nameWords}${endOfName}`, "i"),
    new RegExp(`\\bi['’]m\\s+${nameWords}${endOfName}`, "i"),
  ];
  for (const pattern of introductions) {
    const introduced = plausiblePersonName(conversationalText.match(pattern)?.[1]);
    if (introduced) return introduced;
  }

  const leadingName = plausiblePersonName(conversationalText.match(new RegExp(`^${nameWords}\\s*[,;—-]\\s*(?=I\\b|I['’](?:m|ve|d|ll)\\b|my\\b|looking\\b|interested\\b|wants?\\b|needs?\\b|asking\\b|inquiring\\b|would\\s+like\\b)`, "i"))?.[1]);
  if (leadingName) return leadingName;

  const fromDisplayName = lines.map((line) => String(line).trim().match(/^from:\s*([^<(]+?)\s*(?:<[^>]+>|\([^)]*@[^)]*\))?$/i)?.[1]).find(Boolean);
  const fromName = plausiblePersonName(fromDisplayName);
  if (fromName) return fromName;

  const submittedIndex = lines.findIndex((line) => /^submitted on\b/i.test(plainLeadLine(line)));
  if (submittedIndex >= 0) {
    const submittedName = lines.slice(submittedIndex + 1).find((line) => {
      const plain = plainLeadLine(line);
      return /^[A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){1,4}$/.test(plain) && !/^(Email Address|Phone Number|Custom Questions)$/i.test(plain);
    });
    const formattedSubmittedName = plausiblePersonName(submittedName);
    if (formattedSubmittedName) return formattedSubmittedName;
  }
  const contactHeadingIndex = lines.findIndex((line) => /^contact details:?$/i.test(plainLeadLine(line)));
  if (contactHeadingIndex >= 0) {
    const homesContact = lines.slice(contactHeadingIndex + 1).find((line) => {
      const plain = plainLeadLine(line);
      return plain && !/^(phone|email|message|comments?)\b/i.test(plain) && !/@/.test(plain) && !/^\+?\(?\d/.test(plain);
    });
    const formatted = plausiblePersonName(homesContact);
    if (formatted) return formatted;
  }
  const standaloneName = lines
    .filter((line) => (
      !isGreetingLine(line) &&
      !/@/.test(line) &&
      !/\d{3}/.test(line) &&
      !/^(subject|to|from|sent|date|phone|email|property|address|message|comments|listing|price):/i.test(line) &&
      /^[A-Z][A-Za-zÀ-ÖØ-öø-ÿ.'’-]+(?:\s+[A-Z][A-Za-zÀ-ÖØ-öø-ÿ.'’-]+){0,3}$/.test(line)
    ))
    .map(plausiblePersonName)
    .find(Boolean);
  if (standaloneName) return standaloneName;

  const emailLocalPart = conversationalText.match(/[A-Z0-9._%+-]+(?=@[A-Z0-9.-]+\.[A-Z]{2,})/i)?.[0] || "";
  const emailParts = emailLocalPart.split(/[._-]+/).filter((part) => /^[A-Za-zÀ-ÖØ-öø-ÿ'’-]{2,}$/.test(part));
  const emailName = emailParts.length >= 2 && emailParts.length <= 4 ? plausiblePersonName(emailParts.join(" ")) : "";
  return emailName || "New Lead";
}

function expandedStreetAddress(value) {
  return plainLeadLine(value)
    .replace(/\bTer\.?$/i, "Terrace")
    .replace(/\bSt\.?$/i, "Street")
    .replace(/\bAve\.?$/i, "Avenue")
    .replace(/\bRd\.?$/i, "Road")
    .replace(/\bDr\.?$/i, "Drive")
    .replace(/\bLn\.?$/i, "Lane")
    .replace(/\bCt\.?$/i, "Court")
    .replace(/\bBlvd\.?$/i, "Boulevard");
}

function extractPropertyArea(text, lines) {
  const facebookCampaign = text.match(/Facebook Ads Campaign,\s*(?:\*\*)?(.+?)(?:\*\*)?\s+and it(?:'|’)s\b/is)?.[1] || "";
  if (facebookCampaign) {
    const parts = plainLeadLine(facebookCampaign).split("|").map((part) => part.trim()).filter(Boolean);
    const street = parts.find((part) => /^\d{1,6}\s+.+\b(?:st|street|ave|avenue|rd|road|dr|drive|ln|lane|ct|court|pike|blvd|boulevard|ter|terrace|cir|circle|way)\.?$/i.test(part));
    const city = [...parts].reverse().find((part) => part !== street && !/\bvolume\b/i.test(part));
    if (street) {
      const expanded = expandedStreetAddress(street);
      if (/^903\s+green\s+terrace$/i.test(expanded) && /^lancaster$/i.test(city || "")) {
        return "903 Green Terrace, Lancaster, PA 17601";
      }
      return [expanded, city].filter(Boolean).join(", ");
    }
  }
  const streetAddress = text.match(/\b\d{1,6}\s+[A-Z0-9][A-Z0-9.'-]*(?:\s+[A-Z0-9][A-Z0-9.'-]*){0,6}\s+(?:st|street|ave|avenue|rd|road|dr|drive|ln|lane|ct|court|pike|blvd|boulevard|ter|terrace|cir|circle|way)\b/i)?.[0] || "";
  const propertyLine = streetAddress || lines.find((line) => /^(property|address|home|listing|interested in)\s*:/i.test(plainLeadLine(line))) || "";
  return expandedStreetAddress(plainLeadLine(propertyLine).replace(/^(property|address|home|listing|interested in):/i, "").trim());
}

function extractProspectEmail(text, lines) {
  const labeled = lineValueAfterLabel(lines, ["email address", "email"]);
  const labeledEmail = String(labeled || "").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  if (labeledEmail) return labeledEmail;
  const addresses = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  return addresses.find((address) => !/^(clientsuccess|notifications?|noreply|no-reply|support|unsubscribe)@/i.test(address)) || addresses[0] || "";
}

function extractProspectPhone(text, lines) {
  const labeled = lineValueAfterLabel(lines, ["phone number", "phone", "mobile", "cell"]);
  return String(labeled || "").match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)?.[0]
    || text.match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)?.[0]
    || "";
}

function parseLeadEmail(text) {
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const email = extractProspectEmail(text, lines);
  const phone = cleanLeadPhone(extractProspectPhone(text, lines));
  const source = /facebook ads campaign/i.test(text) ? "Facebook" : /zillow/i.test(text) ? "Zillow" : /realtor\.com/i.test(text) ? "Realtor.com" : /homes\.com/i.test(text) ? "Homes.com" : /reminder\s*media/i.test(text) ? "Reminder Media" : /homesale/i.test(text) ? "HomeSale.com" : "Website";
  const messageLine = lines.find((line) => /^(message|comments|note|inquiry):/i.test(line));
  return {
    source,
    type: /sell|seller|valuation|home value/i.test(text) ? "Seller" : "Buyer",
    name: extractLeadName(lines),
    phone,
    email,
    property: extractPropertyArea(text, lines),
    price: text.match(/\$[\d,]+(?:\s*-\s*\$?[\d,]+)?/)?.[0] || "",
    urgency: /tour|showing|today|asap|pre-approved|preapproved/i.test(text) ? "Hot" : "Warm",
    message: text,
    summary: (messageLine ? messageLine.replace(/^(message|comments|note|inquiry):/i, "").trim() : text).slice(0, 800),
    raw: text,
  };
}

function renderParsedLeadPreview(lead) {
  const preview = document.querySelector("#parsedLeadPreview");
  preview.classList.remove("hidden");
  preview.innerHTML = `
    <div class="section-title">
      <h3>Review before sending</h3>
      <span>${escapeHtml(lead.source)} · ${escapeHtml(lead.urgency)}</span>
    </div>
    <div class="preview-grid">
      <label><span>Name</span><input name="name" value="${escapeAttr(lead.name || "New Lead")}" /></label>
      <label><span>Type</span>
        <select name="type">
          <option ${lead.type === "Buyer" ? "selected" : ""}>Buyer</option>
          <option ${lead.type === "Seller" ? "selected" : ""}>Seller</option>
          <option ${lead.type === "Investor" ? "selected" : ""}>Investor</option>
          <option ${lead.type === "Rental" ? "selected" : ""}>Rental</option>
        </select>
      </label>
      <label><span>Phone</span><input name="phone" value="${escapeAttr(lead.phone || "")}" /></label>
      <label><span>Email</span><input name="email" type="email" value="${escapeAttr(lead.email || "")}" /></label>
      <label><span>Property / area</span><input name="property" value="${escapeAttr(lead.property || "")}" /></label>
      <label><span>Price</span><input name="price" value="${escapeAttr(lead.price || "")}" /></label>
      <label><span>Source</span><input name="source" value="${escapeAttr(lead.source || "Website")}" /></label>
      ${canManageAll() ? `<label><span>Assign to</span><select name="assignedTo">${ownerOptions(lead.assignedTo || "", true)}</select></label>` : ""}
      <label><span>Urgency</span>
        <select name="urgency">
          <option ${lead.urgency === "Hot" ? "selected" : ""}>Hot</option>
          <option ${lead.urgency === "Warm" ? "selected" : ""}>Warm</option>
          <option ${lead.urgency === "Cold" ? "selected" : ""}>Cold</option>
        </select>
      </label>
    </div>
    <label class="preview-notes-field">
      <span>Notes / message</span>
      <textarea name="message">${escapeHtml(lead.summary || lead.message || "")}</textarea>
    </label>
    <details>
      <summary>Full original email / notes</summary>
      <pre>${escapeHtml(lead.raw || lead.message || "")}</pre>
    </details>
  `;
}

function applyParsedLeadPreviewEdits() {
  if (!parsedLeadDraft) return;
  const preview = document.querySelector("#parsedLeadPreview");
  parsedLeadDraft = {
    ...parsedLeadDraft,
    name: preview.querySelector('[name="name"]')?.value.trim() || "New Lead",
    type: preview.querySelector('[name="type"]')?.value || "Buyer",
    phone: cleanLeadPhone(preview.querySelector('[name="phone"]')?.value),
    email: preview.querySelector('[name="email"]')?.value.trim() || "",
    property: preview.querySelector('[name="property"]')?.value.trim() || "",
    price: preview.querySelector('[name="price"]')?.value.trim() || "",
    source: preview.querySelector('[name="source"]')?.value.trim() || "Website",
    urgency: preview.querySelector('[name="urgency"]')?.value || "Warm",
    message: preview.querySelector('[name="message"]')?.value.trim() || parsedLeadDraft.message || "",
  };
}

function createLeadFromEmail() {
  const text = document.querySelector("#leadEmailText").value.trim();
  if (!text) {
    showToast("Paste the lead email first.");
    return;
  }
  parsedLeadDraft = parseLeadEmail(text);
  renderParsedLeadPreview(parsedLeadDraft);
  document.querySelector("#createParsedLeadButton").classList.remove("hidden");
  document.querySelector("#cancelParsedLeadButton").classList.remove("hidden");
  showToast("Lead preview ready. Review before sending.");
}

function resetParsedLeadIntake(options = {}) {
  parsedLeadDraft = null;
  document.querySelector("#leadEmailText").value = "";
  const preview = document.querySelector("#parsedLeadPreview");
  preview.innerHTML = "";
  preview.classList.add("hidden");
  document.querySelector("#createParsedLeadButton").classList.add("hidden");
  setParsedLeadSubmitState(false);
  document.querySelector("#cancelParsedLeadButton").classList.add("hidden");
  if (options.focus !== false) document.querySelector("#leadEmailText").focus();
  if (!options.silent) showToast("Lead preview cleared. Paste another lead when ready.");
}

function setParsedLeadSubmitState(processing) {
  parsedLeadSubmitting = processing;
  const button = document.querySelector("#createParsedLeadButton");
  button.disabled = processing;
  button.classList.toggle("processing", processing);
  button.setAttribute("aria-busy", processing ? "true" : "false");
  button.textContent = processing ? "Saving lead…" : canManageAll() ? "Create and notify" : "Add to My Leads";
}

async function createParsedLeadAndNotify() {
  if (parsedLeadSubmitting) return;
  if (!parsedLeadDraft) {
    showToast("Preview a lead first.");
    return;
  }
  applyParsedLeadPreviewEdits();
  setParsedLeadSubmitState(true);
  try {
    const assignedTo = canManageAll() ? document.querySelector('#parsedLeadPreview [name="assignedTo"]')?.value || "" : "";
    const result = await authenticatedAppApiRequest("/api/manual-lead", {
      method: "POST",
      body: JSON.stringify({ ...parsedLeadDraft, assignedTo, personalLead: !canManageAll() }),
    });
    if (result.lead) {
      const index = leads.findIndex((lead) => String(lead.id) === String(result.lead.id));
      if (index < 0) leads.unshift(result.lead);
      else Object.assign(leads[index], result.lead);
      saveAll();
    }
    resetParsedLeadIntake({ silent: true, focus: false });
    switchView("dashboard");
    showToast(result.duplicateSubmission
      ? "This lead was already created from the same intake. No duplicate was added."
      : result.personalLead ? "Lead added to My Leads." : `Lead created. ${notificationDeliveryText(result.notifications || [])}`);
  } catch (error) {
    showToast(`Create failed: ${error.message}`);
  } finally {
    if (parsedLeadDraft) setParsedLeadSubmitState(false);
  }
}

function exportData() {
  const blob = new Blob([JSON.stringify({ leads, team, settings }, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "lead-router-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

function importData(file) {
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const data = JSON.parse(reader.result);
      leads = Array.isArray(data.leads) ? data.leads : leads;
      const recoveredClaimDates = backfillClaimDates(leads, true);
      team = Array.isArray(data.team) ? data.team : team;
      settings = data.settings || settings;
      saveAndSync({ silent: false });
      renderAll();
      showToast(recoveredClaimDates ? `Lead Relay data imported; ${recoveredClaimDates} claim date${recoveredClaimDates === 1 ? "" : "s"} recovered.` : "Lead Relay data imported.");
    } catch {
      showToast("That import file could not be read.");
    }
  });
  reader.readAsText(file);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function normalizedHeader(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function rowValue(row, headerMap, names) {
  const keys = names.map(normalizedHeader);
  const match = keys.find((key) => headerMap[key] !== undefined);
  return match ? String(row[headerMap[match]] || "").trim() : "";
}

function matchTeamMember(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "";
  const normalizedPhone = normalized.replace(/\D/g, "");
  const member = team.find((entry) => (
    entry.name.toLowerCase() === normalized ||
    String(entry.email || "").toLowerCase() === normalized ||
    (normalizedPhone && String(entry.phone || "").replace(/\D/g, "") === normalizedPhone)
  ));
  return member?.name || "";
}

function normalizeLeadStatus(value) {
  const normalized = String(value || "").toLowerCase();
  const compact = normalized.replace(/[^a-z0-9]+/g, "");
  if (compact === "engage") return "attempted";
  if (compact === "active") return "contacted";
  if (compact === "future") return "nurture";
  if (compact === "inactive") return "archived";
  if (normalized.includes("do not contact") || compact.includes("donotcontact") || normalized.includes("dnc")) return "doNotContact";
  if (normalized.includes("archive")) return "archived";
  if (normalized.includes("no contact") || compact.includes("nocontact")) return "noContact";
  if (normalized.includes("converted") || normalized.includes("client")) return "converted";
  if (normalized.includes("consult")) return "consultation";
  if (normalized.includes("appointment")) return "appointment";
  if (normalized.includes("contact")) return "contacted";
  if (normalized.includes("attempt")) return "attempted";
  if (normalized.includes("nurture") || normalized.includes("cold")) return "nurture";
  if (normalized.includes("lost") || normalized.includes("dead")) return "lost";
  if (normalized.includes("closed")) return "closed";
  if (normalized.includes("claim") || normalized.includes("assign")) return "claimed";
  return "new";
}

function normalizeUrgency(value, status = "") {
  const normalized = String(value || status || "").toLowerCase();
  if (normalized.includes("hot") || normalized.includes("urgent") || normalized.includes("new")) return "Hot";
  if (normalized.includes("cold") || normalized.includes("nurture")) return "Nurture";
  return "Warm";
}

function normalizeCsvDate(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (!match) return "";
  const year = match[3].length === 2 ? `20${match[3]}` : match[3];
  return `${year}-${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`;
}

function normalizeCsvDateTime(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}:\d{2}:\d{2})\s+(EST|EDT)$/i);
  if (match) {
    const offset = match[5].toUpperCase() === "EDT" ? "-04:00" : "-05:00";
    return new Date(`${match[3]}-${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}T${match[4]}${offset}`).toISOString();
  }
  const dateOnly = normalizeCsvDate(text);
  return dateOnly ? `${dateOnly}T12:00:00.000Z` : "";
}

function fiveStreetOwner(row, headerMap) {
  const candidates = [
    rowValue(row, headerMap, ["agent 2 name"]),
    rowValue(row, headerMap, ["agent 2 login email"]),
    rowValue(row, headerMap, ["agent 2 fivestreet email"]),
    rowValue(row, headerMap, ["owner", "agent", "assigned to", "assigned agent", "user", "claimed by"]),
  ].filter(Boolean);
  return candidates.map(matchTeamMember).find(Boolean) || "";
}

function fiveStreetOwnerLabel(row, headerMap) {
  return rowValue(row, headerMap, ["agent 2 name", "agent 2 login email", "owner", "assigned to", "assigned agent"]);
}

function fiveStreetProperty(row, headerMap) {
  const street = rowValue(row, headerMap, ["property street"]);
  const city = rowValue(row, headerMap, ["property city"]);
  const state = rowValue(row, headerMap, ["property state"]);
  const zip = rowValue(row, headerMap, ["property zipcode", "property zip", "zip code", "zipcode"]);
  const combined = [street, city, [state, zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return combined || rowValue(row, headerMap, ["property unformatted address", "property", "address", "listing", "area", "city"]);
}

function fiveStreetPrice(row, headerMap) {
  const value = rowValue(row, headerMap, ["property price", "price", "price range", "listing price"]);
  if (!value) return "";
  const numeric = Number(value.replace(/[$,\s]/g, ""));
  return Number.isFinite(numeric) ? `$${numeric.toLocaleString("en-US")}` : value;
}

function fiveStreetImportAssignment(row, headerMap, importOwner = "") {
  const originalStatus = rowValue(row, headerMap, ["status", "lead status", "stage"]);
  const normalizedStatus = normalizeLeadStatus(originalStatus);
  const previousOwner = fiveStreetOwnerLabel(row, headerMap);
  const currentOwner = importOwner || fiveStreetOwner(row, headerMap);
  if (currentOwner) {
    return {
      ...normalizeClaimAssignment(normalizedStatus, currentOwner),
      previousOwner,
      importCategory: "current-owner",
    };
  }
  if (["attempted", "contacted", "nurture", "appointment", "consultation"].includes(normalizedStatus)) {
    return { status: "new", assignedTo: "", previousOwner, importCategory: "review" };
  }
  if (["closed", "converted", "lost", "doNotContact"].includes(normalizedStatus)) {
    return { status: normalizedStatus, assignedTo: "", previousOwner, importCategory: "closed" };
  }
  return { status: "archived", assignedTo: "", previousOwner, importCategory: "legacy" };
}

function leadFromCsvRow(row, headerMap, importOwner = "", importId = 0) {
  const first = rowValue(row, headerMap, ["first name", "firstname"]);
  const last = rowValue(row, headerMap, ["last name", "lastname"]);
  const fullName = rowValue(row, headerMap, ["name", "lead name", "contact name", "client"]);
  const status = rowValue(row, headerMap, ["status", "lead status", "stage"]);
  const claimAssignment = fiveStreetImportAssignment(row, headerMap, importOwner);
  const receivedAt = normalizeCsvDateTime(rowValue(row, headerMap, ["lead received at", "received at", "date", "lead date"]));
  const claimedAt = normalizeCsvDate(rowValue(row, headerMap, ["claimed at", "claimed date"]));
  return {
    id: importId || Date.now() + Math.floor(Math.random() * 100000),
    source: rowValue(row, headerMap, ["source", "lead source", "provider"]) || "FiveStreet",
    type: rowValue(row, headerMap, ["type", "lead type", "buyer seller"]) || "Buyer",
    name: fullName || [first, last].filter(Boolean).join(" ") || "Imported Lead",
    phone: cleanLeadPhone(rowValue(row, headerMap, ["phone", "phone number", "mobile", "cell"])),
    email: rowValue(row, headerMap, ["email", "email address"]),
    property: fiveStreetProperty(row, headerMap),
    price: fiveStreetPrice(row, headerMap),
    urgency: normalizeUrgency(rowValue(row, headerMap, ["urgency", "priority", "temperature"]), status),
    status: claimAssignment.status,
    assignedTo: claimAssignment.assignedTo,
    previousOwner: claimAssignment.previousOwner,
    importCategory: claimAssignment.importCategory,
    nextFollowUpDate: normalizeCsvDate(rowValue(row, headerMap, ["next follow up", "next follow-up", "follow up date", "follow-up date", "next task date"])),
    firstAttemptedAt: normalizeCsvDate(rowValue(row, headerMap, ["first attempted", "contact attempted", "first contact attempted"])),
    claimedAt,
    firstContactedAt: normalizeCsvDate(rowValue(row, headerMap, ["first contacted", "contact made", "first contact made"])),
    appointmentSetAt: normalizeCsvDate(rowValue(row, headerMap, ["appointment set", "appointment date"])),
    consultationCompletedAt: normalizeCsvDate(rowValue(row, headerMap, ["consultation completed", "consult date", "buyer consult", "seller consult"])),
    convertedAt: normalizeCsvDate(rowValue(row, headerMap, ["converted", "converted date", "client date"])),
    lostAt: normalizeCsvDate(rowValue(row, headerMap, ["lost date", "closed lost"])),
    outcomeNotes: rowValue(row, headerMap, ["lost reason", "outcome", "outcome notes"]),
    forewarnStatus: /^(pass|passed)$/i.test(rowValue(row, headerMap, ["forewarn", "forewarn status", "forewarn result"]))
      ? "pass"
      : /^(fail|failed)$/i.test(rowValue(row, headerMap, ["forewarn", "forewarn status", "forewarn result"]))
      ? "fail"
      : "notChecked",
    forewarnNotes: rowValue(row, headerMap, ["forewarn notes", "forewarn comments"]),
    message: rowValue(row, headerMap, ["message", "notes", "comments", "inquiry"]),
    createdAt: receivedAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activity: [{
      at: receivedAt || new Date().toISOString(),
      text: [
        "Imported from FiveStreet CSV.",
        claimAssignment.previousOwner ? `Original FiveStreet owner: ${claimAssignment.previousOwner}.` : "No original owner.",
        `Original status: ${status || "blank"}.`,
        claimedAt ? `Originally claimed ${claimedAt}.` : "",
      ].filter(Boolean).join(" "),
    }],
  };
}

function setCsvImportStatus(message, state = "") {
  const status = document.querySelector("#csvImportStatus");
  status.textContent = message;
  if (state) status.dataset.state = state;
  else delete status.dataset.state;
}

function importFiveStreetCsv(file) {
  if (!file) return;
  if (!/\.csv$/i.test(file.name)) {
    setCsvImportStatus("Choose a FiveStreet file ending in .csv.", "error");
    showToast("That is not a CSV file.");
    return;
  }
  const importOwner = document.querySelector("#csvImportOwner").value;
  const reader = new FileReader();
  setCsvImportStatus(`Reading ${file.name}...`, "working");
  reader.addEventListener("load", () => {
    setCsvImportStatus(`Preparing ${file.name}. This can take several seconds...`, "working");
    window.setTimeout(() => {
      try {
        const rows = parseCsv(String(reader.result || ""));
        if (rows.length < 2) throw new Error("No lead rows were found in that CSV.");
        const headers = rows[0].map(normalizedHeader);
        const headerMap = Object.fromEntries(headers.map((header, index) => [header, index]));
        if (headerMap.name === undefined || headerMap.status === undefined || headerMap.agent2name === undefined) {
          throw new Error("This file does not have the expected FiveStreet Name, Status, and Agent 2 Name columns.");
        }
        const dataRows = rows.slice(1);
        const importStartedAt = Date.now();
        const imported = dataRows.map((row, index) => leadFromCsvRow(row, headerMap, importOwner, importStartedAt + index));
        const counts = imported.reduce((summary, lead) => {
          summary[lead.importCategory] = (summary[lead.importCategory] || 0) + 1;
          return summary;
        }, {});
        const unmatchedOwners = [...new Set(dataRows
          .filter((row) => fiveStreetOwnerLabel(row, headerMap) && !fiveStreetOwner(row, headerMap))
          .map((row) => fiveStreetOwnerLabel(row, headerMap)))];
        const summary = importOwner
          ? `${imported.length} leads will be assigned to ${importOwner}.`
          : [
            `${counts["current-owner"] || 0} assigned to current team members`,
            `${counts.review || 0} active/future leads added as Unclaimed for review`,
            `${counts.legacy || 0} older leads added as searchable Legacy/Archived records`,
            `${counts.closed || 0} closed/final-status leads preserved without a current owner`,
            unmatchedOwners.length ? `Former owners retained in history: ${unmatchedOwners.join(", ")}` : "",
          ].filter(Boolean).join("\n");
        setCsvImportStatus(`${imported.length} leads are ready for review.`, "working");
        const proceed = window.confirm(`Review this FiveStreet import before saving:\n\n${summary}\n\nImport ${imported.length} leads now?`);
        if (!proceed) {
          setCsvImportStatus("Import cancelled. No leads were added.");
          return;
        }
        const previousLeads = leads;
        try {
          setCsvImportStatus(`Adding ${imported.length} leads and saving them to Supabase...`, "working");
          leads = [...imported, ...leads];
          saveAndSync({ silent: false, immediate: true });
          renderAll();
        } catch (error) {
          leads = previousLeads;
          saveAll();
          throw error;
        }
        setCsvImportStatus(`${imported.length} FiveStreet leads added. Wait for Connected to Supabase • Auto-saved before closing the app.`, "success");
        showToast(`${imported.length} FiveStreet leads imported${importOwner ? ` and assigned to ${importOwner}` : ""}.`);
      } catch (error) {
        setCsvImportStatus(`Import stopped: ${error.message}`, "error");
        showToast(`FiveStreet import failed: ${error.message}`);
      }
    }, 50);
  });
  reader.addEventListener("error", () => {
    setCsvImportStatus(`Could not read ${file.name}. Choose the file again.`, "error");
    showToast("The CSV file could not be read.");
  });
  reader.readAsText(file);
}

function csvEscape(value) {
  const text = String(value || "");
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function downloadOwnerLeads(owner) {
  const ownerName = owner || workflowOwner || team[0]?.name || "";
  const rows = leads.filter((lead) => lead.assignedTo === ownerName && lead.status !== "archived");
  downloadCsv(`${ownerName || "unassigned"}-leads.csv`, [
    ["Name", "Phone", "Email", "Source", "Type", "Property", "Price", "Urgency", "Status", "Forewarn", "Forewarn Notes", "Received At", "Claimed Date", "Contact Attempts", "Next Follow-Up", "First Attempted", "First Contacted", "Appointment Set", "Consultation Completed", "Converted", "Lost", "Outcome Notes", "Message"],
    ...rows.map((lead) => [
      lead.name,
      cleanLeadPhone(lead.phone),
      lead.email,
      lead.source,
      lead.type,
      lead.property,
      lead.price,
      lead.urgency,
      statusLabel(lead.status),
      lead.forewarnStatus === "pass" ? "Pass" : lead.forewarnStatus === "fail" ? "Fail" : "Not checked",
      lead.forewarnNotes,
      lead.createdAt,
      lead.claimedAt,
      lead.contactAttempts || 0,
      lead.nextFollowUpDate,
      lead.firstAttemptedAt,
      lead.firstContactedAt,
      lead.appointmentSetAt,
      lead.consultationCompletedAt,
      lead.convertedAt,
      lead.lostAt,
      lead.outcomeNotes,
      lead.message,
    ]),
  ]);
}

function downloadWeeklyReport() {
  const rows = weeklyCheckInLeads();
  downloadCsv("weekly-lead-check-ins.csv", [
    ["Name", "Owner", "Phone", "Email", "Source", "Urgency", "Status", "Forewarn", "Forewarn Notes", "Next Follow-Up", "Check-In Status", "Message"],
    ...rows.map((lead) => [
      lead.name,
      lead.assignedTo,
      cleanLeadPhone(lead.phone),
      lead.email,
      lead.source,
      lead.urgency,
      statusLabel(lead.status),
      lead.forewarnStatus === "pass" ? "Pass" : lead.forewarnStatus === "fail" ? "Fail" : "Not checked",
      lead.forewarnNotes,
      lead.nextFollowUpDate,
      lead.checkInStatus,
      lead.message,
    ]),
  ]);
}

function downloadLeadPerformanceReport() {
  const scope = reportScope();
  downloadCsv(`lead-performance-${reportRange}.csv`, [
    ["Name", "Owner", "Source", "Status", "Forewarn", "Forewarn Notes", "Created", "Contact Attempts", "Contact Outcome", "Phone", "Email", "Property", "Message"],
    ...scope.map((lead) => [
      lead.name,
      lead.assignedTo || "Unassigned",
      lead.source,
      statusLabel(lead.status),
      lead.forewarnStatus === "pass" ? "Pass" : lead.forewarnStatus === "fail" ? "Fail" : "Not checked",
      lead.forewarnNotes,
      lead.createdAt ? dateOnlyLabel(lead.createdAt.slice(0, 10)) : "",
      lead.contactAttempts || 0,
      ["doNotContact", "archived"].includes(lead.status) ? "Archived" : madeContact(lead) ? "Made contact" : lead.status === "noContact" ? "No contact made" : "Not worked yet",
      cleanLeadPhone(lead.phone),
      lead.email,
      lead.property,
      lead.message,
    ]),
  ]);
}

function moveFollowUp(leadId, days) {
  const lead = leads.find((entry) => entry.id === Number(leadId));
  if (!lead) return;
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + Number(days));
  lead.nextFollowUpDate = dateKey(nextDate);
  addActivity(lead, `Follow-up moved to ${dateOnlyLabel(lead.nextFollowUpDate)}.`);
  saveAndSync();
  renderAll();
}

function loadSampleEmail() {
  document.querySelector("#leadEmailText").value = `Zillow lead notification
Name: Jordan Smith
Phone: 717-555-0199
Email: jordan@example.com
Property: 88 Meadow Lane, Manheim, PA
Message: I am pre-approved and would like to tour this home today if possible.
Price: $425,000`;
}

async function processClaimLink() {
  const params = new URLSearchParams(window.location.search);
  const claimId = params.get("claim");
  const owner = params.get("owner");
  if (!claimId || !owner) return;
  try {
    const result = await appApiRequest(`/api/claim-lead?claim=${encodeURIComponent(claimId)}&owner=${encodeURIComponent(owner)}`);
    myOwner = owner;
    localStorage.setItem(MY_OWNER_KEY, myOwner);
    await refreshFromCloud({ silent: true });
    switchView("myLeads");
    showToast(`Lead claimed for ${owner}.${claimConfirmationSummary(result.confirmation)}`);
  } catch (error) {
    showToast(error.message);
  } finally {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

function processViewLeadLink() {
  const params = new URLSearchParams(window.location.search);
  const leadId = params.get("lead");
  if (!leadId || params.get("claim")) return;
  const lead = leads.find((entry) => String(entry.id) === String(leadId));
  if (lead) {
    switchView("inbox");
    openLeadDialog(lead);
  } else {
    showToast("That lead could not be found in the current workspace.");
  }
  window.history.replaceState({}, document.title, window.location.pathname);
}

document.addEventListener("click", (event) => {
  if (event.target.closest("#reviewRecentDuplicates") && canManageAll()) {
    document.querySelector("#duplicateSearch").value = "";
    document.querySelector("#includeArchivedDuplicates").checked = false;
    duplicateSearchStarted = true;
    recentDuplicatesOnly = true;
    switchView("team");
    document.querySelector("#duplicateSearch").closest(".panel").scrollIntoView({ block: "start" });
    return;
  }
  const duplicateAction = event.target.closest("[data-duplicate-action]");
  if (duplicateAction) {
    void actOnDuplicate(duplicateAction);
    return;
  }
  const copyFunnel = event.target.closest("[data-copy-funnel]");
  if (copyFunnel) {
    const subject = copyFunnel.dataset.copyFunnel === "subject";
    void copyDraftField(copyFunnel.closest(".funnel-email-preview").querySelector(subject ? "[data-funnel-subject]" : "[data-funnel-body]"), subject ? "Subject" : "Message");
    return;
  }
  const weekButton = event.target.closest("[data-follow-up-week]");
  if (weekButton) {
    const direction = weekButton.dataset.followUpWeek;
    followUpWeekOffset = direction === "current" ? 0 : followUpWeekOffset + (direction === "next" ? 1 : -1);
    renderFollowUpCalendar();
    return;
  }
  const leadSelection = event.target.closest("[data-select-lead]");
  if (leadSelection) {
    const id = String(leadSelection.dataset.selectLead);
    if (selectedLeadIds.has(id)) selectedLeadIds.delete(id);
    else selectedLeadIds.add(id);
    renderInbox();
    return;
  }

  const selectAllVisible = event.target.closest("#selectVisibleUnclaimed");
  if (selectAllVisible) {
    const ids = String(selectAllVisible.dataset.visibleLeadIds || "").split(",").filter(Boolean);
    const shouldSelect = ids.some((id) => !selectedLeadIds.has(id));
    ids.forEach((id) => shouldSelect ? selectedLeadIds.add(id) : selectedLeadIds.delete(id));
    renderInbox();
    return;
  }

  const claimSelected = event.target.closest("#claimSelectedLeadsButton");
  if (claimSelected && !claimSelected.disabled) {
    claimSelectedLeads();
    return;
  }

  const inboxViewButton = event.target.closest("[data-inbox-view]");
  const inboxViewLink = event.target.closest("[data-inbox-view-link]");
  if (inboxViewButton || inboxViewLink) {
    inboxView = (inboxViewButton?.dataset.inboxView || inboxViewLink?.dataset.inboxViewLink || "active");
    inboxPage = 1;
    statusFilter = "all";
    document.querySelector("#leadStatusFilter").value = "all";
    renderInbox();
  }

  const inboxPageButton = event.target.closest("[data-inbox-page]");
  if (inboxPageButton && !inboxPageButton.disabled) {
    inboxPage = Number(inboxPageButton.dataset.inboxPage || 1);
    renderInbox();
    document.querySelector("#inboxView")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const nav = event.target.closest("[data-view]");
  if (nav) switchView(nav.dataset.view);

  const editLead = event.target.closest("[data-edit-lead]");
  if (editLead) {
    const lead = visibleLeads().find((entry) => String(entry.id) === editLead.dataset.editLead);
    if (lead) openLeadDialog(lead);
    else showToast("This lead is no longer available. Refresh cloud data and try again.");
    return;
  }

  const acknowledgeFunnel = event.target.closest("[data-ack-funnel]");
  if (acknowledgeFunnel) {
    acknowledgeFunnelCompletion(acknowledgeFunnel.dataset.ackFunnel);
    return;
  }

  const openLead = event.target.closest("[data-open-lead]");
  if (openLead && !event.target.closest("button, a, input, select, textarea")) {
    const lead = visibleLeads().find((entry) => String(entry.id) === openLead.dataset.openLead);
    if (lead) openLeadDialog(lead);
  }

  const attemptLead = event.target.closest("[data-attempt-lead]");
  if (attemptLead) logContactAttempt(attemptLead.dataset.attemptLead, attemptLead.dataset.attemptType);

  const undoAttempt = event.target.closest("[data-undo-attempt-lead]");
  if (undoAttempt) undoLastContactAttempt(undoAttempt.dataset.undoAttemptLead);

  const archiveButton = event.target.closest("[data-archive-lead]");
  if (archiveButton) archiveLead(archiveButton.dataset.archiveLead);

  const claim = event.target.closest("[data-claim-lead]");
  if (claim) claimLead(claim.dataset.claimLead, claim.dataset.member);

  const status = event.target.closest("[data-status-lead]");
  if (status) updateLeadStatus(status.dataset.statusLead, status.dataset.status);

  const response = event.target.closest("[data-response-lead]");
  if (response) updateResponseMilestone(response.dataset.responseLead, response.dataset.response);

  const toggleTeam = event.target.closest("[data-toggle-team]");
  if (toggleTeam) toggleTeamMember(toggleTeam.dataset.toggleTeam);

  const editTeam = event.target.closest("[data-edit-team]");
  if (editTeam) openTeamDialog(team.find((member) => member.id === Number(editTeam.dataset.editTeam)));

  const inviteTeam = event.target.closest("[data-invite-team]");
  if (inviteTeam) sendTeamInvite(inviteTeam.dataset.inviteTeam);

  const ownerDownload = event.target.closest("[data-download-owner]");
  if (ownerDownload) downloadOwnerLeads(ownerDownload.dataset.downloadOwner);

  const followUpButton = event.target.closest("[data-followup-lead]");
  if (followUpButton) moveFollowUp(followUpButton.dataset.followupLead, followUpButton.dataset.days);

  const draftButton = event.target.closest("[data-draft-type]");
  if (draftButton) prepareEngagementDraft(draftButton.dataset.draftType);

  const closeDialogButton = event.target.closest("[data-close-dialog]");
  if (closeDialogButton) {
    event.preventDefault();
    event.stopPropagation();
    const dialog = closeDialogButton.closest("dialog");
    if (dialog?.id === "teamDialog") {
      window.clearTimeout(teamFormAutoSaveTimer);
      const form = document.querySelector("#teamForm");
      form.elements.email.setCustomValidity("");
      if (!saveTeamMember(form, { close: true, toast: true }) && form.elements.email.validity.valid) dialog.close();
      return;
    }
    if (dialog?.open) dialog.close();
    if (dialog?.id === "leadDialog") {
      window.clearTimeout(leadFormAutoSaveTimer);
      try {
        saveLead(document.querySelector("#leadForm"), { activity: false, silent: true });
      } catch (error) {
        showToast(`Lead saved locally; the window was closed. ${error.message}`);
      }
    }
  }
});

document.querySelector("#openLeadForm").addEventListener("click", () => openLeadDialog());
document.querySelector("#leadForm").addEventListener("submit", (event) => {
  event.preventDefault();
});
document.querySelector("#leadForm").addEventListener("input", scheduleLeadFormAutoSave);
document.querySelector("#leadForm").addEventListener("change", scheduleLeadFormAutoSave);
document.querySelector("#addLeadNoteButton").addEventListener("click", addLeadNote);
document.querySelector("#logContactAttemptButton").addEventListener("click", () => {
  const form = document.querySelector("#leadForm");
  window.clearTimeout(leadFormAutoSaveTimer);
  const lead = saveLead(form, { activity: false, silent: true });
  if (lead) logContactAttempt(lead.id);
  else showToast("Enter the lead's details before logging a contact attempt.");
});
document.querySelector("#mergeDuplicateLeadButton").addEventListener("click", mergeDuplicateLead);
document.querySelector("#findDuplicatesButton").addEventListener("click", () => {
  recentDuplicatesOnly = false;
  duplicateSearchStarted = true;
  renderDuplicateSearch();
});
document.querySelector("#scanDuplicatesButton").addEventListener("click", () => {
  recentDuplicatesOnly = false;
  document.querySelector("#duplicateSearch").value = "";
  duplicateSearchStarted = true;
  renderDuplicateSearch();
});
document.querySelector("#duplicateSearch").addEventListener("search", () => {
  recentDuplicatesOnly = false;
  duplicateSearchStarted = true;
  renderDuplicateSearch();
});
document.querySelector("#includeArchivedDuplicates").addEventListener("change", renderDuplicateSearch);
document.querySelector("#resendLeadButton").addEventListener("click", (event) => {
  resendLeadNotifications(event.currentTarget.dataset.resendLead);
});
document.querySelector("#copyDraftButton").addEventListener("click", () => copyDraftField(document.querySelector("#engagementDraft"), "Message"));
document.querySelector("#copySubjectButton").addEventListener("click", () => copyDraftField(document.querySelector("#engagementSubject"), "Subject"));
document.querySelector("#sendLeadEmailButton").addEventListener("click", sendEngagementEmail);
document.querySelector("#openTextDraftButton").addEventListener("click", openTextDraft);
document.querySelector("#openEmailDraftButton").addEventListener("click", openEmailDraft);

document.querySelector("#addTeamMember").addEventListener("click", () => openTeamDialog());
document.querySelector("#teamForm").addEventListener("submit", (event) => {
  event.preventDefault();
  window.clearTimeout(teamFormAutoSaveTimer);
  saveTeamMember(event.currentTarget, { close: true, toast: true });
});
document.querySelector("#teamDialog").addEventListener("close", () => window.clearTimeout(teamFormAutoSaveTimer));
document.querySelector("#teamForm").addEventListener("input", scheduleTeamFormAutoSave);
document.querySelector("#teamForm").addEventListener("change", scheduleTeamFormAutoSave);

document.querySelector("#parseEmailButton").addEventListener("click", createLeadFromEmail);
document.querySelector("#createParsedLeadButton").addEventListener("click", createParsedLeadAndNotify);
document.querySelector("#cancelParsedLeadButton").addEventListener("click", resetParsedLeadIntake);
document.querySelector("#loadSampleButton").addEventListener("click", loadSampleEmail);
document.querySelector("#leadSearch").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  inboxPage = 1;
  renderInbox();
});
document.querySelector("#leadStatusFilter").addEventListener("change", (event) => {
  statusFilter = event.target.value;
  inboxPage = 1;
  renderInbox();
});
document.querySelector("#ownerFilter").addEventListener("change", (event) => {
  ownerFilter = event.target.value;
  inboxPage = 1;
  renderInbox();
});
document.querySelector("#myOwnerSelect").addEventListener("change", (event) => {
  myOwner = event.target.value;
  localStorage.setItem(MY_OWNER_KEY, myOwner);
  renderAll();
});
document.querySelector("#accountRoleSelect").addEventListener("change", (event) => {
  accountRole = event.target.value;
  localStorage.setItem(ACCOUNT_ROLE_KEY, accountRole);
  renderAll();
});
document.querySelector("#workflowOwnerSelect").addEventListener("change", (event) => {
  workflowOwner = event.target.value;
  renderWorkflow();
});
document.querySelector("#reportRangeSelect").addEventListener("change", (event) => {
  reportRange = event.target.value;
  renderReports();
});
document.querySelector("#funnelReportOwner").addEventListener("change", renderFunnelLeadReport);
document.querySelector("#reportViewSelect").addEventListener("change", renderReports);
document.querySelector("#downloadMyLeads").addEventListener("click", () => downloadOwnerLeads(myOwner));
document.querySelector("#downloadReportButton").addEventListener("click", downloadLeadPerformanceReport);
document.querySelector("#downloadWorkflowOwner").addEventListener("click", () => downloadOwnerLeads(workflowOwner));
document.querySelector("#downloadOwnerButton").addEventListener("click", () => downloadOwnerLeads(document.querySelector("#downloadOwnerSelect").value));
document.querySelector("#exportButton").addEventListener("click", exportData);
document.querySelector("#importInput").addEventListener("change", (event) => {
  if (event.target.files[0]) importData(event.target.files[0]);
});
document.querySelector("#csvImportInput").addEventListener("change", (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (file) importFiveStreetCsv(file);
});
document.querySelector("#authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.querySelector("#authEmail").value.trim();
  const password = document.querySelector("#authPassword").value;
  if (!email || !password) {
    showToast("Enter an email and password.");
    return;
  }
  if (authBusy) return;
  authBusy = true;
  renderSyncStatus();
  try {
    await signIn(email, password);
  } catch (error) {
    showToast(`Sign in failed: ${error.message}`);
  } finally {
    authBusy = false;
    renderSyncStatus();
  }
});
document.querySelector("#createAccountButton").addEventListener("click", async () => {
  const email = document.querySelector("#authEmail").value.trim();
  const password = document.querySelector("#authPassword").value;
  if (!email || !password) {
    showToast("Enter an email and password first.");
    return;
  }
  try {
    await createAccount(email, password);
  } catch (error) {
    showToast(`Account could not be created: ${error.message}`);
  }
});
document.querySelector("#forgotPasswordButton").addEventListener("click", async () => {
  const email = document.querySelector("#authEmail").value.trim();
  if (!email) {
    showToast("Enter your email first, then choose Forgot password.");
    return;
  }
  try {
    await requestPasswordReset(email);
  } catch (error) {
    showToast(`Reset email could not be sent: ${error.message}`);
  }
});
document.querySelector("#passwordResetForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.querySelector("#newPassword").value;
  const confirmation = document.querySelector("#confirmNewPassword").value;
  if (password.length < 8) {
    showToast("Use a password with at least 8 characters.");
    return;
  }
  if (password !== confirmation) {
    showToast("The passwords do not match.");
    return;
  }
  try {
    await updatePassword(password);
    event.target.reset();
  } catch (error) {
    showToast(`Password could not be updated: ${error.message}`);
  }
});
document.querySelector("#refreshCloudButton").addEventListener("click", async () => {
  if (cloudRefreshPromise) return;
  renderSyncStatus();
  await refreshFromCloud();
});
document.querySelector("#toggleAccountPanel").addEventListener("click", () => {
  mobileAccountExpanded = !mobileAccountExpanded;
  renderSyncStatus();
});
document.querySelector("#enablePushButton").addEventListener("click", enablePushAlerts);
document.querySelector("#disconnectPushButton").addEventListener("click", disconnectDevicePush);
document.querySelector("#testPushButton").addEventListener("click", sendTestPush);
document.querySelector("#signOutButton").addEventListener("click", () => {
  saveCloudSession(null);
  showToast("Signed out. This browser is back in local mode.");
});
document.querySelector("#notificationTemplate").addEventListener("change", (event) => {
  settings.notificationTemplate = event.target.value;
  saveAndSync();
});
document.querySelector("#allowReclaim").addEventListener("change", (event) => {
  settings.allowReclaim = event.target.checked;
  saveAndSync();
});
document.querySelector("#notifyAll").addEventListener("change", (event) => {
  settings.notifyAll = event.target.checked;
  saveAndSync();
});
document.querySelector("#funnelAutomationEnabled").addEventListener("change", (event) => {
  settings.funnelAutomationEnabled = event.target.checked;
  saveAndSync();
  renderSettings();
  showToast(event.target.checked
    ? "Funnel scheduling enabled. Enrolled leads will receive emails on their scheduled dates."
    : "Automated lead emails paused for the whole team.");
});
document.querySelector("#mySignatureForm").addEventListener("submit", saveMySignature);
document.querySelector("#mySignatureForm").addEventListener("input", renderMySignaturePreview);
document.querySelector("#funnelTemplateForm").addEventListener("submit", saveFunnelTemplates);
document.querySelector("#resetFunnelTemplates").addEventListener("click", resetFunnelTemplates);

const authCallback = processAuthCallback();
renderAll();
async function startLeadRelay() {
  if (navigator.storage?.persist) {
    try { await navigator.storage.persist(); } catch {}
  }
  await restoreRetainedWorkspace();
  renderAll();
  if (cloudSession?.access_token && !passwordRecoveryMode) {
    try {
      await ensureValidCloudSession();
      await refreshFromCloud({ silent: true });
      await maintainPushRegistration();
    } catch (error) {
      // Keep the restored workspace visible even when the phone wakes without
      // a connection or its cloud session needs attention.
      if (error.sessionInvalid) showToast("Your saved leads are visible. Sign in again when you are ready to reconnect.");
    }
  }
  await updatePushStatus();
  await processClaimLink();
  processViewLeadLink();
}
startLeadRelay();
if (authCallback?.type === "confirmation") showToast("Email confirmed. You are signed in to Lead Relay.");
if (authCallback?.type === "recovery") showToast("Recovery link accepted. Choose a new password below.");
if (authCallback?.error) showToast(`This sign-in link could not be used: ${authCallback.error}`);
checkForAppUpdate({ silent: true });
window.setInterval(() => checkForAppUpdate({ silent: true }), 5 * 60 * 1000);
window.setInterval(safeAutoRefreshFromCloud, 30 * 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    checkForAppUpdate({ silent: true });
    reconnectAndRefresh();
  }
});
window.addEventListener("pageshow", () => {
  checkForAppUpdate({ silent: true });
  reconnectAndRefresh();
  maintainPushRegistration();
});
window.addEventListener("focus", reconnectAndRefresh);
window.addEventListener("online", reconnectAndRefresh);
