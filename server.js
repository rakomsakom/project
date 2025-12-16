require('dotenv').config();
const app = require('./src/app');

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server Aquila running on http://localhost:${port}`);
  console.log(`API Reference: http://localhost:${port}/api/reference`);
});
