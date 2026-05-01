const mongoose = require('mongoose');
const Channel = require('../models/Channel');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/activity');

async function listChannels(req, res, next) {
  try {
    const channels = await Channel.find({
      workspace: req.workspace._id,
      type: 'channel',
    }).sort({ name: 1 });
    res.json(channels);
  } catch (e) {
    next(e);
  }
}

async function createChannel(req, res, next) {
  try {
    if (!['owner', 'admin'].includes(req.workspaceRole)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const { name } = req.body;
    const ch = await Channel.create({
      workspace: req.workspace._id,
      name: name.toLowerCase().replace(/\s+/g, '-'),
      type: 'channel',
      participants: [],
    });
    await logActivity(req.workspace._id, req.userId, 'channel_created', 'Channel', ch._id, { name });
    res.status(201).json(ch);
  } catch (e) {
    next(e);
  }
}

async function listMessages(req, res, next) {
  try {
    const { channelId } = req.params;
    const channel = await Channel.findOne({
      _id: channelId,
      workspace: req.workspace._id,
    });
    if (!channel) return res.status(404).json({ error: 'Channel not found' });
    if (channel.type === 'dm') {
      const ok = channel.participants.some((p) => p.toString() === req.userId);
      if (!ok) return res.status(403).json({ error: 'Forbidden' });
    }
    const messages = await Message.find({ channel: channelId })
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('sender', 'name email avatar');
    res.json(messages.reverse());
  } catch (e) {
    next(e);
  }
}

async function postMessage(req, res, next) {
  try {
    const { channelId } = req.params;
    const { content, mentions = [] } = req.body;
    const channel = await Channel.findOne({
      _id: channelId,
      workspace: req.workspace._id,
    });
    if (!channel) return res.status(404).json({ error: 'Channel not found' });
    if (channel.type === 'dm') {
      const ok = channel.participants.some((p) => p.toString() === req.userId);
      if (!ok) return res.status(403).json({ error: 'Forbidden' });
    }
    const msg = await Message.create({
      workspace: req.workspace._id,
      channel: channelId,
      sender: req.userId,
      content,
      mentions,
    });
    const populated = await Message.findById(msg._id).populate('sender', 'name email avatar');
    for (const uid of mentions) {
      if (uid.toString() === req.userId) continue;
      await Notification.create({
        user: uid,
        type: 'mention',
        message: `${populated.sender.name} mentioned you`,
        link: `/w/${req.workspace._id}/chat?channel=${channelId}`,
        meta: { channelId, messageId: msg._id },
      });
    }
    await logActivity(req.workspace._id, req.userId, 'message_sent', 'Message', msg._id, {});
    const io = req.app.get('io');
    if (io) {
      io.to(`ws:${req.workspace._id}`).emit('new_message', {
        channelId,
        message: populated,
      });
    }
    res.status(201).json(populated);
  } catch (e) {
    next(e);
  }
}

async function listDmChannels(req, res, next) {
  try {
    const uid = req.userId;
    const dms = await Channel.find({
      workspace: req.workspace._id,
      type: 'dm',
      participants: uid,
    }).populate('participants', 'name email avatar');
    res.json(dms);
  } catch (e) {
    next(e);
  }
}

async function getOrCreateDm(req, res, next) {
  try {
    const { otherUserId } = req.body;
    if (!otherUserId || otherUserId === req.userId) {
      return res.status(400).json({ error: 'invalid user' });
    }
    const a = new mongoose.Types.ObjectId(req.userId);
    const b = new mongoose.Types.ObjectId(otherUserId);
    const pair = [a, b].sort((x, y) => x.toString().localeCompare(y.toString()));
    let dm = await Channel.findOne({
      workspace: req.workspace._id,
      type: 'dm',
      participants: { $all: pair, $size: 2 },
    });
    if (!dm) {
      dm = await Channel.create({
        workspace: req.workspace._id,
        name: `dm-${pair.join('-')}`,
        type: 'dm',
        participants: pair,
      });
    }
    const populated = await Channel.findById(dm._id).populate('participants', 'name email avatar');
    res.json(populated);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listChannels,
  createChannel,
  listMessages,
  postMessage,
  listDmChannels,
  getOrCreateDm,
};
