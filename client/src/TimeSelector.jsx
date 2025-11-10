import React from 'react';

const TimeSelector = ({ onTimeChange }) => {
  const handleTimeChange = (hours) => {
    onTimeChange(hours);
  };

  return (
    <div className="time-selector">
      <button onClick={() => handleTimeChange(0)}>Now</button>
      <button onClick={() => handleTimeChange(1)}>+1 Hour</button>
      <button onClick={() => handleTimeChange(-2)}>-2 Hours</button>
      <button onClick={() => handleTimeChange(12)}>Midnight</button>
      <button onClick={() => handleTimeChange(24)}>+24 Hours</button>
    </div>
  );
};

export default TimeSelector;
