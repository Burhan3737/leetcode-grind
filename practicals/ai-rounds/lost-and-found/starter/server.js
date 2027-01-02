const { createApp } = require('./app');

const port = Number(process.env.PORT || 4400);
createApp().listen(port, '127.0.0.1', () => {
  console.log(`Lost and found: http://localhost:${port}`);
});
