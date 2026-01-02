# 🍳 Pantry Party

**Pantry Party** is a sleek, modern, and collaborative kitchen companion designed to turn your random fridge ingredients into a group-approved feast. Built for friends and roommates, it allows users to join a virtual "Kitchen Room," list ingredients together, and use AI to generate creative recipe ideas that everyone can vote on.

## ✨ Features

- **🏠 Collaborative Rooms**: Create or join a room using a unique code. Characters are masked for privacy during entry.
- **🛒 Shared Fridge**: Real-time ingredient listing. Add "Secret Ingredients" or visible staples—everyone in the room sees the pantry grow.
- **🤖 Gemini AI Chef**: Powered by Google Gemini 3 Flash, the app generates 4 distinct recipe alternatives based on your specific ingredient list.
- **🗳️ Real-time Voting**: Don't just pick a recipe—debate it! Users can "Like" or "Pass" on recipes and leave optional comments to explain their chef's logic.
- **🔔 Live Notifications**: Stay updated with a custom notification system that alerts you when new users join, recipes are served, or votes are cast.
- **🎨 Modern UI/UX**: A clean, responsive design using Tailwind CSS with a "Glassmorphism" aesthetic and bold, red-themed interactions.

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **AI Engine**: [Google Gemini API](https://ai.google.dev/) (`gemini-3-flash-preview`)
- **Real-time Sync**: `BroadcastChannel API` (Simulates WebSocket behavior for tab-to-tab communication)

## 🚀 Getting Started

### Prerequisites

- A modern web browser.
- A Google Gemini API Key (set via `process.env.API_KEY`).

### Installation

1. Clone the repository to your local machine.
2. Ensure you have an environment variable named `API_KEY` with your Google Gemini credentials.
3. Open `index.html` in your browser or use a local dev server (like Vite or Live Server).

## 📂 Project Structure

- `App.tsx`: The heart of the UI, managing notifications, room state transitions, and layout.
- `services/roomService.ts`: Handles the "Real-time" logic using the BroadcastChannel API, allowing multiple tabs to stay in sync.
- `services/geminiService.ts`: Orchestrates the connection to the Google Gemini SDK for intelligent recipe generation.
- `types.ts`: Centralized TypeScript interfaces for Recipes, Users, and Room Actions.

## 🔐 Privacy & Security

- **Masked Inputs**: Room codes and "Secret" ingredient entries are masked to ensure privacy during shared screen sessions.
- **Local Persistence**: Remembers your "Chef Name" and preferred theme color across sessions using `localStorage`.

## 🤝 Contributing

Contributions are welcome! If you have ideas for new features (like dietary filters or shopping list exports), feel free to fork the repo and submit a PR.

---

*Made with ❤️ for foodies and friends everywhere.*