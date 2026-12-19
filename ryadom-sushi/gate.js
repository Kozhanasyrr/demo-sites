/* Простой пароль для демо. Чтобы открыть сайт всем: удалить строку <script src="gate.js"></script> из index.html */
(function(){
var H='64fb5526e4102d845ce654cf2d6f32da76537a2463454d4b996c4acc9b6deafb',K='rs-gate';
try{if(localStorage.getItem(K)===H)return;}catch(e){}
var d=document.documentElement;d.classList.add('gated');
var st=document.createElement('style');st.textContent='html.gated body{visibility:hidden!important;overflow:hidden!important}#gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#FF6414;font-family:Manrope,system-ui,sans-serif;padding:24px}#gate form{background:#fff;border-radius:24px;padding:32px 28px;width:100%;max-width:360px;text-align:center;box-shadow:0 30px 60px rgba(0,0,0,.2)}#gate h1{font:700 26px/1.1 Oswald,Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:0 0 8px;color:#151312}#gate p{margin:0 0 20px;color:#6b625c;font-size:15px}#gate input{width:100%;box-sizing:border-box;height:50px;border:2px solid #eee3da;border-radius:14px;padding:0 16px;font-size:17px;outline:none}#gate input:focus{border-color:#FF6414}#gate button{margin-top:12px;width:100%;height:50px;border:0;border-radius:999px;background:#151312;color:#fff;font-weight:800;font-size:16px;cursor:pointer}#gate .er{color:#d33;font-size:14px;min-height:20px;margin-top:10px}';
d.appendChild(st);
var g=document.createElement('div');g.id='gate';g.innerHTML='<form><h1>Ryadom Sushi</h1><p>Сайт в разработке. Введите пароль.</p><input type="password" autocomplete="current-password" aria-label="Пароль" autofocus><button type="submit">Открыть</button><div class="er"></div></form>';
d.appendChild(g);
g.querySelector('form').onsubmit=function(ev){ev.preventDefault();var v=g.querySelector('input').value.trim();
crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)).then(function(b){var h=[].map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('');
if(h===H){try{localStorage.setItem(K,H)}catch(e){}location.reload();}else{g.querySelector('.er').textContent='Неверный пароль';}});};
})();
