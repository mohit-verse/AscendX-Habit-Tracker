# AscendX — Habit Tracker

A modern habit tracking and performance dashboard built with React, Vite, and Supabase. This app helps users build better routines, track daily execution, visualize trends, and stay consistent with measurable goals.

## Overview

AscendX is designed for people who want to turn personal development into a repeatable system. Users can:

- Create and manage recurring habits
- Track boolean and numeric progress daily
- Measure daily, weekly, and streak-based performance
- View analytics and execution insights
- Compete on a public leaderboard
- Use an admin dashboard for user monitoring and management
- Install the app as a progressive web app (PWA)

The project combines a polished UI with real-time cloud persistence, making it suitable as a personal productivity tool or a portfolio-grade habit tracking app.

## Features

### Habit Tracking
- Add custom habits with different weights and targets
- Support for both boolean and numeric habit types
- Daily logging with execution scores
- Habit reordering and personal configuration

### Analytics & Insights
- Daily score calculation and streak tracking
- Weekly average metrics
- Performance summaries and smart coaching insights
- Historical trend analysis for consistency improvement

### User Experience
- Clean dark-mode dashboard interface
- Responsive layout for desktop and mobile use
- Sidebar-based navigation and focused workflow
- PWA support for installable app experience

### Backend & Data Layer
- Supabase authentication and session management
- Row-level secure database schema
- Profiles, habits, and logs stored in a structured relational model
- Admin-only dashboard and leaderboard support

## Tech Stack

- React 18
- Vite
- JavaScript
- Tailwind CSS
- Supabase
- Recharts
- Lucide React
- Vite PWA Plugin

## Repository Structure

```text
Habit-Tracker/
├── public/                 # static assets and PWA metadata
├── src/
│   ├── assets/             # images and icons
│   ├── components/         # app screens and reusable UI blocks
│   ├── context/            # habit state management
│   ├── utils/              # Supabase config and helper functions
│   ├── App.jsx             # main app shell and routing logic
│   ├── main.jsx            # app bootstrap
│   ├── index.css           # base styling
│   └── App.css             # component styling
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── supabase_schema.sql     # database schema
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- A Supabase project

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Set up the database

Import the schema from `supabase_schema.sql` into your Supabase project so the `profiles`, `habits`, and `logs` tables exist with the required policies.

### 4. Run the app

```bash
npm run dev
```

Then open the local URL shown in the terminal (typically http://localhost:5173).

## Production Build

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Notes

This repository includes a PWA configuration and dark UI styling, making it suitable for a local-first productivity app with cloud sync support. The schema and auth logic are designed for a personal habit tracking system with room for future growth, including community features and admin oversight.

## Suggested Repository Description

`Modern habit tracker and productivity dashboard built with React, Vite, Tailwind, and Supabase.`

## License

This project currently does not include a license file. Add a license if you plan to distribute or open-source the project more broadly.
