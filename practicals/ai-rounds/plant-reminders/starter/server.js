const { createApp } = require('./app');

const port = Number(process.env.PORT || 4500);
createApp().listen(port, '127.0.0.1', () => {
  console.log(`Plant reminders: http://localhost:${port}`);
});
