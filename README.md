# Profile Chat

A personal profile card with a chatbot that answers questions about me. The chat runs in the browser using a local question-and-answer database and a static embedding model. It makes no LLM calls and needs no application server or API key.

## Additional Feature — Client-Side Chatbot

For the additional feature, I added a chatbot to the profile card

Users can ask questions about me, and the chatbot finds the most relevant answer from my predefined information. I implemented this completely on the client side, so it does not need an LLM, backend server, API key, or external API call

## Chat screenshots

### 1

![Chat screenshot 1](ChatSS/image.png)

### 2

![Chat screenshot 2](ChatSS/image2.png)

### 3

![Chat screenshot 3](ChatSS/image3.png)

### 4

![Chat screenshot 4](ChatSS/image4.png)

### 5

![Chat screenshot 5](ChatSS/image5.png)

## How it works

1. The profile card loads its name, role, skills and theme colors from `Data.txt`.
2. When a chat message is submitted, the browser loads the model files and `db.json` on the first request.
3. The message is tokenized and converted into a normalized vector by summing static token embeddings.
4. The chat compares this vector with the stored question vectors using cosine similarity. It returns the answer with the highest score if the score is at least 0.5.
5. If no question meets the threshold, the chat displays “I don't have that information.”

Answers are selected from the database. The browser performs the matching locally after downloading the static files.

## Project structure

```text
.
├── index.html
├── style.css
├── chat.css
├── script.js
├── chat.js
├── rag.js
├── embedder.js
├── embed.js
├── Data.txt
├── qa.json
├── db.json
└── models/
    ├── config.json
    ├── tokenizer.json
    └── model.safetensors
```

## File guide

| File                       | Purpose                                                                           |
| -------------------------- | --------------------------------------------------------------------------------- |
| `index.html`               | Defines the profile card, chat interface and info popup.                          |
| `style.css`                | Styles the page, profile card, skills and theme button.                           |
| `chat.css`                 | Styles the chat, messages, input and info popup.                                  |
| `script.js`                | Loads profile data, renders skills and saves the selected theme in local storage. |
| `chat.js`                  | Handles message submission, displays replies and toggles the info popup.          |
| `rag.js`                   | Loads the model and database, scores questions and selects a reply.               |
| `embedder.js`              | Reads model weights, tokenizes text and computes normalized embeddings.           |
| `embed.js`                 | Node.js script that builds `db.json` from `qa.json`.                              |
| `Data.txt`                 | Profile details and light/dark theme colors.                                      |
| `qa.json`                  | Editable list of questions and answers.                                           |
| `db.json`                  | Generated questions, answers and embedding vectors used by the chat.              |
| `models/config.json`       | Model configuration, including embedding dimensions.                              |
| `models/tokenizer.json`    | Tokenizer vocabulary and WordPiece settings.                                      |
| `models/model.safetensors` | Static token embedding weights.                                                   |

## Run locally

Use Python 3 or any static HTTP file server. From the project directory, run

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. HTTP serving allows the browser to load the data and JavaScript modules. No backend process is required for chat matching.

## Update the profile and answers

Edit `Data.txt` to change the profile details or colors. Keep the existing field names and comma-separated skills.

Edit `qa.json` to add or change questions and answers. Each entry needs an `id`, `question` and `answer`. Rebuild the database with Node.js after editing:

```bash
node --experimental-default-type=module embed.js
```

This overwrites `db.json` with embeddings computed using the files in `models/`. Reload the page to use the updated data.
