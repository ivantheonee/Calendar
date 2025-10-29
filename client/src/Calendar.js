// client/src/Calendar.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

const API_URL = 'http://localhost:5001';

// --- NEW: Invite Form Component ---
function InviteForm({ calendarId, onInviteSuccess }) {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');

  const handleInvite = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      // 1. Find the user by username
      const findRes = await axios.get(`${API_URL}/api/users/find?username=${username}`);
      const userIdToInvite = findRes.data._id;

      // 2. If found, add them to the calendar
      const inviteRes = await axios.post(
        `${API_URL}/api/calendars/${calendarId}/invite`,
        { userIdToInvite }
      );

      setMessage(`Success! Invited ${username}.`);
      onInviteSuccess(inviteRes.data.members); // Update the member list
      setUsername('');

    } catch (error) {
      setMessage(error.response?.data?.message || 'Error inviting user');
    }
  };

  return (
    <form onSubmit={handleInvite} style={{ margin: '20px 0' }}>
      <h3>Invite a Roommate</h3>
      <input 
        type="text" 
        placeholder="Enter roommate's username" 
        value={username} 
        onChange={(e) => setUsername(e.target.value)} 
      />
      <button type="submit">Invite</button>
      {message && <p>{message}</p>}
    </form>
  );
}


function Calendar() {
  const [events, setEvents] = useState([]);
  const [calendarId, setCalendarId] = useState(null);
  const [members, setMembers] = useState([]); // <-- NEW: Store members
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyCalendar = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/calendars/my`);

        if (response.data && response.data.length > 0) {
          const myCalendar = response.data[0];
          const mappedEvents = myCalendar.events.map(event => ({
            ...event, id: event._id,
          }));

          setEvents(mappedEvents);
          setCalendarId(myCalendar._id);
          setMembers(myCalendar.members); // <-- NEW: Save members
        } else {
          console.log('No calendars found for this user.');
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching calendar:', error);
        setLoading(false);
      }
    };
    fetchMyCalendar();
  }, []);
  // This is called when you click on a date
  const handleDateClick = async (arg) => {
    if (!calendarId) return alert('No calendar selected');

    const title = prompt('Enter Event Title:');
    if (!title) return;

    const isAllDay = window.confirm('Is this an all-day event? (Click OK for Yes, Cancel for No)');

    let newEvent;
    if (isAllDay) {
      newEvent = { title, start: arg.dateStr, allDay: true };
    } else {
      const startTime = prompt('Enter start time (e.g., 14:00):', '10:00');
      if (!startTime) return;
      const startDateTime = new Date(`${arg.dateStr}T${startTime}`);
      const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000);
      newEvent = { title, start: startDateTime, end: endDateTime, allDay: false };
    }

    try {
      // 5. Use the DYNAMIC calendarId from state
      const response = await axios.post(
        `${API_URL}/api/calendars/${calendarId}/events`,
        newEvent
      );
      const createdEvent = { ...response.data, id: response.data._id };
      setEvents([...events, createdEvent]);
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  // This is called when you click an existing event
  const handleEventClick = async (clickInfo) => {
    if (!calendarId) return alert('No calendar selected');

    const eventId = clickInfo.event.id;

    if (window.confirm(`Delete '${clickInfo.event.title}'?`)) {
      try {
        // 5. Use the DYNAMIC calendarId from state
        await axios.delete(
          `${API_URL}/api/calendars/${calendarId}/events/${eventId}`
        );
        setEvents(events.filter(event => event.id !== eventId));
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    } 
    else if (window.confirm('Update title?')) {
      const newTitle = prompt('Enter new title:', clickInfo.event.title);
      if (newTitle) {
        try {
          const updateData = { title: newTitle };
          // 5. Use the DYNAMIC calendarId from state
          const response = await axios.put(
            `${API_URL}/api/calendars/${calendarId}/events/${eventId}`,
            updateData
          );
          setEvents(events.map(event =>
            event.id === eventId ? { ...event, title: response.data.title } : event
          ));
        } catch (error) {
          console.error('Error updating event:', error);
        }
      }
    }
  };
if (loading) {
    return <div>Loading your calendar...</div>;
  }

  return (
    <div className="Calendar">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        weekends={true}
        events={events}
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        firstDay={1}
      />

      {/* --- NEW: Member List & Invite Form --- */}
      <div>
        <h3>Calendar Members</h3>
        <ul>
          {members.map(member => (
            <li key={member._id}>{member.username}</li>
          ))}
        </ul>
        <InviteForm 
          calendarId={calendarId} 
          onInviteSuccess={(newMemberList) => setMembers(newMemberList)} 
        />
      </div>
    </div>
  );
}

export default Calendar;