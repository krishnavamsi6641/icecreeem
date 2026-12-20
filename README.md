# Little Churn – ice cream shop with chatbot

Static site: `index.html`, `style.css`, `script.js`, plus the chatbot (`chatbot.css`, `chatbot.js`). No build step.

## Try it in Chrome
Open `index.html`. Click the cone avatar (bottom right). Eyes follow the mouse and the mouth moves while it replies. Speaker button reads replies aloud; microphone button takes spoken questions (Chrome, https or localhost).

## Deploy on GitHub Pages
1. Create a repository and upload every file in this folder to the root.
2. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
3. Live at `https://<username>.github.io/<repo-name>/`.

## Customize
- Flavors and `EMAIL_TO`: `script.js`
- Text, prices, address: `index.html` and the answers (`KB`) at the top of `chatbot.js`
- Chatbot name, greeting, avatar drawing: `CONFIG` and `AVATAR` in `chatbot.js`
- Colors: variables at the top of `style.css` and `chatbot.css`

## Smarter answers (optional)
GitHub Pages is static, so answers come from the built-in list. For an AI model, run your own small backend that holds the API key and returns `{"reply": "..."}`, then set `apiUrl` in `chatbot.js`. Never put an API key in the files.
