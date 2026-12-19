/* Endereço da API.
   Quando o front é aberto pela própria API (http://127.0.0.1:5000), usa o
   mesmo endereço. Se o index.html for aberto direto do disco (file://),
   usa o endereço padrão da API local. */
const API_URL = window.location.protocol.startsWith('http')
  ? window.location.origin
  : 'http://127.0.0.1:5000';
