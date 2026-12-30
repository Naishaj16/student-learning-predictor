const dotenv = require('dotenv');
const app = require('./app');

dotenv.config();

const PORT = process.env.PORT || 5050;

// Vercel imports the exported app and handles the server itself,
// so only listen when run directly (npm start / npm run dev).
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`LearnWise AI backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
