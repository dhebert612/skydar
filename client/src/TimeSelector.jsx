import { useState } from 'react';

const TimeSelector = ({ onTimeChange, currentTime }) => {
  const [showPresets, setShowPresets] = useState(false);

  const handleTimeChange = (value) => {
    onTimeChange(value);
    setShowPresets(false);
  };

  const handleDateTimeInput = (e) => {
    const selectedDate = new Date(e.target.value);
    onTimeChange(selectedDate);
  };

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
      <div className="datetime-input-wrapper">
        <label htmlFor="datetime-input" className="datetime-label">
          Pick Date & Time:
        </label>

        <input
          id="datetime-input"
          type="datetime-local"
          value={toDateTimeLocal(currentTime)}
          onChange={handleDateTimeInput}
          className="datetime-input"
        />
      </div>


      <div className="preset-dropdown-container">
        <button 
          onClick={() => setShowPresets(!showPresets)}
          className="preset-toggle-btn"
        >
          Quick Jumps {showPresets ? '▲' : '▼'}
        </button>

        {showPresets && (
          <div className="preset-dropdown-menu">
            <button onClick={() => handleTimeChange("now")} className="preset-item">
              Now
            </button>
            <button onClick={() => handleTimeChange("midnight")} className="preset-item">
              Midnight
            </button>
            <hr className="preset-divider" />
            <button onClick={() => handleTimeChange(1)} className="preset-item">
              +1 Hour
            </button>
            <button onClick={() => handleTimeChange(-2)} className="preset-item">
              -2 Hours
            </button>
            <button onClick={() => handleTimeChange(24)} className="preset-item">
              +24 Hours
            </button>
            <hr className="preset-divider" />
            <button onClick={() => handleTimeChange(24 * 7)} className="preset-item">
              +1 Week
            </button>
            <button onClick={() => handleTimeChange(24 * 30)} className="preset-item">
              +1 Month
            </button>
            <button onClick={() => handleTimeChange(24 * 90)} className="preset-item">
              +3 Months
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimeSelector;