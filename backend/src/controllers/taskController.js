const Task = require('../models/Task');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/activity');

async function list(req, res, next) {
  try {
    const tasks = await Task.find({ workspace: req.workspace._id })
      .sort({ status: 1, order: 1 })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');
    res.json(tasks);
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { title, description, assignedTo = [], status = 'todo' } = req.body;
    const maxOrder = await Task.findOne({ workspace: req.workspace._id, status }).sort({
      order: -1,
    });
    const order = (maxOrder?.order ?? -1) + 1;
    const task = await Task.create({
      workspace: req.workspace._id,
      title,
      description,
      assignedTo,
      status,
      order,
      createdBy: req.userId,
    });
    for (const uid of assignedTo) {
      if (uid.toString() === req.userId) continue;
      await Notification.create({
        user: uid,
        type: 'task_assigned',
        message: `You were assigned: ${title}`,
        link: `/w/${req.workspace._id}/tasks`,
        meta: { taskId: task._id },
      });
    }
    await logActivity(req.workspace._id, req.userId, 'task_created', 'Task', task._id, { title });
    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');
    res.status(201).json(populated);
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.taskId,
      workspace: req.workspace._id,
    });
    if (!task) return res.status(404).json({ error: 'Not found' });
    const { title, description, assignedTo, status, order } = req.body;
    const prevAssignees = new Set(task.assignedTo.map((id) => id.toString()));
    if (title != null) task.title = title;
    if (description != null) task.description = description;
    if (assignedTo != null) task.assignedTo = assignedTo;
    if (status != null) task.status = status;
    if (order != null) task.order = order;
    await task.save();
    if (assignedTo) {
      for (const uid of assignedTo) {
        if (!prevAssignees.has(uid.toString()) && uid.toString() !== req.userId) {
          await Notification.create({
            user: uid,
            type: 'task_assigned',
            message: `You were assigned: ${task.title}`,
            link: `/w/${req.workspace._id}/tasks`,
            meta: { taskId: task._id },
          });
        }
      }
    }
    await logActivity(req.workspace._id, req.userId, 'task_updated', 'Task', task._id, {});
    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');
    res.json(populated);
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.taskId,
      workspace: req.workspace._id,
    });
    if (!task) return res.status(404).json({ error: 'Not found' });
    await logActivity(req.workspace._id, req.userId, 'task_deleted', 'Task', task._id, {});
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

async function reorder(req, res, next) {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) return res.status(400).json({ error: 'items array required' });
    for (const it of items) {
      await Task.updateOne(
        { _id: it.id, workspace: req.workspace._id },
        { status: it.status, order: it.order }
      );
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create, update, remove, reorder };
