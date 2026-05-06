const apiStatus = document.querySelector('#apiStatus');
const reminderForm = document.querySelector('#reminderForm');
const remindersEl = document.querySelector('#reminders');
const userSelect = document.querySelector('#user_id');
const refreshBtn = document.querySelector('#refreshBtn');

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

function toDateTimeLocal(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };

    return entities[character];
  });
}

async function loadUsers() {
  const users = await api('/users');
  userSelect.innerHTML = '<option value="">No user</option>';

  users.forEach((user) => {
    const option = document.createElement('option');
    option.value = user.id;
    option.textContent = `${user.name}${user.email ? ` (${user.email})` : ''}`;
    userSelect.appendChild(option);
  });

  if (users[0]) {
    userSelect.value = users[0].id;
  }
}

async function loadReminders() {
  const reminders = await api('/reminders');
  remindersEl.innerHTML = '';

  if (reminders.length === 0) {
    remindersEl.innerHTML = '<p class="empty">No reminders yet.</p>';
    return;
  }

  reminders.forEach((reminder) => {
    const card = document.createElement('article');
    card.className = 'reminder-card';
    card.innerHTML = `
      <div>
        <h3>${escapeHtml(reminder.title)}</h3>
        ${reminder.description ? `<p>${escapeHtml(reminder.description)}</p>` : ''}
      </div>
      <div class="reminder-meta">
        <span class="chip">${formatDate(reminder.start_time)}</span>
        <span class="chip">${reminder.remind_before_minutes} min before</span>
        ${reminder.user_name ? `<span class="chip">${escapeHtml(reminder.user_name)}</span>` : ''}
        ${reminder.send_telegram ? '<span class="chip">Telegram</span>' : ''}
        ${reminder.send_calendar ? '<span class="chip">Calendar</span>' : ''}
      </div>
    `;

    remindersEl.appendChild(card);
  });
}

async function checkHealth() {
  try {
    await api('/health');
    apiStatus.textContent = 'API online';
    apiStatus.className = 'status ok';
  } catch (error) {
    apiStatus.textContent = 'API offline';
    apiStatus.className = 'status error';
  }
}

reminderForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    user_id: userSelect.value || null,
    title: document.querySelector('#title').value,
    description: document.querySelector('#description').value,
    start_time: document.querySelector('#start_time').value,
    remind_before_minutes: Number(document.querySelector('#remind_before_minutes').value || 0),
    send_email: document.querySelector('#send_email').checked,
    send_telegram: document.querySelector('#send_telegram').checked,
    send_calendar: document.querySelector('#send_calendar').checked,
  };

  await api('/reminders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  reminderForm.reset();
  document.querySelector('#start_time').value = toDateTimeLocal(new Date(Date.now() + 60 * 60 * 1000));
  document.querySelector('#send_telegram').checked = true;
  document.querySelector('#send_calendar').checked = true;
  await loadReminders();
});

refreshBtn.addEventListener('click', loadReminders);

document.querySelector('#start_time').value = toDateTimeLocal(new Date(Date.now() + 60 * 60 * 1000));

checkHealth();
loadUsers().then(loadReminders).catch((error) => {
  remindersEl.innerHTML = `<p class="empty">${error.message}</p>`;
});
