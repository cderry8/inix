const { verifyAccess } = require('../utils/jwt');
const User = require('../models/User');

function initSocket(io) {
  const onlineByWorkspace = new Map();

  function addOnline(workspaceId, user) {
    const key = workspaceId.toString();
    if (!onlineByWorkspace.has(key)) onlineByWorkspace.set(key, new Map());
    const m = onlineByWorkspace.get(key);
    m.set(user.id, { id: user.id, name: user.name });
  }

  function removeOnline(workspaceId, userId) {
    const key = workspaceId.toString();
    const m = onlineByWorkspace.get(key);
    if (!m) return;
    m.delete(userId);
    if (m.size === 0) onlineByWorkspace.delete(key);
  }

  function listOnline(workspaceId) {
    const m = onlineByWorkspace.get(workspaceId.toString());
    if (!m) return [];
    return [...m.values()];
  }

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      const payload = verifyAccess(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(payload.sub).select('name email');
      if (!user) return next(new Error('Unauthorized'));
      socket.data.userId = user._id.toString();
      socket.data.userName = user.name;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const uid = socket.data.userId;
    const name = socket.data.userName;

    socket.on('join_workspace', (payload) => {
      const { workspaceId } = payload || {};
      if (!workspaceId) return;
      socket.join(`ws:${workspaceId}`);
      addOnline(workspaceId, { id: uid, name });
      io.to(`ws:${workspaceId}`).emit('presence_update', {
        workspaceId,
        online: listOnline(workspaceId),
      });
    });

    socket.on('leave_workspace', (payload) => {
      const { workspaceId } = payload || {};
      if (!workspaceId) return;
      socket.leave(`ws:${workspaceId}`);
      removeOnline(workspaceId, uid);
      io.to(`ws:${workspaceId}`).emit('presence_update', {
        workspaceId,
        online: listOnline(workspaceId),
      });
    });

    socket.on('join_document', (payload) => {
      const { documentId, workspaceId } = payload || {};
      if (!documentId) return;
      socket.join(`doc:${documentId}`);
      if (workspaceId) {
        io.to(`doc:${documentId}`).emit('document_presence', {
          documentId,
          user: { id: uid, name },
          joined: true,
        });
      }
    });

    socket.on('leave_document', (payload) => {
      const { documentId, workspaceId } = payload || {};
      if (!documentId) return;
      socket.leave(`doc:${documentId}`);
      if (workspaceId) {
        io.to(`doc:${documentId}`).emit('document_presence', {
          documentId,
          user: { id: uid, name },
          joined: false,
        });
      }
    });

    socket.on('document_update', (payload) => {
      const { documentId, content, title } = payload || {};
      if (!documentId) return;
      socket.to(`doc:${documentId}`).emit('document_update', {
        documentId,
        content,
        title,
        from: { id: uid, name },
      });
    });

    socket.on('document_cursor', (payload) => {
      const { documentId, selection } = payload || {};
      if (!documentId) return;
      socket.to(`doc:${documentId}`).emit('document_cursor', {
        documentId,
        user: { id: uid, name },
        selection,
      });
    });

    socket.on('document_typing', (payload) => {
      const { documentId, typing } = payload || {};
      if (!documentId) return;
      socket.to(`doc:${documentId}`).emit('document_typing', {
        documentId,
        user: { id: uid, name },
        typing: !!typing,
      });
    });

    socket.on('chat_typing', (payload) => {
      const { channelId, workspaceId, typing } = payload || {};
      if (!channelId || !workspaceId) return;
      socket.to(`ws:${workspaceId}`).emit('chat_typing', {
        channelId,
        user: { id: uid, name },
        typing: !!typing,
      });
    });

    socket.on('disconnecting', () => {
      for (const room of socket.rooms) {
        if (room.startsWith('ws:')) {
          const workspaceId = room.slice(3);
          removeOnline(workspaceId, uid);
          io.to(room).emit('presence_update', {
            workspaceId,
            online: listOnline(workspaceId),
          });
        }
      }
    });
  });

  return { listOnline };
}

module.exports = { initSocket };
