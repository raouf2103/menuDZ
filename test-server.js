const http = require('http');

console.log('Testing http://localhost:3000/restaurants...');
const req = http.get('http://localhost:3000/restaurants', (res) => {
  console.log('Status code:', res.statusCode);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Response data:');
    try {
      console.log(JSON.parse(data));
    } catch (e) {
      console.log(data);
    }
  });
});
req.on('error', err => console.error('Error:', err));
