import React from 'react';

const TimeSelector = ({ onTimeChange }) => {
  const handleTimeChange = (value) => {
    onTimeChange(value);
  };

  return (
    <div className="time-selector">
      <button onClick={() => handleTimeChange("now")}>Now</button>
      <button onClick={() => handleTimeChange(1)}>+1 Hour</button>
      <button onClick={() => handleTimeChange(-2)}>-2 Hours</button>
      <button onClick={() => handleTimeChange("midnight")}>Midnight</button>
      <button onClick={() => handleTimeChange(24)}>+24 Hours</button>
    </div>
  );
};

export default TimeSelector;
