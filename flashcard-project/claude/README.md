# Flashcards

Needs Node 20.6+ and an OpenAI API key.

    npm install
    cp .env.example .env    # then add your key
    npm run dev             # open http://localhost:5173

Production: `npm run build && npm start`, then open http://localhost:3001.

The key stays on the server. Never put it in React code or a `VITE_` variable.
Before deploying publicly, add rate limiting or sign-in so strangers can't spend your credits.
