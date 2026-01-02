#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Uslugi-Help.ru Production Deployment ===${NC}"
echo ""

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root (use sudo)${NC}"
    exit 1
fi

# Configuration
DOMAIN="uslugi-help.ru"
PROJECT_DIR="/var/www/uslugi-help"
CURRENT_USER=$(logname)

echo -e "${YELLOW}Domain:${NC} $DOMAIN"
echo -e "${YELLOW}Install path:${NC} $PROJECT_DIR"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# Step 1: Install system dependencies
echo ""
echo -e "${GREEN}[1/9] Installing system dependencies...${NC}"
apt update
apt install -y python3.11 python3.11-venv python3-pip nodejs npm nginx certbot python3-certbot-nginx git sqlite3

# Step 2: Copy project files
echo ""
echo -e "${GREEN}[2/9] Setting up project directory...${NC}"
if [ ! -d "$PROJECT_DIR" ]; then
    mkdir -p $PROJECT_DIR
    cp -r . $PROJECT_DIR/
    echo "Project files copied to $PROJECT_DIR"
else
    echo "Directory exists, updating files..."
    cp -r . $PROJECT_DIR/
fi

cd $PROJECT_DIR

# Step 3: Setup Python environment
echo ""
echo -e "${GREEN}[3/9] Setting up Python environment...${NC}"
if [ ! -d "backend/.venv" ]; then
    python3.11 -m venv backend/.venv
fi
source backend/.venv/bin/activate
pip install --upgrade pip > /dev/null
pip install -r backend/requirements.txt
deactivate

# Step 4: Create .env file
echo ""
echo -e "${GREEN}[4/9] Configuring environment variables...${NC}"
if [ ! -f "backend/.env" ]; then
    echo "Creating backend/.env file..."
    cat > backend/.env << EOF
JWT_SECRET=$(openssl rand -hex 32)
DATABASE_URL=sqlite:///./data.db
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
JWT_EXPIRES_MINUTES=1440
EOF
    echo -e "${YELLOW}⚠ Edit backend/.env and set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID${NC}"
else
    echo "backend/.env already exists, skipping..."
fi

# Step 5: Setup uploads directory and initialize DB
echo ""
echo -e "${GREEN}[5/9] Initializing database...${NC}"
mkdir -p backend/uploads
source backend/.venv/bin/activate
cd backend
python -c "from app.database import init_db; import asyncio; asyncio.run(init_db())" 2>/dev/null || echo "DB already initialized"
cd ..
deactivate

# Step 6: Build frontend
echo ""
echo -e "${GREEN}[6/9] Building frontend...${NC}"
cd frontend
if [ ! -f ".env" ]; then
    echo "VITE_API_URL=https://$DOMAIN/api" > .env
fi
npm install
npm run build
cd ..

# Step 7: Setup systemd service
echo ""
echo -e "${GREEN}[7/9] Setting up systemd service...${NC}"
cp deploy/backend.service /etc/systemd/system/uslugi-backend.service
systemctl daemon-reload
systemctl enable uslugi-backend
systemctl restart uslugi-backend

# Wait for backend to start
sleep 3
if systemctl is-active --quiet uslugi-backend; then
    echo -e "${GREEN}✓ Backend service started successfully${NC}"
else
    echo -e "${RED}✗ Backend service failed to start. Check: journalctl -u uslugi-backend${NC}"
fi

# Step 8: Setup Nginx
echo ""
echo -e "${GREEN}[8/9] Configuring Nginx...${NC}"
cp deploy/nginx-uslugi-help.conf /etc/nginx/sites-available/uslugi-help
ln -sf /etc/nginx/sites-available/uslugi-help /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

nginx -t
if [ $? -eq 0 ]; then
    systemctl reload nginx
    echo -e "${GREEN}✓ Nginx configured successfully${NC}"
else
    echo -e "${RED}✗ Nginx configuration error${NC}"
    exit 1
fi

# Step 9: Set correct permissions
echo ""
echo -e "${GREEN}[9/9] Setting permissions...${NC}"
chown -R www-data:www-data $PROJECT_DIR
chmod -R 755 $PROJECT_DIR
chmod -R 775 $PROJECT_DIR/backend/uploads
chmod 600 $PROJECT_DIR/backend/.env

echo ""
echo -e "${GREEN}=== Deployment Complete! ===${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Edit backend/.env and set your Telegram credentials:"
echo "   nano $PROJECT_DIR/backend/.env"
echo ""
echo "2. Restart backend after editing .env:"
echo "   systemctl restart uslugi-backend"
echo ""
echo "3. Get SSL certificate:"
echo "   certbot --nginx -d $DOMAIN -d www.$DOMAIN"
echo ""
echo -e "${YELLOW}Check status:${NC}"
echo "  Backend: systemctl status uslugi-backend"
echo "  Nginx: systemctl status nginx"
echo "  Logs: journalctl -u uslugi-backend -f"
echo ""
echo -e "${GREEN}Your site will be available at: https://$DOMAIN${NC}"
echo ""

# Offer to run certbot
read -p "Run certbot now to get SSL certificate? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "Follow the prompts to get your SSL certificate..."
    certbot --nginx -d $DOMAIN -d www.$DOMAIN
    echo ""
    echo -e "${GREEN}✓ SSL certificate installed!${NC}"
fi

echo ""
echo -e "${GREEN}Deployment finished successfully!${NC}"
echo "Visit https://$DOMAIN to see your site"
