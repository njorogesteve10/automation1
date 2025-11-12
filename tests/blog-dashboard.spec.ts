import { test, expect } from '@playwright/test';

test('Blog Dashboard - mocked /login, /posts, /comments', async ({ page }) => {
  // 1) Prepare the basic frontend (this is a tiny single-file app).
  await page.setContent(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Fake Blog Dashboard</title>
      </head>
      <body>
        <h1>Blog Dashboard</h1>

        <div id="login-area">
          <input id="username" placeholder="username"/>
          <input id="password" placeholder="password" type="password"/>
          <button id="login-btn">Login</button>
          <div id="login-result"></div>
        </div>

        <div id="dashboard" style="display:none">
          <button id="load-posts">Load Posts</button>
          <ul id="posts"></ul>
        </div>

        <template id="post-template">
          <li>
            <div class="title"></div>
            <div class="body"></div>
            <button class="load-comments">Load Comments</button>
            <ul class="comments"></ul>
          </li>
        </template>

        <script>
          async function doLogin() {
            const user = document.getElementById('username').value;
            const pass = document.getElementById('password').value;
            try {
              const res = await fetch('/login', {
                method: 'POST',
                headers: {'Content-Type':'application/json'},
                body: JSON.stringify({ username: user, password: pass })
              });
              const json = await res.json();
              document.getElementById('login-result').textContent = json.message || 'no message';
              if (json.token) {
                // store token and show dashboard
                localStorage.setItem('token', json.token);
                document.getElementById('dashboard').style.display = 'block';
              }
            } catch (e) {
              document.getElementById('login-result').textContent = 'Network error';
            }
          }

          async function loadPosts() {
            const res = await fetch('/posts', { headers: { 'Authorization': 'Bearer ' + localStorage.getItem('token') }});
            const json = await res.json();
            const postsEl = document.getElementById('posts');
            postsEl.innerHTML = '';
            json.forEach(post => {
              const tpl = document.getElementById('post-template').content.cloneNode(true);
              tpl.querySelector('.title').textContent = post.title;
              tpl.querySelector('.body').textContent = post.body;
              const li = tpl.querySelector('li');
              const btn = tpl.querySelector('.load-comments');
              btn.addEventListener('click', async () => {
                const commentsRes = await fetch('/comments?postId=' + post.id);
                const commentsJson = await commentsRes.json();
                const commentsUl = li.querySelector('.comments');
                commentsUl.innerHTML = '';
                commentsJson.forEach(c => {
                  const liC = document.createElement('li');
                  liC.textContent = c.text;
                  commentsUl.appendChild(liC);
                });
              });
              postsEl.appendChild(li);
            });
          }

          document.getElementById('login-btn').addEventListener('click', doLogin);
          document.getElementById('load-posts').addEventListener('click', loadPosts);
        </script>
      </body>
    </html>
  `);

  await page.route('**/login', async(route)=>{
    const resp = await route.request();
    const doresp = await JSON.parse(resp.postData() || '{}')

    const validuser = typeof doresp.username == 'string' && doresp.username.length >5;
    const validpassword = typeof doresp.password === 'string' && doresp.password.length >4;
    if(validpassword && validuser){
     await route.fulfill({
        status:200,
        contentType:'application/json',
        body:JSON.stringify({token:'tobvnskcaxweiurhfbc',message:'victory'})
     })
    }else{
        await route.fulfill({
            status: 400,
            contentType: 'application/json',
            body: JSON.stringify({ error: 'Validation failed. Check username length and password complexity.' }),
          });
    }
  })
await page.goto('http://localhost:3000'); // your login form
await page.fill('#username', 'admins');
await page.fill('#password', '12345');
await page.click('#login-btn');

// verify mocked login succeeded
await expect(page.locator('#login-result')).toHaveText('victory');

await page.route('**/posts', async(route) =>{
    const headers = route.request().headers();

    if(!headers['authorization'] || !headers['authorization'].includes('fake-token-123')){
        await route.fulfill({
            status:404,
            contentType:'application/json',
            body:JSON.stringify({error:'unauthorized'})
        })
        return;
    }
    const posts = [
              { id: 1, title: 'Mocked Post 1', body: 'Body of mocked post 1' },
              { id: 2, title: 'Mocked Post 2', body: 'Body of mocked post 2' },
            ];
    await route.fulfill({
        status:200,
        contentType:'application/json',
        body:JSON.stringify(posts)
    })
    await expect(page.getByText('Mocked Post 1')).toBeVisible();
})



  // Mock the /comments endpoint
  await page.route('**/comments**', async route => {
    // parse query parameter postId
    const url = new URL(route.request().url());
    const postId = url.searchParams.get('postId') || 'unknown';
    const comments = {
      '1': [{ id: 11, text: 'Comment A on post 1' }, { id: 12, text: 'Comment B on post 1' }],
      '2': [{ id: 21, text: 'Comment X on post 2' }],
    }[postId] || [];
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(comments),
    });
  });

//   // 3) Interact with the page to exercise the mocked endpoints
//   // simulate user typing and clicking login
//   await page.fill('#username', 'alice');
//   await page.fill('#password', 'password');
//   await page.click('#login-btn');

//   // wait for login-result to show mocked message
//   await expect(page.locator('#login-result')).toHaveText('Logged in (mock)');

//   // Dashboard should be visible
//   await expect(page.locator('#dashboard')).toBeVisible();

//   // Load posts
//   await page.click('#load-posts');

//   // Wait for posts to render; assert we have 2 posts
//   await expect(page.locator('#posts > li')).toHaveCount(2);

//   // Verify first post title using page.evaluate()
//   const firstTitle = await page.evaluate(() => {
//     const el = document.querySelector('#posts > li .title');
//     return el ? el.textContent : null;
//   });
//   expect(firstTitle).toBe('Mocked Post 1');

//   // Click 'Load Comments' for first post
//   await page.click('#posts > li button.load-comments');

//   // Verify comments showed up
//   await expect(page.locator('#posts > li .comments > li')).toHaveCount(2);
//   const commentsText = await page.evaluate(() => {
//     return Array.from(document.querySelectorAll('#posts > li .comments > li')).map(n => n.textContent);
//   });
//   expect(commentsText).toEqual(['Comment A on post 1', 'Comment B on post 1']);
});
