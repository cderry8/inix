const Document = require('../models/Document');
const { logActivity } = require('../utils/activity');

const MAX_VERSIONS = 50;

function pushVersion(doc, content, userId) {
  const last = doc.versions[doc.versions.length - 1];
  if (!last || last.content !== content) {
    doc.versions.push({ content, editedBy: userId, createdAt: new Date() });
    if (doc.versions.length > MAX_VERSIONS) {
      doc.versions = doc.versions.slice(-MAX_VERSIONS);
    }
  }
}

async function list(req, res, next) {
  try {
    const { folder } = req.query;
    const q = { workspace: req.workspace._id };
    if (folder === 'null' || folder === '') q.folder = null;
    else if (folder) q.folder = folder;
    const docs = await Document.find(q).sort({ updatedAt: -1 }).populate('lastEditedBy', 'name');
    res.json(docs);
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { title, content = '', folder = null } = req.body;
    const doc = await Document.create({
      workspace: req.workspace._id,
      folder,
      title,
      content,
      lastEditedBy: req.userId,
      versions: [{ content, editedBy: req.userId, createdAt: new Date() }],
    });
    await logActivity(req.workspace._id, req.userId, 'document_created', 'Document', doc._id, {
      title,
    });
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
}

async function getOne(req, res, next) {
  try {
    const doc = await Document.findOne({
      _id: req.params.documentId,
      workspace: req.workspace._id,
    }).populate('lastEditedBy', 'name email');
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const doc = await Document.findOne({
      _id: req.params.documentId,
      workspace: req.workspace._id,
    });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    const { title, content, folder } = req.body;
    if (title != null) doc.title = title;
    if (folder !== undefined) doc.folder = folder;
    if (content != null) {
      pushVersion(doc, content, req.userId);
      doc.content = content;
    }
    doc.lastEditedBy = req.userId;
    await doc.save();
    await logActivity(req.workspace._id, req.userId, 'document_edited', 'Document', doc._id, {
      title: doc.title,
    });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const doc = await Document.findOneAndDelete({
      _id: req.params.documentId,
      workspace: req.workspace._id,
    });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    await logActivity(req.workspace._id, req.userId, 'document_deleted', 'Document', doc._id, {});
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create, getOne, update, remove, pushVersion };
