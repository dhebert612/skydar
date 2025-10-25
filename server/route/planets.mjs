router.get('/api/planets/visible', (req, res) => {
  const { lat, lon } = req.query;

  const isoDate = new Date().toISOString();
  const visiblePlanets = planetsAbove(parseFloat(lat), parseFloat(lon), isoDate);

  res.json({ planets: visiblePlanets });
});