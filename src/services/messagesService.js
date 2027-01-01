(function(global) {
  'use strict';

  const MESSAGES_KEY = 'scenestave_messages';

  // Permission matrix — who can message whom
  const CAN_MESSAGE = {
    super_admin:   ['super_admin','venue_manager','admin','client_admin','director','stage_manager','lighting','sound','wardrobe','props','set','board_member','actor','volunteer','donor','accounting_manager'],
    venue_manager: ['super_admin','venue_manager','admin','director','stage_manager','board_member','accounting_manager','client_admin'],
    admin:         ['super_admin','admin','venue_manager','director','stage_manager','lighting','sound','wardrobe','props','set','actor','volunteer','board_member','accounting_manager','client_admin'],
    client_admin:  ['super_admin','admin','client_admin','director','stage_manager'],
    board_member:  ['super_admin','admin','venue_manager','board_member'],
    director:      ['super_admin','admin','director','stage_manager','lighting','sound','wardrobe','props','set','actor'],
    stage_manager: ['super_admin','admin','director','stage_manager','lighting','sound','wardrobe','props','set'],
    lighting:      ['super_admin','admin','director','stage_manager','lighting'],
    sound:         ['super_admin','admin','director','stage_manager','sound'],
    wardrobe:      ['super_admin','admin','director','stage_manager','wardrobe'],
    props:         ['super_admin','admin','director','stage_manager','props'],
    set:           ['super_admin','admin','director','stage_manager','set'],
    actor:         ['director','stage_manager'],
    volunteer:     ['super_admin','admin'],
    donor:         ['super_admin','admin'],
    accounting_manager: ['super_admin','admin','venue_manager'],
  };

  const load = () => {
    try {
      const raw = localStorage.getItem(MESSAGES_KEY);
      return raw ? JSON.parse(raw) : { threads: {} };
    } catch { return { threads: {} }; }
  };

  const save = (data) => {
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('messagesUpdated'));
      return true;
    } catch { return false; }
  };

  // Generate IDs
  const uid = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;

  // Create a new thread
  const createThread = ({ senderUser, recipientUsers, subject, body, productionId = null, productionTitle = null, messageType = 'message', invitation = null }) => {
    const data = load();
    const threadId = uid('thread');
    const msgId = uid('msg');
    const now = new Date().toISOString();

    const participants = [
      { id: senderUser.id, name: senderUser.name, role: senderUser.role },
      ...recipientUsers.map(u => ({ id: u.id, name: u.name, role: u.role })),
    ];

    const thread = {
      id: threadId,
      participants,
      participantIds: participants.map(p => p.id),
      subject: subject || '(No subject)',
      productionId,
      productionTitle,
      createdAt: now,
      updatedAt: now,
      messages: [{
        id: msgId,
        threadId,
        senderId: senderUser.id,
        senderName: senderUser.name,
        senderRole: senderUser.role,
        body,
        sentAt: now,
        readBy: [senderUser.id],
        messageType,
        invitation,
      }],
    };

    data.threads[threadId] = thread;
    save(data);
    return thread;
  };

  // Send a message in an existing thread
  const sendMessage = ({ threadId, senderUser, body }) => {
    const data = load();
    const thread = data.threads[threadId];
    if (!thread) return null;
    const now = new Date().toISOString();
    const msg = {
      id: uid('msg'),
      threadId,
      senderId: senderUser.id,
      senderName: senderUser.name,
      senderRole: senderUser.role,
      body,
      sentAt: now,
      readBy: [senderUser.id],
    };
    thread.messages.push(msg);
    thread.updatedAt = now;
    data.threads[threadId] = thread;
    save(data);
    return msg;
  };

  // Mark all messages in a thread as read by a user
  const markThreadRead = (threadId, userId) => {
    const data = load();
    const thread = data.threads[threadId];
    if (!thread) return;
    thread.messages = thread.messages.map(m => ({
      ...m,
      readBy: m.readBy.includes(userId) ? m.readBy : [...m.readBy, userId],
    }));
    data.threads[threadId] = thread;
    save(data);
  };

  // Get all threads for a user, sorted by most recent
  const getThreadsForUser = (userId) => {
    const data = load();
    return Object.values(data.threads)
      .filter(t => t.participantIds.includes(userId))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  };

  // Get unread count for a user across all threads
  const getUnreadCount = (userId) => {
    const data = load();
    let count = 0;
    Object.values(data.threads).forEach(thread => {
      if (!thread.participantIds.includes(userId)) return;
      thread.messages.forEach(msg => {
        if (!msg.readBy.includes(userId)) count++;
      });
    });
    return count;
  };

  // Get unread count for a specific thread
  const getThreadUnreadCount = (threadId, userId) => {
    const data = load();
    const thread = data.threads[threadId];
    if (!thread) return 0;
    return thread.messages.filter(m => !m.readBy.includes(userId)).length;
  };

  // Mark the last message in a thread as unread for a user
  const markThreadUnread = (threadId, userId) => {
    const data = load();
    const thread = data.threads[threadId];
    if (!thread) return;
    const msgs = thread.messages;
    if (msgs.length > 0) {
      msgs[msgs.length - 1].readBy = msgs[msgs.length - 1].readBy.filter(id => id !== userId);
    }
    data.threads[threadId] = thread;
    save(data);
  };

  // Delete a thread (super_admin only)
  const deleteThread = (threadId) => {
    const data = load();
    delete data.threads[threadId];
    save(data);
  };

  // Update invitation status on a specific message
  const updateMessageInvitation = (threadId, messageId, invitationUpdate) => {
    const data = load();
    const thread = data.threads[threadId];
    if (!thread) return;
    const msg = thread.messages.find(m => m.id === messageId);
    if (!msg || !msg.invitation) return;
    msg.invitation = { ...msg.invitation, ...invitationUpdate };
    data.threads[threadId] = thread;
    save(data);
  };

  // Same wording as the Messages screen uses for a time slot
  const fmtSlot = (slot) => {
    if (!slot?.date || !slot?.time) return 'Unknown time';
    try {
      const d = new Date(`${slot.date}T${slot.time}`);
      return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
        + ' at ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        + ` (${slot.duration} min)`;
    } catch { return `${slot.date} ${slot.time} (${slot.duration} min)`; }
  };

  // An actor's answer to an audition invitation: marks the invitation, posts the auto reply
  // and, when accepted, puts the audition on the production calendar and the actor's own.
  // Used by the Messages screen and by the theatre's browser when a performer answers from home.
  const applyInvitationResponse = ({ thread, msg, responder, status, slot }) => {
    const me = responder;
    // 1. Update invitation status in the message
    window.messagesService.updateMessageInvitation(thread.id, msg.id, {
      status,
      acceptedSlot: slot || null,
      respondedAt: new Date().toISOString(),
    });

    // 2. Send auto-reply in thread (notifies sender via unread badge)
    const replyText = status === 'accepted'
      ? `${me.name} accepted the audition invitation${slot ? ` for ${fmtSlot(slot)}` : ''}.`
      : `${me.name} declined the audition invitation.`;
    window.messagesService.sendMessage({ threadId: thread.id, senderUser: me, body: replyText });

    // 3. If accepted — write event to production.calendar[] in showsuite_productions
    if (status === 'accepted' && slot) {
      const inv = msg.invitation;
      console.log('[handleInvitationResponse] inv:', inv, 'status:', status, 'slot:', slot);

      if (!inv?.productionId) {
        console.error('[handleInvitationResponse] inv.productionId is missing — cannot write calendar event', inv);
      } else {
        const startDateTime = `${slot.date}T${slot.time}:00`;
        const endDateTime = new Date(new Date(startDateTime).getTime() + slot.duration * 60000).toISOString().slice(0, 16);

        // Write to production calendar — CalendarView reads from calendar_events_[prodId]
        try {
          const calKey = `calendar_events_${inv.productionId}`;
          const existingCalEvents = JSON.parse(localStorage.getItem(calKey) || '[]');
          const isThisAudition = (e) =>
            e && e.invitationThreadId === thread.id && e.attendees?.some(a => a.id === me.id);
          let auditionEvent = existingCalEvents.find(isThisAudition);
          if (!auditionEvent) {
            auditionEvent = {
              id: 'cal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
              type: 'audition',
              title: `Audition — ${me.name}`,
              start: startDateTime,
              end: endDateTime,
              date: slot.date,
              time: slot.time,
              duration: slot.duration,
              location: inv.location || '',
              notes: inv.notes || '',
              status: 'scheduled',
              productionId: inv.productionId,
              scenes: [], charactersNeeded: [], propsNeeded: [], costumesNeeded: [], attendance: {},
              attendees: [{ id: me.id, name: me.name, role: 'actor' }],
              invitationThreadId: thread.id,
              createdAt: new Date().toISOString(),
            };
            localStorage.setItem(calKey, JSON.stringify([...existingCalEvents, auditionEvent]));
            console.log('[handleInvitationResponse] wrote to', calKey);
          } else {
            console.log('[handleInvitationResponse] prod cal duplicate — skipped');
          }
          // Also on the show's main schedule (production.calendar), where staff-added events live,
          // so it shows on the main Calendar and Dashboard and stays when staff next edit that
          // show's calendar. Skipped while the saved productions can't be read; the accept still works.
          if (window.productionsService?.isReadable?.() !== false) {
            try {
              const prod = window.productionsService?.getById?.(inv.productionId);
              const schedule = Array.isArray(prod?.calendar) ? prod.calendar : [];
              if (prod && !schedule.some(e => e && (e.id === auditionEvent.id || isThisAudition(e)))) {
                window.productionsService.updateProduction(inv.productionId, { calendar: [...schedule, auditionEvent] });
              }
            } catch (e) {
              console.error('[handleInvitationResponse] could not add the audition to the show schedule:', e);
            }
          }
          window.dispatchEvent(new CustomEvent('productionUpdated', { detail: { id: inv.productionId } }));
        } catch (e) {
          console.error('[handleInvitationResponse] calendar write failed:', e);
        }

        // Write to actor's personal calendar — visible even if actor is not yet cast
        try {
          const actorCalKey = `actor_calendar_${me.id}`;
          const actorEvents = JSON.parse(localStorage.getItem(actorCalKey) || '[]');
          const actorAlreadyExists = actorEvents.some(e => e.invitationThreadId === thread.id);
          if (!actorAlreadyExists) {
            const actorEvent = {
              id: 'actor_evt_' + Date.now(),
              type: 'audition',
              title: `Audition — ${inv.productionTitle}`,
              productionId: inv.productionId,
              productionTitle: inv.productionTitle,
              start: startDateTime,
              end: endDateTime,
              date: slot.date,
              time: slot.time,
              duration: slot.duration,
              location: inv.location || '',
              notes: inv.notes || '',
              invitationThreadId: thread.id,
              createdAt: new Date().toISOString(),
            };
            localStorage.setItem(actorCalKey, JSON.stringify([...actorEvents, actorEvent]));
            window.dispatchEvent(new CustomEvent('actorCalendarUpdated', { detail: { actorId: me.id } }));
            console.log('[handleInvitationResponse] wrote to actor calendar:', actorCalKey);
          } else {
            console.log('[handleInvitationResponse] actor cal duplicate — skipped');
          }
        } catch (e) {
          console.error('[handleInvitationResponse] actor calendar write failed:', e);
        }
      }

    }
  };

  // Check if a sender role can message a recipient role
  const canMessage = (senderRole, recipientRole) => {
    return (CAN_MESSAGE[senderRole] || []).includes(recipientRole);
  };

  // Get list of roles this role can message
  const getMessagableRoles = (senderRole) => {
    return CAN_MESSAGE[senderRole] || [];
  };

  global.messagesService = {
    CAN_MESSAGE,
    createThread,
    sendMessage,
    markThreadRead,
    markThreadUnread,
    getThreadsForUser,
    getUnreadCount,
    getThreadUnreadCount,
    deleteThread,
    canMessage,
    getMessagableRoles,
    updateMessageInvitation,
    applyInvitationResponse,
    load,
  };

  console.log('✅ messagesService loaded');
})(window);
