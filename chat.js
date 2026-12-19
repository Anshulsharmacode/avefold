const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const messages = document.getElementById('chat-messages');

function addMessage(text, sender) {
  const message = document.createElement('div');
  message.className = 'chat-message ' + sender;
  message.textContent = text;
  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
}

// Form submission supports both Enter and the Send button.
chatForm.addEventListener('submit', event => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  addMessage('soon', 'bot');
  chatInput.value = '';
  chatInput.focus();
});
