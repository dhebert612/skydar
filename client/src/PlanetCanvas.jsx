import React from "react";

export default function PlanetCanvas() {
  return (
    <div id="planet-container">
      <h2 id="planet-title">Visible Planets Above You</h2>
      <button id="planet-button">Show Visible Planets</button>
      <canvas
        id="planet-canvas"
        width={500}
        height={500}
        aria-label="Sky dome"
      />
    </div>
  );
}
