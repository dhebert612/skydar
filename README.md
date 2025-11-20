# Skydar - Your Window to the Universe

Mongo, Express, React & Node

## Description

Skydar is an astronomy web application that shows you which planets are visible from any location on Earth at any given time!

Pick any point on the map and see the planets that are visible above you. The program also shows how light pollution affects your view of the night sky with the Bortle scale, helping you find the clearest spots for stargazing.

## Screenshots

![Skydar Screenshot](screenshots/screenshot1.png)
![Skydar Screenshot](screenshots/screenshot2.png)
![Skydar Screenshot](screenshots/screenshot3.png)
![Skydar Screenshot](screenshots/screenshot4.png)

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

# Deployment

This project is deployed to two environments:

* **AWS Lightsail** http://16.52.156.183:3001/
* **Render** https://five20-project-ionita-hebert-nadarajah.onrender.com/

Both deployments run the `staging` branch code and use `NODE_ENV=production`.

---

## How to Re-Deploy

### 1. Create AWS Lightsail instance
Open AWS Lightsail > Create Instance

Linux > Node.js blueprint

# SSH key pair

**Do not use Default SSH Key**

Before creating an instance, choose ssh key > create custom key: Enter a key name of your choice

Download the pem file

# Instance

Choose an instance name.

### 2. Redeploy to AWS Lightsail

SSH into the instance:
```bash
ssh -i <SSH key pair> bitnami@<your-lightsail-ip>
```

Then:
```bash
cd ~/520-project-ionita-hebert-nadarajah
git checkout staging
git pull
```

#### B. Rebuild the client
```bash
cd client
npm install
npm run build
```

#### C. Setup for server
```bash
cd server
vi/nano .env (enter ATLAS_URI_PROD=`<Your mongodb string connection>`)
```

#### D. Setup the server
```bash
sudo vi/nano /etc/systemd/system/skydar.service

Paste this inside:
[Unit]
Description=Skydar
After=network.target

[Service]
User=bitnami
WorkingDirectory=/home/bitnami/520-project-ionita-hebert-nadarajah/server
Environment=PORT=3001
Environment=NODE_ENV=production
ExecStart=/opt/bitnami/node/bin/node bin/www
Restart=on-failure

[Install]
WantedBy=multi-user.target

sudo systemctl daemon-reload
sudo systemctl enable skydar.service
sudo systemctl start skydar.service

Check status:
sudo systemctl status skydar.service
```

The site will update at:  
http://`<your-lightsail-ip>`:3001

---

### 2. Redeploy to Render

Render detects Git changes automatically.

#### Sign up using Gitlab email + Config

Render is set to deploy on push to `staging`:

1. Sign in Render
2. In dashboard select New Web Services
3. Select gitlab repo https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah
4. Language: Node
5. Branch: staging
6. Build Command: cd client && npm install && npm run build && cd ../server && npm install
7. Start Command: PORT=3001 NODE_ENV=production node server/bin/www
8. Auto-Deploy: On Commit (This will ensure that when theres a new commit render will automatically re-deploy the updated version)
9. Secret files: 
    *File Name: .env
    *Content: ATLAS_URI_PROD=`<Your mongodb string connection>`
10. Deploy

The site will update at a link given by render

### Running the Application

#### Just the client

```bash
cd client
npm install
npm run dev
```
Navigate to `http://localhost:5173` in your browser.

#### Just the server

```bash
cd server
npm install
node bin/www
```

#### Client and Server

```bash
cd client
npm install
npm run build
cd ../server
npm install
node bin/www
```

Navigate to `http://localhost:3000` in your browser.

## Running Tests

Server tests:

```bash
cd server
npm install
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