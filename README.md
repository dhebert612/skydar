# Skydar - Your Window to the Universe

Mongo, Express, React & Node

## Description

Skydar is an astronomy web application that shows you which planets are visible from any location on Earth at any given time!

Pick any point on the map and see the planets that are visible above you. The program also shows how light pollution affects your view of the night sky with the Bortle scale, helping you find the clearest spots for stargazing.

## Screenshots

![Skydar Screenshot](screenshots/screenshot1.png)
![Skydar Screenshot](screenshots/screenshot2.png)

The split-panel design shows the interactive map on the left and the sky dome visualization on the right, with the 3D planet viewer below. Planets are displayed on a circular sky dome based on their altitude and azimuth coordinates, which shows their actual positions relative to the chosen location.

## Structure

There are two directories in the root of the project.

* The Express server is in `server/`
* The React app is in `client/`
* The server responds to API calls and serves the built React app.

There are 3 package.json files -- see what `scripts` they define.

## Setup

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)

### Installation

To install all the dependencies:

```bash
npm run build
```

Create a `.env` file in the `server` directory:

```env
ATLAS_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/
PORT=3000
```

Seed the database to populate planet metadata and light pollution data:

```bash
cd server
node utils/seed.mjs
```

### Running the Application

#### Just the client

```bash
cd client
npm run dev
```

#### Just the server

```bash
cd server
npm start
```

#### Client and Server

Opening two terminals and on each of them, do:

```bash
cd client
npm run dev
```

```bash
cd server
npm start
```

Navigate to `http://localhost:5173` in your browser.

## Running Tests

Server tests:

```bash
cd server
npm test
```

## Features

- Interactive World Map: Click anywhere on Earth to set your observation point
- Real-Time Planet Visibility: See which planets are above the horizon at any time
- Time Travel: Jump to any date/time to plan future observations or review past events
- Light Pollution Analysis: Discover how light pollution affects visibility using the Bortle scale
- 3D Planet Viewer: Explore detailed 3D models of each planet with accurate rotation and tilt
- Planet Information: Learn about planet size, brightness, rotation period, and more

### Frontend
- React - UI framework
- React Three Fiber - 3D planet rendering
- Leaflet - Interactive map component
- Vite - Build tool and dev server

### Backend
- Node.js & Express - REST API server
- MongoDB - Database for planet metadata and light pollution data
- Astronomy Engine - Precise astronomical calculations


## How It Works

1. Location Selection: User clicks on the map to set their observation point
2. Time Selection: User can view planets at current time or travel to any date/time
3. Astronomical Calculation: Server uses the Astronomy Engine library to calculate planet positions (altitude/azimuth) for the given location and time
4. Sky Dome Projection: Planet positions are projected onto a 2D circular sky dome representing the visible hemisphere
5. Light Pollution Filter: Optionally applies Bortle scale data to show which planets are actually visible given local light pollution
6. 3D Visualization: Clicking a planet loads its 3D model with accurate rotation and axial tilt

## Libraries used

- React: [React documentation](https://react.dev/)
- Leaflet: [Leaflet source documentation](https://leafletjs.com/)
- Astronomy engine: [Astronomy Engine documentation](https://www.npmjs.com/package/astronomy-engine)
- React 3 Fiber: [React 3 Fiber documentation](https://docs.pmnd.rs/react-three-fiber/getting-started/introduction)

## Data Sources

- Planet Data: [Gaia Sky Data Repository](https://gaia.ari.uni-heidelberg.de/gaiasky/repository/basedata/v057_20250717/)
- Light Pollution Data: [Globe at Night](https://globeatnight.org/maps-data/)
- Planet Textures: NASA and community-sourced planetary texture maps

## Authors

Created by Sriraam Nadarajah, Andy Ionita, and David Hebert

## Acknowledgments

- NASA for planetary texture maps
- The Astronomy Engine project for precise calculations
- Globe at Night for crowd-sourced light pollution data
- OpenStreetMap contributors for map tiles