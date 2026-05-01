const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, trim: true },
    type: { type: String, enum: ['channel', 'dm'], required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

channelSchema.index({ workspace: 1, type: 1, name: 1 });
channelSchema.index({ workspace: 1, type: 1, participants: 1 });

module.exports = mongoose.model('Channel', channelSchema);
