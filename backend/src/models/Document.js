const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema(
  {
    content: { type: String, default: '' },
    editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    versions: {
      type: [versionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

documentSchema.index({ workspace: 1, title: 'text', content: 'text' });

module.exports = mongoose.model('Document', documentSchema);
