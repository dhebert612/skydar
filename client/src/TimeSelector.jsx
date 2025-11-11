import React from 'react';

const TimeSelector = ({ onTimeChange, currentTime }) => {
  const handleTimeChange = (value) => {
    onTimeChange(value);
  };

  const handleDateTimeInput = (e) => {
    const selectedDate = new Date(e.target.value);
    onTimeChange(selectedDate);
  };

  // Convert current time to datetime-local format
  const toDateTimeLocal = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <div className="time-selector">
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
          Pick Date & Time:
        </label>
        <input
          type="datetime-local"
          value={toDateTimeLocal(currentTime)}
          onChange={handleDateTimeInput}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid rgba(0, 180, 255, 0.4)',
            background: 'rgba(0, 180, 255, 0.1)',
            color: '#a0e4ff',
            fontSize: '1rem',
            width: '100%',
            maxWidth: '280px',
          }}
        />
      </div>
      
      <button onClick={() => handleTimeChange("now")}>Now</button>
      <button onClick={() => handleTimeChange(1)}>+1 Hour</button>
      <button onClick={() => handleTimeChange(-2)}>-2 Hours</button>
      <button onClick={() => handleTimeChange("midnight")}>Midnight</button>
      <button onClick={() => handleTimeChange(24)}>+24 Hours</button>
      <button onClick={() => handleTimeChange(24 * 7)}>+1 Week</button>
      <button onClick={() => handleTimeChange(24 * 30)}>+1 Month</button>
      <button onClick={() => handleTimeChange(24 * 90)}>+3 Months</button>
    </div>
  );
};

export default TimeSelector;