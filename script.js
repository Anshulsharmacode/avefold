const button = document.getElementById('theme');
let colors;

function applyTheme(theme) {
  for (const key of ['background', 'card', 'text', 'accent']) {
    document.body.style.setProperty('--' + key, colors[theme + ' ' + key]);
  }
  button.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  button.setAttribute('aria-pressed', String(theme === 'dark'));
  try { localStorage.setItem('profile-theme', theme); } catch {}
}

async function loadProfile() {
  const response = await fetch('Data.txt');
  if (!response.ok) throw new Error('Unable to load profile data.');
  colors = Object.fromEntries((await response.text()).trim().split(/\r?\n/).map(line => {
    const separator = line.indexOf(':');
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }));

  document.getElementById('name').textContent = colors.Name;
  document.getElementById('role').textContent = colors.Role;
  document.getElementById('avatar').textContent = colors.Name.split(/\s+/).map(word => word[0]).join('');
  for (const skill of colors.Skills.split(',')) {
    const item = document.createElement('li');
    item.textContent = skill.trim();
    document.getElementById('skills').append(item);
  }

  let saved = 'light';
  try { saved = localStorage.getItem('profile-theme') || 'light'; } catch {}
  applyTheme(saved === 'dark' ? 'dark' : 'light');
  button.addEventListener('click', () => {
    applyTheme(button.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark');
  });
}

loadProfile().catch(() => {
  const error = document.getElementById('error');
  error.hidden = false;
  error.textContent = 'Could not load Data.txt. Please serve this folder over HTTP.';
});
