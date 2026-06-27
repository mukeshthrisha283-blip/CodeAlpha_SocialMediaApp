// public/app.js
const API = '';  // same origin
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');

// ─── AUTH ─────────────────────────────────────────────────────────────
function showTab(tab) {
  document.getElementById('login-form').style.display = tab === 'login' ? '' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? '' : 'none';
  document.querySelectorAll('.tab').forEach((t, i) => {
    t.classList.toggle('active', (i === 0) === (tab === 'login'));
  });
}

async function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) return showError(data.error);
  saveSession(data.token, data.user);
  enterApp();
}

async function register() {
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const res = await fetch(`${API}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });
  const data = await res.json();
  if (!res.ok) return showError(data.error);
  saveSession(data.token, data.user);
  enterApp();
}

function saveSession(t, user) {
  token = t; currentUser = user;
  localStorage.setItem('token', t);
  localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
  localStorage.clear();
  token = null; currentUser = null;
  document.getElementById('auth-screen').style.display = '';
  document.getElementById('app-screen').style.display = 'none';
}

function enterApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app-screen').style.display = '';
  showPage('feed');
}

function showError(msg) {
  document.getElementById('auth-error').textContent = msg;
}

// ─── PAGES ────────────────────────────────────────────────────────────
function showPage(page) {
  document.getElementById('feed-page').style.display = page === 'feed' ? '' : 'none';
  document.getElementById('profile-page').style.display = page === 'profile' ? '' : 'none';
  if (page === 'feed') loadFeed();
  if (page === 'profile') loadProfile(currentUser.username);
}

// ─── FEED ─────────────────────────────────────────────────────────────
async function loadFeed() {
  const res = await apiFetch('/api/posts');
  const posts = await res.json();
  const container = document.getElementById('posts-list');
  container.innerHTML = '';
  posts.forEach(p => container.appendChild(renderPost(p)));
}

async function createPost() {
  const content = document.getElementById('post-content').value.trim();
  if (!content) return;
  const res = await apiFetch('/api/posts', 'POST', { content });
  if (res.ok) {
    document.getElementById('post-content').value = '';
    loadFeed();
  }
}

function renderPost(post) {
  const div = document.createElement('div');
  div.className = 'post-card';
  div.id = `post-${post.id}`;
  div.innerHTML = `
    <div class="post-header">
      <span class="post-author" onclick="loadProfile('${post.username}')">@${post.username}</span>
      <span class="post-time">${timeAgo(post.created_at)}</span>
    </div>
    <div class="post-content">${escapeHtml(post.content)}</div>
    <div class="post-actions">
      <button id="like-btn-${post.id}" class="${post.liked_by_me ? 'liked' : ''}" onclick="toggleLike(${post.id})">
        ♥ <span id="like-count-${post.id}">${post.like_count}</span>
      </button>
      <button onclick="toggleComments(${post.id})">
        💬 ${post.comment_count} Comments
      </button>
      ${post.user_id === currentUser.id ? `<button onclick="deletePost(${post.id})" style="background:#fee;color:#c00">Delete</button>` : ''}
    </div>
    <div id="comments-${post.id}" class="comments-section" style="display:none"></div>
  `;
  return div;
}

async function toggleLike(postId) {
  const res = await apiFetch(`/api/posts/${postId}/like`, 'POST');
  const data = await res.json();
  const btn = document.getElementById(`like-btn-${postId}`);
  const countEl = document.getElementById(`like-count-${postId}`);
  btn.classList.toggle('liked', data.liked);
  countEl.textContent = parseInt(countEl.textContent) + (data.liked ? 1 : -1);
}

async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;
  await apiFetch(`/api/posts/${postId}`, 'DELETE');
  document.getElementById(`post-${postId}`)?.remove();
}

// ─── COMMENTS ─────────────────────────────────────────────────────────
async function toggleComments(postId) {
  const section = document.getElementById(`comments-${postId}`);
  if (section.style.display === 'none') {
    section.style.display = '';
    await loadComments(postId);
  } else {
    section.style.display = 'none';
  }
}

async function loadComments(postId) {
  const res = await apiFetch(`/api/posts/${postId}/comments`);
  const comments = await res.json();
  const section = document.getElementById(`comments-${postId}`);
  section.innerHTML = `
    ${comments.map(c => `
      <div class="comment">
        <strong onclick="loadProfile('${c.username}')">@${c.username}</strong>: ${escapeHtml(c.content)}
      </div>`).join('')}
    <div class="comment-input">
      <input id="comment-input-${postId}" placeholder="Write a comment..." />
      <button onclick="addComment(${postId})">Send</button>
    </div>
  `;
}

async function addComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return;
  const res = await apiFetch(`/api/posts/${postId}/comments`, 'POST', { content });
  if (res.ok) {
    input.value = '';
    await loadComments(postId);
  }
}

// ─── PROFILE ──────────────────────────────────────────────────────────
async function loadProfile(username) {
  showPage('profile');
  const res = await apiFetch(`/api/users/${username}`);
  const user = await res.json();
  const isMe = user.id === currentUser.id;
  const initial = user.username[0].toUpperCase();

  document.getElementById('profile-content').innerHTML = `
    <div class="profile-header">
      <div class="avatar-circle">${initial}</div>
      <h2>@${user.username}</h2>
      <p style="color:#888;margin:0.25rem 0">${user.bio || 'No bio yet'}</p>
      <div class="profile-stats">
        <div class="stat"><div class="stat-num">${user.posts.length}</div><div class="stat-label">Posts</div></div>
        <div class="stat"><div class="stat-num">${user.follower_count}</div><div class="stat-label">Followers</div></div>
        <div class="stat"><div class="stat-num">${user.following_count}</div><div class="stat-label">Following</div></div>
      </div>
      ${isMe
        ? `<button onclick="editProfile()" style="width:auto;padding:0.5rem 1.5rem">Edit Profile</button>`
        : `<button class="follow-btn ${user.is_following ? 'following' : ''}" onclick="toggleFollow(${user.id}, this)">
             ${user.is_following ? 'Unfollow' : 'Follow'}
           </button>`
      }
    </div>
    <div id="profile-posts">
      ${user.posts.map(p => `
        <div class="post-card">
          <div class="post-content">${escapeHtml(p.content)}</div>
          <div class="post-actions" style="pointer-events:none;opacity:0.7">
            <button>♥ ${p.like_count}</button>
            <button>💬 ${p.comment_count}</button>
          </div>
        </div>`).join('') || '<p style="text-align:center;color:#888;padding:2rem">No posts yet</p>'}
    </div>
  `;
}

async function toggleFollow(userId, btn) {
  const res = await apiFetch(`/api/users/${userId}/follow`, 'POST');
  const data = await res.json();
  btn.textContent = data.following ? 'Unfollow' : 'Follow';
  btn.classList.toggle('following', data.following);
}

function editProfile() {
  const bio = prompt('Enter your bio:');
  if (bio !== null) updateProfile(bio);
}

async function updateProfile(bio) {
  await apiFetch('/api/users/me/profile', 'PUT', { bio });
  loadProfile(currentUser.username);
}

// ─── HELPERS ──────────────────────────────────────────────────────────
async function apiFetch(url, method = 'GET', body = null) {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };
  if (body) opts.body = JSON.stringify(body);
  return fetch(url, opts);
}

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ─── INIT ─────────────────────────────────────────────────────────────
if (token && currentUser) {
  enterApp();
}