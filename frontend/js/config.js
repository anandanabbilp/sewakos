// Alamat back-end (REST API via HTTP).
// Lokal: http://localhost:3000/api
// Di EC2/load balancer: ganti dengan http://<IP-publik-atau-DNS-load-balancer>/api
window.API_BASE = window.API_BASE || `http://${location.hostname || 'localhost'}:3000/api`;
