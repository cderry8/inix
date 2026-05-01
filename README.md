# Inix — Real-time Collaborative Workspace

Inix is a unified workspace platform that combines documents, chat, and tasks in one seamless interface. Built for teams who want Notion-grade clarity, Slack-grade speed, and Linear-grade focus.

![Inix](https://img.shields.io/badge/Inix-Workspace-blueviolet)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)

## Features

### Core Workspace
- **Documents** — Rich-text collaborative editing with live cursors and auto-save
- **Chat** — Channels and DMs with typing indicators and real-time messaging
- **Tasks** — Kanban board with drag-and-drop, assignments, and status tracking
- **Activity Feed** — Real-time activity tracking across the workspace
- **Presence** — See who's online and what they're working on

### User Experience
- **Command Palette** — Quick navigation with `⌘+K` (or `Ctrl+K`)
- **Global Search** — Search across documents, messages, and tasks
- **Keyboard Shortcuts** — Press `?` for shortcuts help
- **Notifications** — Real-time notification system with unread badges
- **Dark-First Design** — Cinematic dark interface with glassmorphism effects

### Team Collaboration
- **Workspace Management** — Create and switch between multiple workspaces
- **Member Roles** — Owner, Admin, and Member roles with permissions
- **Invitations** — Invite team members by email
- **Real-time Sync** — Socket.IO powered live updates

## Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Animations**: Framer Motion
- **State Management**: Zustand
- **Rich Text Editor**: Tiptap
- **Real-time**: Socket.IO Client
- **Analytics**: Vercel Analytics & Speed Insights

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js 5
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT with refresh tokens
- **Real-time**: Socket.IO
- **Security**: Helmet, CORS, express-validator

## Getting Started

### Prerequisites
- Node.js 20 or higher
- MongoDB database (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd inix
   ```

2. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd ../backend
   npm install
   ```

4. **Set up environment variables**

   Create `.env` in the backend folder:
   ```env
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/inix
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_REFRESH_SECRET=your-refresh-secret-key-change-this
   ```

   Create `.env.local` in the frontend folder:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```

5. **Start the development servers**

   Backend:
   ```bash
   cd backend
   npm run dev
   ```

   Frontend (in a new terminal):
   ```bash
   cd frontend
   npm run dev
   ```

6. **Open the app**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
inix/
├── frontend/              # Next.js frontend
│   ├── app/               # App Router pages
│   │   ├── (app)/         # Authenticated routes
│   │   ├── (auth)/        # Auth routes (login, register)
│   │   ├── api/           # API routes
│   │   ├── globals.css    # Global styles
│   │   ├── layout.tsx     # Root layout (Analytics & Speed Insights)
│   │   ├── loading.tsx    # Loading state
│   │   ├── page.tsx       # Landing page
│   │   ├── robots.ts      # SEO robots
│   │   ├── sitemap.ts     # SEO sitemap
│   │   └── manifest.ts    # PWA manifest
│   ├── components/        # React components
│   │   ├── AppShell.tsx
│   │   ├── CommandPalette.tsx
│   │   ├── KeyboardShortcuts.tsx
│   │   ├── NotificationsDropdown.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Topbar.tsx
│   │   └── ErrorBoundary.tsx
│   ├── features/          # Feature-based modules
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── documents/
│   │   ├── landing/
│   │   ├── tasks/
│   │   └── workspace/
│   ├── lib/               # Utilities
│   ├── stores/            # Zustand stores
│   └── types/             # TypeScript types
│
└── backend/               # Express backend
    ├── src/
    │   ├── config/        # Configuration
    │   ├── controllers/   # Route controllers
    │   ├── middleware/    # Express middleware
    │   ├── models/        # Mongoose models
    │   ├── routes/        # API routes
    │   ├── utils/         # Utilities
    │   ├── app.js         # Express app setup
    │   └── server.js      # Server entry
    └── .env               # Environment variables
```

## Analytics & Performance

### Vercel Web Analytics
Web Analytics is enabled via `@vercel/analytics` package. It tracks:
- Page views and visitors
- Traffic sources
- Geographic data
- Device information

### Vercel Speed Insights
Speed Insights is enabled via `@vercel/speed-insights` package. It monitors:
- Core Web Vitals (LCP, FID, CLS)
- Page load performance
- Real user metrics

Both are automatically injected in `app/layout.tsx`:
```tsx
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// In the body:
<Analytics />
<SpeedInsights />
```

To view analytics data:
1. Deploy to Vercel
2. Go to your project dashboard
3. Click "Analytics" or "Speed Insights" in the sidebar

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘+K` / `Ctrl+K` | Open Command Palette |
| `⌘+/` / `Ctrl+/` | Focus search |
| `⌘+N` / `Ctrl+N` | New document |
| `?` | Show keyboard shortcuts help |
| `G` then `O` | Go to Overview |
| `G` then `D` | Go to Documents |
| `G` then `T` | Go to Tasks |
| `G` then `C` | Go to Chat |
| `↑` / `↓` | Navigate in command palette |
| `Enter` | Select item |
| `Esc` | Close modal/palette |

## API Endpoints

### Authentication
- `POST /auth/register` — Register new user
- `POST /auth/login` — Login
- `POST /auth/logout` — Logout
- `POST /auth/refresh` — Refresh access token

### Workspaces
- `GET /workspaces` — List user's workspaces
- `POST /workspaces` — Create workspace
- `GET /workspaces/:id` — Get workspace details
- `POST /workspaces/:id/invite` — Invite member
- `PATCH /workspaces/:id/members/:userId/role` — Update member role
- `POST /workspaces/switch` — Switch current workspace

### Documents
- `GET /documents` — List documents
- `POST /documents` — Create document
- `GET /documents/:id` — Get document
- `PATCH /documents/:id` — Update document
- `DELETE /documents/:id` — Delete document

### Tasks
- `GET /tasks` — List tasks
- `POST /tasks` — Create task
- `PATCH /tasks/:id` — Update task
- `POST /tasks/reorder` — Reorder tasks

### Chat
- `GET /messages/channels` — List channels
- `POST /messages/channels/:id` — Send message
- `GET /messages/channels/:id` — Get messages
- `POST /messages/dm` — Start DM

### Search
- `GET /search?q=query` — Search across docs, tasks, messages

### Notifications
- `GET /notifications` — Get notifications
- `PATCH /notifications/:id/read` — Mark as read
- `POST /notifications/read-all` — Mark all read

### Users
- `GET /users/me` — Get current user
- `PATCH /users/me` — Update profile
- `GET /users/lookup?email=` — Lookup user by email

## Deployment

### Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Set root directory to `frontend`
   - Add environment variables

3. **Enable Analytics**
   - In Vercel dashboard, go to Analytics tab
   - Click "Enable"
   - The `@vercel/analytics` package will start collecting data

4. **Enable Speed Insights**
   - In Vercel dashboard, go to Speed Insights tab
   - Click "Enable"
   - The `@vercel/speed-insights` package will start monitoring performance

### Backend Deployment

Deploy the backend to any Node.js hosting service:
- Railway
- Render
- Fly.io
- Heroku
- DigitalOcean

Make sure to set all environment variables on your hosting platform.

## Environment Variables

### Frontend
| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | Yes |

### Backend
| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 4000) |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | Yes |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add my feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a pull request

## License

MIT License — feel free to use this project for personal or commercial purposes.

## Support

For issues and feature requests, please open an issue on GitHub.

---

**Built with ❤️ for focused teams.**
