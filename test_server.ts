import app from './src/app';
import http from 'http';

const server = app.listen(3003, () => {
  console.log('App listening on 3003');

  // Test /health
  const req1 = http.request({ hostname: 'localhost', port: 3003, path: '/health', method: 'GET' }, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      console.log('Health:', res.statusCode, data);

      // Test /api/clients
      const req2 = http.request({
        hostname: 'localhost', port: 3003, path: '/api/clients',
        method: 'GET', headers: { 'x-user-id': 'ebb4d6f6-0808-4bb7-9960-a292c7ed0ed7' }
      }, (res2) => {
        let data2 = '';
        res2.on('data', (chunk) => data2 += chunk);
        res2.on('end', () => {
          console.log('Clients:', res2.statusCode, data2.substring(0, 300));
          server.close(() => process.exit(0));
        });
      });
      req2.on('error', (e) => { console.log('Client Error:', e.message); process.exit(1); });
      req2.end();
    });
  });
  req1.on('error', (e) => { console.log('Health Error:', e.message); process.exit(1); });
  req1.end();
});

server.on('error', (e) => {
  console.error('Server error:', e);
  process.exit(1);
});
