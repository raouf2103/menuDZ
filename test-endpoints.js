const fs = require('fs');
const path = require('path');
const DATA_PATH = path.join(__dirname, 'data', 'db.json');

console.log('Checking db.json...');
try {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  console.log('db.json content:');
  console.log('Users count:', data.users.length);
  console.log('Users:', data.users);
  console.log('Restaurants count:', data.restaurants.length);
  console.log('Restaurants:', data.restaurants.map(r => ({ id: r.id, name: r.name, slug: r.slug })));
} catch (err) {
  console.error('Error reading db.json:', err);
}
