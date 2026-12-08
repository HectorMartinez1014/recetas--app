# Recipe Sharing Platform

A web application where users can discover, publish, and manage recipes. The platform provides user profiles and community features that allow users to interact through comments and ratings.
## Live Demo

[View the application](https://recetas-app-kappa.vercel.app/)
## Features

- **User Authentication:** Sign up, sign in, and email-based password recovery.
- **Recipe Management:** Create, browse, edit, and delete recipes.
- **Recipe Details:** Publish recipes with photos, ingredients, and preparation instructions.
- **User Profiles:** Customize profiles with photos and descriptions, and explore recipes published by other users.
- **Community Interaction:** Comment on and rate recipes.
- **Administration Panel:** Manage users, categories, and platform content.
- **Public Browsing:** Browse published recipes without creating an account. Authentication is required for account-related actions and content management.

## Technologies

- **Frontend:** SolidJS, JavaScript, Tailwind CSS
- **Backend:** Supabase
- **Database:** PostgreSQL
- **Authentication:** Supabase Auth
- **Routing:** @solidjs/router
- **Build Tool:** Vite

## Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Ratings
![Ratings](screenshots/ratings.png)

### User Profile
![User Profile](screenshots/user-profile.png)

### Administration Panel
![Administration Panel](screenshots/admin-panel.png)

## Getting Started

### Prerequisites

- Node.js 22 or later
- npm
- A Supabase project

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/HectorMartinez1014/recetas--app.git
   ```

2. Navigate to the project directory:

   ```bash
   cd recetas--app
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the project root and configure the required environment variables.

5. Start the development server:

   ```bash
   npm run dev
   ```

## Environment Variables

The application requires the following variables:

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

Use your own Supabase project credentials. Never expose secret or service-role keys in client-side code.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production server |

## Future Improvements

- Improve database security policies and access control.
- Enhance application performance and user experience.
- Add further recipe discovery and filtering features.

## Author

**Héctor Alejandro Martínez Figueroa**

[GitHub Profile](https://github.com/HectorMartinez1014)