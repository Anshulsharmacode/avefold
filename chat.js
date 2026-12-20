import { getReply } from './rag.js';

const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const messages = document.getElementById('chat-messages');
const infoButton = document.getElementById('chat-info');
const infoPopup = document.getElementById('chat-info-popup');

function setInfoOpen(open) {
  infoPopup.hidden = !open;
  infoButton.setAttribute('aria-expanded', String(open));
}

infoButton.addEventListener('click', () => setInfoOpen(infoPopup.hidden));
document.addEventListener('click', event => {
  if (!infoButton.contains(event.target) && !infoPopup.contains(event.target)) setInfoOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !infoPopup.hidden) {
    setInfoOpen(false);
    infoButton.focus();
  }
});

function addMessage(text, sender) {
  const message = document.createElement('div');
  message.className = 'chat-message ' + sender;
  message.textContent = text;
  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
  return message;
}

// Form submission supports both Enter and the Send button.
chatForm.addEventListener('submit', async event => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  const reply = addMessage('Thinking...', 'bot');
  chatInput.value = '';
  chatInput.focus();
  try {
    reply.textContent = await getReply(text);
  } catch (error) {
    console.error('Chat reply failed:', error);
    reply.textContent = "Sorry, I couldn't load a reply. Please try again.";
  }
  messages.scrollTop = messages.scrollHeight;
});
