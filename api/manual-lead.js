const {
  getWorkspace,
  handleOptions,
  leadFromPayload,
  routeRepeatLead,
  notifyActiveTeam,
  recordNotificationDelivery,
  parseBody,
  readBody,
  saveWorkspace,
  verifyUserToken,
} = require("./_lead-router-lib");

module.exports = async function handler(request, response) {
  if (handleOptions(request, response)) return;

  if (request.method !== "POST") {
    response.status(405).json({ ok: false, error: "Use POST to create a lead." });
    return;
  }

  try {
    const token = String(request.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const user = await verifyUserToken(token);
    const payload = parseBody(await readBody(request), request.headers["content-type"] || "");
    const workspace = await getWorkspace();
    workspace.leads = Array.isArray(workspace.leads) ? workspace.leads : [];
    workspace.team = Array.isArray(workspace.team) ? workspace.team : [];
    workspace.settings = workspace.settings || {};

    const lead = leadFromPayload(payload);
    const email = String(user.email || "").trim().toLowerCase();
    const member = workspace.team.find((entry) => String(entry.email || "").trim().toLowerCase() === email && email);
    const canNotifyTeam = email === "lisanaplesrealtor@gmail.com" || member?.accessRole === "Full access" || member?.status === "Admin only";
    const personalLead = payload.personalLead === true || !canNotifyTeam;
    const assignedTo = personalLead ? "" : String(payload.assignedTo || "").trim();
    if (assignedTo && !workspace.team.some((entry) => entry.name === assignedTo)) {
      return response.status(400).json({ ok: false, error: "Choose an existing team member." });
    }
    if (personalLead && !member?.name) return response.status(403).json({ ok: false, error: "Sign in with your team email to add a lead." });
    const recentDuplicate = workspace.leads.find((entry) => {
      if (personalLead && (entry.assignedTo !== member.name || entry.status === "archived")) return false;
      const age = Date.now() - Date.parse(entry.createdAt || 0);
      if (!Number.isFinite(age) || age < 0 || age > 15 * 60 * 1000) return false;
      const sameEmail = lead.email && String(entry.email || "").trim().toLowerCase() === String(lead.email).trim().toLowerCase();
      const samePhone = lead.phone && String(entry.phone || "").replace(/\D/g, "") === String(lead.phone).replace(/\D/g, "");
      const normalizedName = String(lead.name || "").trim().toLowerCase();
      const sameName = normalizedName && !/^(new lead|new buyer|new seller|unknown)$/.test(normalizedName)
        && String(entry.name || "").trim().toLowerCase() === normalizedName;
      const sameProperty = String(entry.property || "").trim().toLowerCase() === String(lead.property || "").trim().toLowerCase();
      const sameMessage = String(entry.message || "").trim() && String(entry.message || "").trim() === String(lead.message || "").trim();
      const conflictingPhone = entry.phone && lead.phone && !samePhone;
      const conflictingEmail = entry.email && lead.email && !sameEmail;
      const contactMatches = [sameEmail, samePhone, sameName].filter(Boolean).length;
      return !conflictingPhone && !conflictingEmail && (sameMessage || (contactMatches >= 2 && sameProperty));
    });
    if (recentDuplicate) {
      response.status(200).json({ ok: true, leadId: recentDuplicate.id, lead: recentDuplicate, duplicateSubmission: true, repeatLead: Boolean(recentDuplicate.isRepeat), notifications: [] });
      return;
    }
    if (personalLead) {
      lead.assignedTo = member.name;
      lead.status = "claimed";
      lead.claimedAt = new Date().toISOString().slice(0, 10);
      workspace.leads.unshift(lead);
      await saveWorkspace(workspace);
      return response.status(200).json({ ok: true, leadId: lead.id, lead, personalLead, notifications: [] });
    }
    const previousLead = routeRepeatLead(workspace, lead);
    if (assignedTo && !previousLead) {
      lead.assignedTo = assignedTo;
      lead.status = "claimed";
      lead.claimedAt = new Date().toISOString().slice(0, 10);
    }
    const savedLead = previousLead || lead;
    savedLead.activity.unshift({
      at: new Date().toISOString(),
      text: previousLead ? "Repeat inquiry added to this existing lead from pasted email inside Lead Relay." : "Lead created from pasted email inside Lead Relay.",
    });
    if (!previousLead) workspace.leads.unshift(lead);
    const notificationLead = previousLead ? { ...lead, id: savedLead.id, assignedTo: savedLead.assignedTo, isRepeat: true } : lead;
    const notifications = await notifyActiveTeam(workspace, notificationLead, { ownerOnly: Boolean(assignedTo) });
    recordNotificationDelivery(savedLead, notifications, "Initial lead notification");
    savedLead.activity.unshift({
      at: new Date().toISOString(),
      text: previousLead
        ? `Repeat-inquiry notification attempted only for ${savedLead.assignedTo}. No duplicate lead was created.`
        : `Email/push notification attempted for ${notifications.length} team member(s).`,
    });

    await saveWorkspace(workspace);
    response.status(200).json({ ok: true, leadId: savedLead.id, lead: savedLead, repeatLead: Boolean(previousLead), existingLeadUpdated: Boolean(previousLead), notifications });
  } catch (error) {
    response.status(500).json({ ok: false, error: error.message });
  }
};
