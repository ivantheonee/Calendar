// server/routes/calendarRoutes.js
const express = require('express');
const router = express.Router();
const Calendar = require('../models/Calendar');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// GET all calendars for the logged-in user
// Endpoint: GET /api/calendars/my
router.get('/my', protect, async (req, res) => {
  try {
    const calendars = await Calendar.find({ members: req.user.id })
      .populate('members', 'username');
    res.json(calendars);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// GET a specific calendar by its ID
// Endpoint: GET /api/calendars/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const calendar = await Calendar.findById(req.params.id)
      .populate('members', 'username');
    if (!calendar) {
      return res.status(404).json({ message: 'Calendar not found' });
    }
    if (!calendar.members.some(member => member._id.equals(req.user.id))) {
      return res.status(403).json({ message: 'User not authorized for this calendar' });
    }
    res.json(calendar);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE (an Event)
// Endpoint: POST /api/calendars/:calendarId/events
router.post('/:calendarId/events', protect, async (req, res) => {
  const { title, start, end, allDay } = req.body;
  try {
    const calendar = await Calendar.findById(req.params.calendarId);
    if (!calendar) {
      return res.status(404).json({ message: 'Calendar not found' });
    }
    if (!calendar.members.some(member => member.equals(req.user.id))) {
      return res.status(403).json({ message: 'User not authorized for this calendar' });
    }
    const newEvent = { title, start, end: end || undefined, allDay };
    calendar.events.push(newEvent);
    await calendar.save();
    res.status(201).json(calendar.events[calendar.events.length - 1]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE (an Event)
// Endpoint: PUT /api/calendars/:calendarId/events/:eventId
router.put('/:calendarId/events/:eventId', protect, async (req, res) => {
  const { title, start, end, allDay } = req.body;
  try {
    const calendar = await Calendar.findById(req.params.calendarId);
    if (!calendar) {
      return res.status(404).json({ message: 'Calendar not found' });
    }
    if (!calendar.members.some(member => member.equals(req.user.id))) {
      return res.status(403).json({ message: 'User not authorized for this calendar' });
    }
    const event = calendar.events.id(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    event.title = title || event.title;
    event.start = start || event.start;
    event.end = end || event.end;
    if (allDay !== undefined) {
      event.allDay = allDay;
    }
    await calendar.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE (an Event)
// Endpoint: DELETE /api/calendars/:calendarId/events/:eventId
router.delete('/:calendarId/events/:eventId', protect, async (req, res) => {
  try {
    const calendar = await Calendar.findById(req.params.calendarId);
    if (!calendar) {
      return res.status(404).json({ message: 'Calendar not found' });
    }
    if (!calendar.members.some(member => member.equals(req.user.id))) {
      return res.status(403).json({ message: 'User not authorized for this calendar' });
    }
    calendar.events.pull({ _id: req.params.eventId });
    await calendar.save();
    res.json({ message: 'Event removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- THIS IS THE FIXED ROUTE ---
// POST to add a new member to a calendar
// Endpoint: POST /api/calendars/:calendarId/invite
router.post('/:calendarId/invite', protect, async (req, res) => {
  const { userIdToInvite } = req.body;
  const { calendarId } = req.params;

  try {
    // We don't need to populate here
    const calendar = await Calendar.findById(calendarId);
    if (!calendar) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    // --- FIX IS HERE ---
    // We check the member ID (which is an ObjectId) directly
    if (!calendar.members.some(memberId => memberId.equals(req.user.id))) {
      return res.status(403).json({ message: 'You are not authorized to invite members to this calendar' });
    }

    // --- FIX IS HERE ---
    // We check the member ID (which is an ObjectId) directly
    if (calendar.members.some(memberId => memberId.equals(userIdToInvite))) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    calendar.members.push(userIdToInvite);
    await calendar.save();

    // Now we populate for the *response*
    const updatedCalendar = await Calendar.findById(calendarId)
      .populate('members', 'username');
      
    res.json(updatedCalendar);

  } catch (error) {
    console.error("INVITE ERROR:", error); // Added for extra debugging
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;