// ============================================================
//  app.js — Chatbot Application Logic
// ============================================================

// ── Floating Particle Background ─────────────────────────────
(function() {
  const container = document.getElementById('particles');
  if (!container) return;
  const COUNT = 28;
  function createParticle() {
    const p = document.createElement('div');
    p.className = 'particle';
    const size     = Math.random() * 3 + 1.5;
    const left     = Math.random() * 100;
    const delay    = Math.random() * 14;
    const duration = Math.random() * 14 + 10;
    const opacity  = Math.random() * 0.5 + 0.2;
    p.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${left}%;  bottom: -10px;
      opacity: ${opacity};
      animation-duration: ${duration}s;
      animation-delay: -${delay}s;
    `;
    container.appendChild(p);
  }
  for (let i = 0; i < COUNT; i++) createParticle();
})();

// ── State ─────────────────────────────────────────────────────
const state = { user: null, showMoreLoaded: false };

// ── DOM ───────────────────────────────────────────────────────
const loginPage   = document.getElementById('login-page');
const chatbotPage = document.getElementById('chatbot-page');
const chatBody    = document.getElementById('chat-body');
const errorMsg    = document.getElementById('error-msg');
const btnShowMore = document.getElementById('btn-show-more');

// ── Helpers ───────────────────────────────────────────────────
function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function appendBubble(role, text) {
  const wrap = document.createElement('div');
  wrap.className = `bubble-wrap ${role}`;
  if (role === 'bot') {
    wrap.innerHTML = `
      <div class="avatar">🤖</div>
      <div class="bubble">${text}</div>
      <span class="bubble-time">${nowTime()}</span>`;
  } else {
    wrap.innerHTML = `
      <div class="bubble">${text}</div>
      <span class="bubble-time">${nowTime()}</span>`;
  }
  chatBody.appendChild(wrap);
  scrollBottom();
}

function appendChips(questions) {
  const section = document.createElement('div');
  section.className = 'chips-section';
  section.id = `chips-${Date.now()}`;
  const label = document.createElement('div');
  label.className = 'chips-label';
  label.textContent = '💬 Choose a question:';
  section.appendChild(label);
  questions.forEach(q => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = q.question;
    btn.dataset.id = q.id;
    btn.addEventListener('click', () => handleChipClick(q.id, q.question));
    section.appendChild(btn);
  });
  chatBody.appendChild(section);
  scrollBottom();
}

function showTypingThenAnswer(answer) {
  const typingWrap = document.createElement('div');
  typingWrap.className = 'bubble-wrap bot';
  typingWrap.innerHTML = `
    <div class="avatar">🤖</div>
    <div class="typing-indicator">
      <span></span><span></span><span></span>
    </div>`;
  chatBody.appendChild(typingWrap);
  scrollBottom();
  setTimeout(() => {
    typingWrap.remove();
    appendBubble('bot', answer);
  }, 900);
}

function scrollBottom() {
  setTimeout(() => { chatBody.scrollTop = chatBody.scrollHeight; }, 50);
}

function showError(msg) {
  errorMsg.textContent   = msg;
  errorMsg.style.display = 'block';
}

// ── History / Back-button management ─────────────────────────
// We use the History API to create two virtual "pages":
//   history state { page: 'login' }   → shows login
//   history state { page: 'chat'  }   → shows chatbot
// When the user logs in  → pushState chat  (back goes to login)
// When the user logs out → replaceState login (no extra entry)
// popstate fires when the back (or forward) button is pressed.

function pushChatState() {
  history.pushState({ page: 'chat' }, '', '');
}

function replaceLoginState() {
  history.replaceState({ page: 'login' }, '', '');
}

window.addEventListener('popstate', (e) => {
  // Back pressed while on chat page → go to login (logout silently)
  if (!e.state || e.state.page === 'login') {
    performLogout(false); // false = don't call logout.php, just reset UI
  }
  // Forward pressed back to chat (unlikely but safe to handle)
  if (e.state && e.state.page === 'chat' && state.user) {
    loginPage.style.display   = 'none';
    chatbotPage.style.display = 'flex';
  }
});

// ── Check session on page load ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const saved = sessionStorage.getItem('chatbot_user');
  if (saved) {
    state.user = JSON.parse(saved);
    // Replace current entry as "chat" so back goes to login history
    replaceLoginState();
    pushChatState();
    restoreChatbot();
  } else {
    // Start with a login state entry
    replaceLoginState();
  }
});

// ── Restore chatbot on refresh ────────────────────────────────
async function restoreChatbot() {
  loginPage.style.display   = 'none';
  chatbotPage.style.display = 'flex';

  document.getElementById('sidebar-username').textContent = state.user.full_name;
  document.getElementById('sidebar-avatar').textContent   = state.user.full_name.charAt(0).toUpperCase();

  // Reset showMoreLoaded so "Show More" works correctly after refresh
  state.showMoreLoaded = false;
  btnShowMore.classList.remove('hidden');

  appendBubble('bot',
    `Welcome back ${state.user.full_name}! 👋\nHow can I help you today?`
  );
  await loadQuestions('initial');
}

// ── Login ─────────────────────────────────────────────────────
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const btn      = document.getElementById('btn-login');

  if (!username || !password) {
    showError('Please enter both username and password.');
    return;
  }

  btn.textContent = 'Logging in…';
  btn.disabled    = true;
  errorMsg.style.display = 'none';

  try {
    const res  = await fetch('../backend/login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.success) {
      state.user = { username: data.username, full_name: data.full_name };

      // Save to sessionStorage so refresh works
      sessionStorage.setItem('chatbot_user', JSON.stringify(state.user));

      pushChatState(); // back button will now return to login
      showChatbot();
    } else {
      showError(data.message || 'Login failed. Please try again.');
    }
  } catch {
    showError('Network error. Make sure XAMPP is running.');
  } finally {
    btn.textContent = 'Login';
    btn.disabled    = false;
  }
});

// ── Show Chatbot ──────────────────────────────────────────────
async function showChatbot() {
  loginPage.style.display   = 'none';
  chatbotPage.style.display = 'flex';

  document.getElementById('sidebar-username').textContent = state.user.full_name;
  document.getElementById('sidebar-avatar').textContent   = state.user.full_name.charAt(0).toUpperCase();

  appendBubble('bot',
    `Hello ${state.user.full_name}! 👋\nWelcome to Support Chat.\nHow can I help you today?`
  );
  await loadQuestions('initial');
}

// ── Load Questions ────────────────────────────────────────────
async function loadQuestions(type) {
  try {
    const res  = await fetch(`../backend/questions.php?type=${type}`);
    const data = await res.json();
    if (data.success && data.questions.length > 0) appendChips(data.questions);
  } catch {
    appendBubble('bot', '⚠️ Could not load questions. Please refresh.');
  }
}

// ── Chip Click ────────────────────────────────────────────────
async function handleChipClick(questionId, questionText) {
  appendBubble('user', questionText);
  try {
    const res  = await fetch('../backend/questions.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question_id: questionId }),
    });
    const data = await res.json();
    if (data.success) {
      showTypingThenAnswer(data.answer);
    } else {
      showTypingThenAnswer('Sorry, I could not find an answer. Please try again.');
    }
  } catch {
    showTypingThenAnswer('⚠️ Network error. Please check your connection.');
  }
}

// ── Show More ─────────────────────────────────────────────────
btnShowMore.addEventListener('click', async () => {
  if (state.showMoreLoaded) return;
  state.showMoreLoaded = true;
  btnShowMore.classList.add('hidden');
  appendBubble('bot', 'Here are some more things I can help you with:');
  await loadQuestions('more');
});

// ── Logout (shared logic) ─────────────────────────────────────
// callServer=true  → hit logout.php (button click)
// callServer=false → just reset UI (back-button triggered)
async function performLogout(callServer = true) {
  if (callServer) {
    try { await fetch('../backend/logout.php'); } catch { }
  }

  sessionStorage.removeItem('chatbot_user');

  state.user           = null;
  state.showMoreLoaded = false;
  chatBody.innerHTML   = '';
  btnShowMore.classList.remove('hidden');

  chatbotPage.style.display = 'none';
  loginPage.style.display   = 'flex';

  document.getElementById('login-form').reset();
  errorMsg.style.display = 'none';

  // Replace history state back to login so the stack stays clean
  replaceLoginState();
}

// ── Logout button ─────────────────────────────────────────────
document.getElementById('btn-logout').addEventListener('click', () => {
  performLogout(true);
});