# 💕 Romantic Date Invitation System

A beautiful, full-stack romantic date invitation system with a stunning 3D animation, mobile app with push notifications, and Ubuntu VM deployment.

## ✨ Features

### Website (4-Step Flow)
1. **Invitation Page** - Beautiful envelope animation, runaway "Decline" button that playfully escapes
2. **Checklist Page** - Romantic requirements with customizable items
3. **Date & Location** - iOS-style wheel picker for date/time + location selector
4. **Celebration** - Jaw-dropping 3D Three.js animation with particles, floating hearts, and confetti

### Mobile App (React Native + Expo)
- Beautiful native UI matching the website design
- Push notifications when invitation is accepted
- Offline-first with local storage
- Haptic feedback throughout

### Technical Stack
- **Backend**: Node.js + Express + Socket.io (WebSockets)
- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion
- **3D Graphics**: Three.js + React Three Fiber + Drei
- **Mobile**: React Native + Expo + TypeScript
- **Database**: JSON file-based (easily replaceable with PostgreSQL/MongoDB)
- **Deployment**: Docker + Docker Compose + Nginx + Systemd

## 🎨 Color Palette
All three colors are used throughout the system:
- **Cream**: `#FFEDA8` - Warm, inviting background
- **Pink**: `#FC89AC` - Romantic primary actions
- **Mint**: `#9FE2BF` - Fresh, joyful accents

## 🚀 Quick Start (Development)

### Prerequisites
- Node.js 20+
- npm or yarn
- Git

### Backend
```bash
cd romantic-date-system/backend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev
```

### Frontend
```bash
cd romantic-date-system/frontend
npm install
npm run dev
```

### Mobile App
```bash
cd romantic-date-system/mobile
npm install
npx expo start
```

## 🐳 Production Deployment (Ubuntu VM)

### One-Command Deploy
```bash
# On your Ubuntu VM as root
curl -fsSL https://raw.githubusercontent.com/your-repo/romantic-date/main/deployment/deploy.sh | sudo bash
```

### Manual Deployment

1. **Prepare the VM**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   newgrp docker
   
   # Install Docker Compose
   sudo apt install docker-compose
   ```

2. **Clone & Configure**
   ```bash
   git clone https://github.com/your-repo/romantic-date.git
   cd romantic-date
   cp deployment/.env.production .env
   # Edit .env with your values (especially VAPID keys!)
   ```

3. **Generate VAPID Keys**
   ```bash
   node -e "console.log(require('web-push').generateVAPIDKeys())"
   # Add keys to .env
   ```

4. **Setup SSL (Let's Encrypt)**
   ```bash
   sudo apt install certbot
   sudo certbot certonly --standalone --non-interactive --agree-tos \
     --email admin@your-domain.com -d your-domain.com -d www.your-domain.com
   sudo mkdir -p /etc/nginx/ssl
   sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem /etc/nginx/ssl/fullchain.pem
   sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem /etc/nginx/ssl/privkey.pem
   sudo chmod 644 /etc/nginx/ssl/fullchain.pem
   sudo chmod 600 /etc/nginx/ssl/privkey.pem
   ```

5. **Deploy with Docker**
   ```bash
   docker compose -f deployment/docker-compose.yml build --no-cache
   docker compose -f deployment/docker-compose.yml up -d
   ```

6. **Setup Systemd Service**
   ```bash
   sudo cp deployment/romantic-date.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable romantic-date
   sudo systemctl start romantic-date
   ```

## 📱 Mobile App Build

### Development
```bash
cd mobile
npx expo start
# Scan QR code with Expo Go app
```

### Production Build (EAS)
```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure
eas build --platform all
```

## 🔧 Configuration

### Backend Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |
| `VAPID_PUBLIC_KEY` | Web Push public key | Required for notifications |
| `VAPID_PRIVATE_KEY` | Web Push private key | Required for notifications |
| `JWT_SECRET` | JWT signing secret | Random in production |
| `SESSION_SECRET` | Session secret | Random in production |

### Frontend Environment Variables
Create `.env` in frontend directory:
```env
VITE_API_URL=http://localhost:3000
```

### Mobile App Configuration
Edit `mobile/app.json` for:
- App name, bundle identifier
- Icons, splash screens
- Permissions (notifications, camera, etc.)

## 📁 Project Structure

```
romantic-date-system/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── index.js         # Entry point
│   │   ├── routes/          # API routes
│   │   ├── socket/          # Socket.io handlers
│   │   ├── db/              # JSON database
│   │   ├── services/        # Push notifications
│   │   └── middleware/      # Auth, rate limiting
│   └── package.json
│
├── frontend/                # React + Vite + Three.js
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # 4-step flow pages
│   │   ├── stores/          # Zustand state management
│   │   └── constants/       # Theme, colors
│   └── package.json
│
├── mobile/                  # React Native + Expo
│   ├── src/
│   │   ├── screens/         # App screens
│   │   ├── components/      # Native components
│   │   ├── store/           # Zustand store
│   │   ├── utils/           # Notifications, helpers
│   │   └── constants/       # Theme, colors
│   └── package.json
│
└── deployment/              # Docker + Deployment
    ├── Dockerfile.backend
    ├── Dockerfile.frontend
    ├── docker-compose.yml
    ├── nginx.conf
    ├── romantic-date.service
    ├── deploy.sh
    └── .env.production
