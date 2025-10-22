# Starlight vs Citylight Project

## Data
Stars Data Set: https://gaia.ari.uni-heidelberg.de/gaiasky/repository/basedata/v057_20250717/

Light Pollution Data Set: https://globeatnight.org/maps-data/

## Visualizations
From the exact spot on the map the user chooses, they get to see how many stars appear in a natural dark sky. They can also see how city lights wash them out. The purpose of this is to show the user the impact light pollution can have on our naked eye's view to the sky at specific times, and specific places. We want to convey a story of how our ancestors used to see the world, and how we see it now (Barely any stars, with intense light pollution).

## API

1. /api/stars – Get visible stars by location
    Method: GET
    Description: Returns a list of stars visible from a given latitude, longitude and time.

2. /api/pollution – Get light pollution data by location
    Method: GET
    Description: Returns the light pollution index for a specific coordinate and time.

3. /api/constellations - Gets all constellations
    Method: Get
    Descriptions: Returns all the constellations for a specific cordinate and time.g

## Views
Desktop View
    Our app has two main panels displayed side by side:
    Above the Fold:
    Title: “Starlight vs Citylight” displayed at the top center.
    Left Panel – “Drop a Pin”:
    A map component where the user can click to select a location (latitude and longitude).
    The selected coordinates are displayed below the map.
    A toggle switch allows the user to turn light pollution on or off to compare star visibility.
    Right Panel – “Sky Dome”:
    Displays a visualization (sky dome) showing stars visible from the selected coordinates.
    When light pollution is toggled, the dome updates to show how many stars are hidden or visible.
    A counter below the visualization shows the number of visible vs hidden stars.
    Below the Fold:
    For now, there's no below fold for Desktop View

Mobile View
    The mobile version presents a vertical scroll layout to ensure usability on smaller screens.
    Above the Fold:
    The app title, “Starlight vs Citylight,” is displayed clearly at the top.
    The Drop a Pin section appears first, showing:
    Instructions to click on the map to set latitude and longitude.
    The map panel (Google Maps view) where the user taps to drop a pin.
    A coordinates display field below the map showing the selected (X, Y) position.
    Below the Fold (scrolling down):
    The Light Pollution toggle allows the user to switch the light pollution overlay on or off to compare visibility.
    The Sky Dome visualization appears next, showing the simulated view of stars visible from the chosen coordinates.
    A counter below the dome displays how many stars are visible and how many are hidden due to light pollution.

## Functionality 
Inside the program, the user can toggle a button that shows the sky WITH and WITHOUT light pollution.
They will also be hovering over the stars and get additional information on them.

## Features And Prioritization
The core features will be the map spot selection to be able to get to any location the user wishes. From there, it must display the stars and the light pollution. Therefore, we also really want to add the toggle button to show sky with and without sky pollution.
The addition information on the stars when hovering over them are not core features. It would be a very fun feature that can add a lot more personality and story to our program, however, if we don't have time to implement it, then the program will still be functionable enough.

## Dependencies

- React-Leaflet     [Interactive Map]
- Luxon             [Date & Time]
- Astronomy Engine  [Calculations of Positions of planets based on time and place]