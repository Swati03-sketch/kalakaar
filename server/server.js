const app = require('./app');

const PORT = Number(process.env.PORT) || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Kalakaar server running on port ${PORT}`);
  });
}

module.exports = app;
