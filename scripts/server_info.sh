#!/bin/bash
# =============================================================
# server_info.sh — Script bash sederhana untuk EC2 (Amazon Linux / Ubuntu)
# Menampilkan informasi sistem, penggunaan sumber daya, dan
# mengecek apakah aplikasi SewaKos (front-end & back-end) hidup.
# Hasil juga disimpan ke file log.
# Pemakaian:  chmod +x server_info.sh && ./server_info.sh
# =============================================================

LOG_FILE="$HOME/server_report_$(date +%Y%m%d_%H%M%S).log"
API_URL="${API_URL:-http://localhost:3000/api/health}"
WEB_URL="${WEB_URL:-http://localhost:8080/login.html}"
DISK_LIMIT=80   # peringatan jika disk terpakai > 80%

line() { printf '%.0s=' {1..55}; echo; }

{
line
echo " LAPORAN SERVER SEWAKOS - $(date '+%d-%m-%Y %H:%M:%S')"
line
echo "Hostname      : $(hostname)"
echo "OS            : $(grep PRETTY_NAME /etc/os-release | cut -d'"' -f2)"
echo "Kernel        : $(uname -r)"
echo "Uptime        : $(uptime -p)"
echo "IP privat     : $(hostname -I | awk '{print $1}')"
echo "User aktif    : $(whoami)"
echo
echo "--- CPU ---"
echo "Jumlah vCPU   : $(nproc)"
echo "Load average  : $(cut -d' ' -f1-3 /proc/loadavg)"
echo
echo "--- Memori ---"
free -h | awk 'NR==1 || NR==2'
echo
echo "--- Disk (root) ---"
df -h / | awk 'NR==2 {print "Total: "$2"  Terpakai: "$3"  Sisa: "$4"  ("$5")"}'
USED=$(df / | awk 'NR==2 {gsub("%",""); print $5}')
if [ "$USED" -gt "$DISK_LIMIT" ]; then
  echo "PERINGATAN: disk terpakai ${USED}% (di atas ${DISK_LIMIT}%)"
else
  echo "Status disk  : aman (${USED}%)"
fi
echo
echo "--- 5 proses dengan memori terbesar ---"
ps -eo pid,comm,%mem,%cpu --sort=-%mem | head -n 6
echo
echo "--- Cek layanan SewaKos ---"
for target in "Back-end API|$API_URL" "Front-end web|$WEB_URL"; do
  name="${target%%|*}"; url="${target##*|}"
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$url")
  if [ "$code" = "200" ]; then echo "[OK]    $name ($url) -> HTTP $code"
  else echo "[MATI]  $name ($url) -> HTTP ${code:-000}"; fi
done
line
} | tee "$LOG_FILE"

echo "Laporan disimpan di: $LOG_FILE"
