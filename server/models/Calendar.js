// server/models/Calendar.js
const mongoose = require('mongoose');

// This is a "sub-document" schema. It's not its own model,
// but rather the blueprint for objects inside the 'events' array.
const EventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  start: {
    type: Date, // We will still store this as a Date
    required: true,
  },
  end: {
    type: Date,
    required: false, // <-- End date is no longer required
  },
  allDay: {
    type: Boolean,
    default: false, // <-- Add this field
  },
});

const CalendarSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true, // e.g., "Roommate Calendar"
  },
  members: [{
    // This sets up a relationship with the User model
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  events: [EventSchema], // An array of events using the schema above
}, {
  timestamps: true,
});

module.exports = mongoose.model('Calendar', CalendarSchema);