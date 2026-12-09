const {
  getWorkspace,
  handleOptions,
  parseBody,
  readBody,
  saveWorkspace,
  verifyUserToken,
} = require("./_lead-router-lib");

function newestDate(values) {
  return values.filter(Boolean).sort().at(-1) || "";
}

module.exports = async function handler(request, response) {
  if (handleOptions(request, response)) return;
  if (request.method !== "POST") {
    response.status(405).json({ ok: false, error: "Use POST to merge leads." });
    return;
  }
  try {
    const token = String(request.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const user = await verifyUserToken(token);
    const body = parseBody(await readBody(request), request.headers["content-type"] || "");
    const workspace = await getWorkspace();
    const email = String(user.email || "").trim().toLowerCase();
    const member = (workspace.team || []).find((entry) => email && String(entry.email || "").trim().toLowerCase() === email);
    if (email !== "lisanaplesrealtor@gmail.com" && member?.accessRole !== "Full access" && member?.status !== "Admin only") {
      return response.status(403).json({ ok: false, error: "Master account access is required to merge leads." });
    }
    const owner = String(body.owner || "").trim();
    if (owner && !(workspace.team || []).some((entry) => entry.name === owner)) {
      return response.status(400).json({ ok: false, error: "Choose an existing team member." });
    }
    const leads = Array.isArray(workspace.leads) ? workspace.leads : [];
    if (body.action === "assign" || body.action === "archive") {
      const lead = leads.find((entry) => String(entry.id) === String(body.leadId));
      if (!lead || lead.mergedIntoLeadId || lead.status === "archived") {
        return response.status(409).json({ ok: false, error: "This record is no longer active. Refresh and try again." });
      }
      const now = new Date().toISOString();
      let text;
      if (body.action === "archive") {
        lead.status = "archived";
        text = "Archived from duplicate search.";
      } else {
        lead.assignedTo = owner;
        if (owner && lead.status === "new") lead.status = "claimed";
        if (!owner && lead.status === "claimed") lead.status = "new";
        if (owner && !lead.claimedAt) lead.claimedAt = now.slice(0, 10);
        text = owner ? `Assigned to ${owner} from duplicate search.` : "Unassigned from duplicate search.";
      }
      lead.updatedAt = now;
      lead.activity = Array.isArray(lead.activity) ? lead.activity : [];
      lead.activity.unshift({ at: now, text });
      await saveWorkspace(workspace);
      return response.status(200).json({ ok: true, lead });
    }
    const primary = leads.find((entry) => String(entry.id) === String(body.primaryId));
    const duplicate = leads.find((entry) => String(entry.id) === String(body.duplicateId));
    if (!primary || !duplicate || String(primary.id) === String(duplicate.id)) {
      response.status(404).json({ ok: false, error: "Both lead records must exist in the shared workspace." });
      return;
    }
    if (String(duplicate.mergedIntoLeadId || "") === String(primary.id)) {
      response.status(200).json({ ok: true, primary, duplicate, alreadyMerged: true });
      return;
    }
    if (duplicate.mergedIntoLeadId) {
      response.status(409).json({ ok: false, error: "That duplicate was already merged into a different lead." });
      return;
    }
    if (primary.mergedIntoLeadId) {
      return response.status(409).json({ ok: false, error: "The record you chose to keep was already merged." });
    }

    ["phone", "email", "property", "price", "source", "type", "nextFollowUpDate", "firstAttemptedAt", "claimedAt", "firstContactedAt", "appointmentSetAt", "consultationCompletedAt", "convertedAt", "lostAt", "outcomeNotes"].forEach((key) => {
      if (!primary[key] && duplicate[key]) primary[key] = duplicate[key];
    });
    if (!primary.assignedTo && duplicate.assignedTo) primary.assignedTo = duplicate.assignedTo;
    if (["new", "claimed"].includes(primary.status) && !["new", "claimed", "archived"].includes(duplicate.status)) primary.status = duplicate.status;
    if (primary.status === "new" && duplicate.status === "claimed") primary.status = "claimed";
    if (duplicate.urgency === "Hot" || (duplicate.urgency === "Warm" && primary.urgency === "Nurture")) primary.urgency = duplicate.urgency;
    if (duplicate.message && !String(primary.message || "").includes(duplicate.message)) {
      primary.message = [primary.message, duplicate.message].filter(Boolean).join("\n\n--- Merged duplicate message ---\n");
    }
    primary.notes = [...(primary.notes || []), ...(duplicate.notes || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
    primary.activity = [...(primary.activity || []), ...(duplicate.activity || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
    primary.notificationHistory = [...(primary.notificationHistory || []), ...(duplicate.notificationHistory || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
    primary.contactAttempts = Number(primary.contactAttempts || 0) + Number(duplicate.contactAttempts || 0);
    primary.lastContactAttemptAt = newestDate([primary.lastContactAttemptAt, duplicate.lastContactAttemptAt]);
    primary.createdAt = [primary.createdAt, duplicate.createdAt].filter(Boolean).sort()[0] || primary.createdAt;
    primary.mergedLeadIds = [...new Set([...(primary.mergedLeadIds || []), duplicate.id, ...(duplicate.mergedLeadIds || [])])];

    const now = new Date().toISOString();
    if (owner) primary.assignedTo = owner;
    if (primary.assignedTo && primary.status === "new") primary.status = "claimed";
    if (primary.assignedTo && !primary.claimedAt) primary.claimedAt = now.slice(0, 10);
    primary.emailOptOut = Boolean(primary.emailOptOut || duplicate.emailOptOut || duplicate.status === "doNotContact");
    if (duplicate.status === "doNotContact") primary.status = "doNotContact";
    if (primary.emailOptOut) primary.funnelPaused = true;
    primary.repeatInquiries = [...(primary.repeatInquiries || []), ...(duplicate.repeatInquiries || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
    primary.automationHistory = [...(primary.automationHistory || []), ...(duplicate.automationHistory || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
    primary.updatedAt = now;
    primary.activity.unshift({ at: now, text: `Duplicate lead ${duplicate.name} merged into this record.${owner ? ` Assigned to ${owner}.` : ""}` });
    duplicate.status = "archived";
    duplicate.mergedIntoLeadId = primary.id;
    duplicate.updatedAt = now;
    duplicate.activity = Array.isArray(duplicate.activity) ? duplicate.activity : [];
    duplicate.activity.unshift({ at: now, text: `Merged into ${primary.name} (${primary.id}) and archived.` });

    await saveWorkspace(workspace);
    response.status(200).json({ ok: true, primary, duplicate });
  } catch (error) {
    response.status(500).json({ ok: false, error: error.message });
  }
};
