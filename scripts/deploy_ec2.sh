#!/bin/bash
# =============================================================
# deploy_ec2.sh — Instal dan jalankan SewaKos di 1 instance EC2
# (Amazon Linux 2023). Bisa dipakai sebagai "User data" saat
# launch instance, atau dijalankan manual: sudo bash deploy_ec2.sh
#   Back-end  : Node.js Express  -> port 3000
#   Front-end : file statis      -> port 8080
# =============================================================
set -e
REPO_URL="${REPO_URL:-https://github.com/USERNAME/sewakos.git}"   # ganti USERNAME
APP_DIR=/opt/sewakos

echo "[1/4] Instal paket (git, nodejs, python3)"
dnf install -y git nodejs npm python3 >/dev/null

echo "[2/4] Ambil kode dari GitHub"
rm -rf "$APP_DIR" && git clone --depth 1 "$REPO_URL" "$APP_DIR"
cd "$APP_DIR/backend" && npm install --omit=dev >/dev/null

echo "[3/4] Daftarkan service systemd agar otomatis jalan saat boot"
cat > /etc/systemd/system/sewakos-api.service <<EOF
[Unit]
Description=SewaKos REST API
After=network.target
[Service]
WorkingDirectory=$APP_DIR/backend
ExecStart=/usr/bin/node src/server.js
Restart=always
Environment=PORT=3000
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/sewakos-web.service <<EOF
[Unit]
Description=SewaKos Front-end (static)
After=network.target
[Service]
WorkingDirectory=$APP_DIR/frontend
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=always
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now sewakos-api sewakos-web

echo "[4/4] Selesai"
IP=$(curl -s -H "X-aws-ec2-metadata-token: $(curl -s -X PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 60')" http://169.254.169.254/latest/meta-data/public-ipv4)
echo "Front-end : http://$IP:8080"
echo "Back-end  : http://$IP:3000/api/health"
