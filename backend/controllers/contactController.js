const Contact = require("../models/Contact");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, escapeRegex, getPagination } = require("../utils/validators");
const { logActivity, notifyAdmins } = require("../utils/activity");

// POST /api/contact  (public, rate limited) -> saves a contact message in MongoDB
const createContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name && !email && !subject && !message) throw httpError(400, "Request body is empty");
  const contact = await Contact.create({ name, email, subject, message });
  await notifyAdmins("New contact message", `${contact.name}: ${contact.subject}`, "contact", "/admin/messages");
  res.status(201).json({ success: true, message: "Thank you! Your message has been sent." });
});

// GET /api/contact (admin) ?keyword= &read=true|false &page= &limit=
const getContacts = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.keyword && String(req.query.keyword).trim()) {
    const rx = new RegExp(escapeRegex(String(req.query.keyword).trim()), "i");
    query.$or = [{ name: rx }, { email: rx }, { subject: rx }];
  }
  if (req.query.read === "true") query.read = true;
  if (req.query.read === "false") query.read = false;
  const { page, limit, skip } = getPagination(req.query, 10);
  const [data, total, unreadCount] = await Promise.all([
    Contact.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Contact.countDocuments(query),
    Contact.countDocuments({ read: false }),
  ]);
  res.status(200).json({ success: true, data, unreadCount, pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

// GET /api/contact/:id (admin)
const getContact = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid message ID format");
  const contact = await Contact.findById(req.params.id);
  if (!contact) throw httpError(404, "Message not found");
  res.status(200).json({ success: true, data: contact });
});

// PATCH /api/contact/:id/read (admin)
const markContactRead = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid message ID format");
  const contact = await Contact.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  if (!contact) throw httpError(404, "Message not found");
  res.status(200).json({ success: true, message: "Message marked as read", data: contact });
});

// DELETE /api/contact/:id (admin)
const deleteContact = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid message ID format");
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) throw httpError(404, "Message not found");
  await logActivity(req.user, "Deleted contact message", "Contact", contact.subject);
  res.status(200).json({ success: true, message: "Message deleted successfully" });
});

module.exports = { createContact, getContacts, getContact, markContactRead, deleteContact };
