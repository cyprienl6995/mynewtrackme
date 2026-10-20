# Fitness Tracking PWA - React + Vite

This is a Progressive Web App (PWA) project for a fitness tracking application. The project is built with **React + Vite** and is designed to be a single-page application that can be installed on a user's device and used offline.

## 🚀 Features

- **Progressive Web App (PWA)**: The app is designed to be installable, works offline, and provides a native-like experience.
- **React + Vite**: The frontend is built with React and Vite for fast development and hot module replacement (HMR).
- **Supabase Backend**: The app uses Supabase as a backend for data storage and API calls.
- **Responsive Design**: The UI is optimized for all screen sizes.
- **State Management**: Uses React's built-in state management for simplicity.
- **Accessibility**: The app is accessible and follows best practices for inclusive design.

## 📁 Project Structure

```
.
├── public/              # Static assets (favicon, icons, etc.)
├── src/                # React source code
│   ├── App.jsx         # Main React component
│   ├── main.jsx        # Entry point for the app
│   ├── assets/         # Images and icons
│   ├── index.css       # Global styles
│   └── App.css         # Component-specific styles
├── specs/              # Project specifications and documentation
│   └── 001-fitness-tracking-pwa/
│       ├── data-model.md       # Data model documentation
│       ├── plan.md             # Project plan
│       ├── spec.md             # Specification
│       ├── tasks.md            # Task list
│       ├── contracts/          # API contracts
│       │   └── supabase-api.md # Supabase API contract
│       └── checklists/         # Requirements and checklists
│           └── requirements.md # Checklist of requirements
├── .specify/            # Project management templates and scripts
│   ├── templates/       # Markdown templates for documentation
│   ├── scripts/         # PowerShell scripts for automation
│   ├── integrations/    # Integration manifests
│   └── memory/          # Memory files for project management
├── .opencode/           # OpenCode commands and workflows
│   └── commands/        # Command documentation
├── .git/                # Git repository
├── .env                 # Environment variables
├── .gitignore          # Files to ignore in Git
├── eslint.config.js     # ESLint configuration
├── vite.config.js       # Vite configuration
├── package.json         # Project dependencies and scripts
└── README.md            # This file
```

## 🧰 Technologies Used

- **React** - For building the frontend UI.
- **Vite** - For fast development and build process.
- **TypeScript** (optional) - For type safety and better code structure.
- **ESLint** - For code quality and style enforcement.
- **Supabase** - For backend services and database.
- **PWA** - For offline support and installability.

## 📱 How to Run the App

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/fitness-tracking-pwa.git
cd fitness-tracking-pwa
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

This will start the development server and open the app in your default browser.

### 4. Build for Production

```bash
npm run build
```

This will create a production-ready build in the `dist/` directory.

## 📝 Documentation and Specifications

- **Data Model**: [data-model.md](specs/001-fitness-tracking-pwa/data-model.md)
- **Project Plan**: [plan.md](specs/001-fitness-tracking-pwa/plan.md)
- **Specification**: [spec.md](specs/001-fitness-tracking-pwa/spec.md)
- **Tasks**: [tasks.md](specs/001-fitness-tracking-pwa/tasks.md)
- **Supabase API Contract**: [supabase-api.md](specs/001-fitness-tracking-pwa/contracts/supabase-api.md)
- **Requirements Checklist**: [requirements.md](specs/001-fitness-tracking-pwa/checklists/requirements.md)

## 🛠️ Notes

- The project uses **Supabase** as the backend. Make sure to set up your Supabase project and configure the environment variables in `.env`.
- The app is a **Progressive Web App (PWA)**, so it can be installed on a user's device and used offline.
- The project includes **ESLint** for code quality and style enforcement. You can customize the rules in `eslint.config.js`.
- The project includes **PowerShell scripts** for automation. These can be used to generate documentation, set up tasks, and more.