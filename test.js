const http = require('http');

const BASE_URL = 'http://localhost:5000';

function request(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body),
          });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  let token;
  let postId;

  console.log('\n===== TESTING BLOG API =====\n');

  // 1. Health Check
  console.log('1. Health Check');
  try {
    const res = await request('GET', '/api/health');
    console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
    if (res.data.success) console.log('   ✓ Health check passed');
    else console.log('   ✗ Failed');
  } catch (err) {
    console.log('   ✗ Error:', err.message);
    console.log('   Make sure the server is running on port 5000');
    process.exit(1);
  }

  // 2. Register User
  console.log('\n2. Register User');
  try {
    const res = await request('POST', '/api/auth/register', {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    });
    console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
    if (res.data.success) {
      console.log('   ✓ User registered successfully');
      token = res.data.data.token;
    } else {
      console.log(`   ${res.data.message}`);
      if (res.data.message.includes('already exists')) {
        console.log('   ℹ User already exists, trying to login instead');
      }
    }
  } catch (err) {
    console.log('   ✗ Error:', err.message);
  }

  // 3. Login
  console.log('\n3. Login');
  try {
    const res = await request('POST', '/api/auth/login', {
      email: 'john@example.com',
      password: 'password123',
    });
    console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
    if (res.data.success) {
      console.log('   ✓ Login successful');
      token = res.data.data.token;
      console.log('   Token obtained:', token.substring(0, 20) + '...');
    } else {
      console.log(`   ✗ ${res.data.message}`);
    }
  } catch (err) {
    console.log('   ✗ Error:', err.message);
  }

  if (!token) {
    console.log('\n✗ Could not obtain auth token. Aborting remaining tests.');
    process.exit(1);
  }

  // 4. Get Profile
  console.log('\n4. Get Profile (Authenticated)');
  try {
    const res = await request('GET', '/api/auth/me', null, token);
    console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
    if (res.data.success) {
      console.log(`   ✓ User: ${res.data.data.name} (${res.data.data.email})`);
    } else {
      console.log(`   ✗ ${res.data.message}`);
    }
  } catch (err) {
    console.log('   ✗ Error:', err.message);
  }

  // 5. Create a Post
  console.log('\n5. Create a Post (Authenticated)');
  try {
    const res = await request(
      'POST',
      '/api/posts',
      {
        title: 'My First Blog Post',
        content:
          'This is the content of my first blog post. It has enough characters to pass validation.',
        tags: ['javascript', 'nodejs', 'blog'],
      },
      token
    );
    console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
    if (res.data.success) {
      console.log('   ✓ Post created');
      postId = res.data.data._id;
      console.log('   Post ID:', postId);
    } else {
      console.log(`   ✗ ${res.data.message}`);
    }
  } catch (err) {
    console.log('   ✗ Error:', err.message);
  }

  // 6. Get All Posts
  console.log('\n6. Get All Posts');
  try {
    const res = await request('GET', '/api/posts');
    console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
    if (res.data.success) {
      console.log(`   ✓ Found ${res.data.count} posts`);
    } else {
      console.log(`   ✗ ${res.data.message}`);
    }
  } catch (err) {
    console.log('   ✗ Error:', err.message);
  }

  if (postId) {
    // 7. Get Single Post
    console.log('\n7. Get Single Post by ID');
    try {
      const res = await request('GET', `/api/posts/${postId}`);
      console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
      if (res.data.success) {
        console.log(`   ✓ Post: ${res.data.data.title}`);
      } else {
        console.log(`   ✗ ${res.data.message}`);
      }
    } catch (err) {
      console.log('   ✗ Error:', err.message);
    }

    // 8. Update Post
    console.log('\n8. Update Post (Authenticated)');
    try {
      const res = await request(
        'PUT',
        `/api/posts/${postId}`,
        {
          title: 'My Updated First Blog Post',
          content:
            'This is the updated content of my first blog post. It has enough characters to pass validation.',
        },
        token
      );
      console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
      if (res.data.success) {
        console.log(`   ✓ Post updated: ${res.data.data.title}`);
      } else {
        console.log(`   ✗ ${res.data.message}`);
      }
    } catch (err) {
      console.log('   ✗ Error:', err.message);
    }

    // 9. Delete Post
    console.log('\n9. Delete Post (Authenticated)');
    try {
      const res = await request('DELETE', `/api/posts/${postId}`, null, token);
      console.log(`   Status: ${res.status} | Success: ${res.data.success}`);
      if (res.data.success) {
        console.log('   ✓ Post deleted successfully');
      } else {
        console.log(`   ✗ ${res.data.message}`);
      }
    } catch (err) {
      console.log('   ✗ Error:', err.message);
    }
  }

  console.log('\n===== ALL TESTS COMPLETED =====');
}

runTests().catch(console.error);
