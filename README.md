# Starlight vs Citylight Project

 Mongo, Express, React & Node

Description: Program that lets you see the sky at night in any location without light pollution. The user can toggle a button to show the difference when there's light pollution. The program will contain a star counter to show how many stars will be visible with light pollution.

## Structure

There are two directories in the __root__ of the project.

* The Express server is in `server/`
* The React app is in `sky-client/
* The server responds to API calls and serves the __built__ React app.
* The planning directory will include images of our wireframe for both desktop and mobile.
* The proposal.md will be inside the planning directory, which will have the title of our project, links to our chosen dataset (along with a brief summary), describe at least 3 endpoints that will defin
There are 3 package.json files -- see what `scripts` they define.

## Setup

To install all the dependencies and build the React app run:

npm run build

### Just the client

cd sky-client
npm run dev
### Just the server
cd server
npm start

### Client and Server\
Opening two terminals and on each of them, do:
    cd sky-client
    npm run dev

    cd server
    npm start