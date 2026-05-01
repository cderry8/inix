const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, required: true, trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
  },
  { timestamps: true }
);

folderSchema.index({ workspace: 1, parent: 1 });

module.exports = mongoose.model('Folder', folderSchema);
