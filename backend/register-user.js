const http = require('http');

const data = JSON.stringify({
    email: 'TestUser_1767094261838@Example.com',
    password: 'Password123!',
    firstName: 'Test',
    lastName: 'User'
});

const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/v1/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    console.log(`Status Code: ${res.statusCode}`);

    res.on('data', (d) => {
        body += d;
    });

    res.on('end', () => {
        console.log('Response:', body);
    });
});

req.on('error', (error) => {
    console.error('Error:', error);
});

req.write(data);
req.end();