```

## 🎯 API Endpoints

### Invitations
- `POST /api/invitations` - Create new invitation
- `GET /api/invitations/:id` - Get invitation
- `PATCH /api/invitations/:id` - Update step/responses
- `POST /api/invitations/:id/decline` - Decline invitation

### Notifications
- `GET /api/notifications/vapid-public-key` - Get VAPID key
- `POST /api/notifications/owner/:invitationId/subscribe` - Bind a Web Push subscription or Expo token to an invitation; requires the `X-Invitation-Owner-Credential` header
- `DELETE /api/notifications/owner/:invitationId/subscribe` - Remove that invitation's owner subscription; requires the same credential

Creating an invitation returns an `ownerCredential` only in the creator's response. Keep it on that device and never add it to the invitation URL; public invitation responses omit it.

### Locations
- `GET /api/locations` - Get all locations
- `POST /api/locations` - Add custom location

### WebSocket Events
- `join:invitation` - Join invitation room
- `step:change` - Step changed
- `checklist:update` - Checklist item toggled
- `datetime:select` - Date/time selected
- `location:select` - Location selected

## 🔒 Security Features

- Helmet.js security headers
- Rate limiting (API: 10 req/s, WS: 5 req/s)
- CORS protection
- Input validation (express-validator)
- Secure WebSocket connections
- VAPID-signed push notifications
- HTTPS enforcement with HSTS
- Fail2ban integration

## 📊 Monitoring & Maintenance

### Health Checks
```bash
# Backend
curl https://your-domain.com/api/health

# Frontend
curl https://your-domain.com/health
```

### Logs
```bash
# Docker logs
docker compose -f deployment/docker-compose.yml logs -f

# Systemd logs
journalctl -u romantic-date -f
```

### Backups
```bash
# Manual backup
/usr/local/bin/backup-romantic-date

# Automatic daily at 3 AM (configured via cron)
```

### Updates
```bash
cd /opt/romantic-date
git pull
docker compose -f deployment/docker-compose.yml up -d --build
```

## 🎨 Customization

### Colors
Edit `frontend/tailwind.config.js` and `mobile/src/constants/theme.ts`

### Checklist Items
Modify `frontend/src/stores/invitationStore.js` and `mobile/src/store/invitationStore.ts`

### Locations
Add via API or edit default locations in store

### 3D Animation
Customize `frontend/src/components/CelebrationScene.jsx`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - feel free to use for your own romantic gestures! 💕

## 💝 Credits

Built with love using:
- [React](https://react.dev/)
- [Three.js](https://threejs.org/)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/)
- [Framer Motion](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Expo](https://expo.dev/)
- [Socket.io](https://socket.io/)
- [web-push](https://github.com/web-push-libs/web-push)

---

**Made with 💕 for someone special**

*May your dates be magical and your code bug-free!*