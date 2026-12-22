import fs from 'fs';
import http from 'http';
import path from 'path';

const imagePath = path.resolve('large.jpg');
const boundary = '----WebKitFormBoundary' + Math.random().toString(36).slice(2);
const header = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="planImage"; filename="${path.basename(imagePath)}"\r\nContent-Type: image/jpeg\r\n\r\n`);
const footer = Buffer.from(`\r\n--${boundary}--\r\n`);
const body = fs.readFileSync(imagePath);

const options = {
  method: 'POST',
  hostname: '127.0.0.1',
  port: 3000,
  path: '/api/analyze-plan',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': header.length + body.length + footer.length,
  },
};

const req = http.request(options, (res) => {
  console.log('status', res.statusCode);
  let data = '';
  res.on('data', (chunk) => { data += chunk.toString(); });
  res.on('end', () => {
    console.log('body', data.slice(0, 2000));
  });
});
req.on('error', (err) => {
  console.error('error', err.message);
});
req.write(header);
req.write(body);
req.write(footer);
req.end();
