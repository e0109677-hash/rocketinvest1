// rocketinvest.js
// ----------------------------------------------------
// Telegram-бот + встроенное веб-приложение Rocket Invest TON
// ----------------------------------------------------
import express from "express";
import TelegramBot from "node-telegram-bot-api";

const TOKEN = "8043738932:AAENH74vT7JtjFsLwtSAuiBavf4W5VjpVTY";   // токен твоего бота
const PORT = 3000;

const app = express();
const bot = new TelegramBot(TOKEN, { polling: true });

// ---------- Telegram-бот ----------
bot.onText(/\/start/, (msg) => {
  const id = msg.from.id.toString();
  const url = `http://localhost:${PORT}/app?user=${id}`;
  const text = `
🚀 *Добро пожаловать в Rocket Invest TON!*

💎 Этот проект позволяет инвестировать TON и получать до *3 % прибыли в день*.
📊 Начисления происходят *автоматически*, с возможностью реинвеста.
⚡ Управляй своим балансом прямо через *Telegram*.
🎯 Цель — увеличить свой TON-баланс и следить за ростом дохода!

Нажми кнопку ниже, чтобы подключиться к Rocket Invest и начать получать прибыль.`;

  bot.sendMessage(id, text, {
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🚀 Открыть Rocket Invest", web_app: { url } }]
      ]
    }
  });
});

// ---------- Express-сервер ----------
app.get("/app", (req, res) => {
  const userId = req.query.user || "guest";
  res.send(`<!DOCTYPE html>
<html lang="ru"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rocket Invest</title>
<style>
body{margin:0;font-family:Roboto,Arial,sans-serif;background:linear-gradient(135deg,#0f2027,#203a43,#2c5364);color:#fff;}
.container{max-width:520px;margin:0 auto;padding:16px;}
h1{text-align:center;margin:10px 0;font-size:26px;}
.tabs{display:flex;gap:6px;margin-bottom:10px;}
.tab{flex:1;padding:10px;text-align:center;border-radius:10px;background:rgba(255,255,255,0.05);cursor:pointer;}
.tab.active{background:#00c6ff;color:#000;font-weight:bold;}
.panel{display:none;background:rgba(255,255,255,0.07);backdrop-filter:blur(10px);
border-radius:12px;padding:20px;box-shadow:0 4px 15px rgba(0,0,0,0.4);}
.panel.active{display:block;}
button{padding:10px 16px;margin:5px;border:none;border-radius:10px;cursor:pointer;font-weight:bold;}
.btn{background:#00c6ff;color:#000;}
.btn-alt{background:#00ff6a;color:#000;}
input{width:100%;padding:8px;border-radius:8px;border:none;margin:5px 0;text-align:center;}
.history{max-height:220px;overflow-y:auto;}
.hist-item{background:rgba(0,0,0,0.2);border-radius:10px;padding:6px 10px;margin:4px 0;}
.modal{position:fixed;top:0;left:0;width:100%;height:100%;display:none;justify-content:center;align-items:center;
background:rgba(0,0,0,0.7);}
.modal-content{background:#1d1f25;padding:20px;border-radius:14px;text-align:center;width:90%;max-width:340px;}
.modal-content p{margin:6px 0;}
.modal-content button{width:100%;margin-top:6px;}
.support{margin-top:20px;background:rgba(0,0,0,0.25);border-radius:10px;padding:12px;text-align:center;}
</style></head>
<body>
<div class="container">
  <h1>🚀 Rocket Invest</h1>

  <div class="tabs">
    <div class="tab active" data-tab="main">Главная</div>
    <div class="tab" data-tab="refs">Рефералы</div>
    <div class="tab" data-tab="tasks">Задания</div>
    <div class="tab" data-tab="history">История</div>
  </div>

  <div id="main" class="panel active">
    <h2>💰 Баланс TON: <span id="tonBalance">0.00000</span> TON</h2>
    <button class="btn" onclick="openTopUp('TON')">Пополнить TON</button>
    <button class="btn-alt" onclick="withdraw('TON')">Вывести TON</button>
    <hr style="margin:15px 0;border-color:rgba(255,255,255,0.1);">
    <h2>💵 Баланс USDT: <span id="usdtBalance">0.00000</span> USDT</h2>
    <button class="btn" onclick="openTopUp('USDT')">Пополнить USDT</button>
    <button class="btn-alt" onclick="withdraw('USDT')">Вывести USDT</button>
    <div class="support">
      ❓ Есть вопросы? Свяжитесь → <b>@Rocetinvesthelp</b><br>
      <button class="btn" style="margin-top:6px;" onclick="copySupport()">📋 Скопировать контакт</button>
    </div>
  </div>

  <div id="refs" class="panel">
    <h3>👥 Реферальная программа</h3>
    <p>+0.003 TON за приглашённого и 7 % от его дохода</p>
    <input id="refLink" readonly>
    <button class="btn" onclick="copyRef()">📋 Скопировать ссылку</button>
  </div>

  <div id="tasks" class="panel">
    <h3>🎯 Задания</h3>
    <div style="background:rgba(0,0,0,0.25);border-radius:10px;padding:10px;margin-bottom:10px;">
      <p>✅ Подпишись на канал → 
        <a href="https://t.me/Roketinvest_canel" target="_blank" style="color:#00c6ff;font-weight:bold;">
        Rocket Invest Channel</a></p>
      <button class="btn" onclick="completeTask()">Проверить (+0.02 TON)</button>
    </div>
  </div>

  <div id="history" class="panel">
    <h3>📜 История</h3>
    <div id="historyList" class="history"></div>
  </div>
</div>

<div class="modal" id="topUpModal">
  <div class="modal-content">
    <h3 id="modalTitle">Пополнение</h3>
    <p>Кошелёк:</p>
    <p><b id="wallet">UQCGFwjE71vyzoT6BTV-PE_NHhytgAyGAgEvkrf0dcg6qZwx</b></p>
    <button onclick="copyText('wallet')">📋 Скопировать кошелёк</button>
    <p style="margin-top:10px;">Мемо (ID пользователя):</p>
    <p><b id="memoId"></b></p>
    <button onclick="copyText('memoId')">📋 Скопировать MEMO</button>
    <button style="margin-top:12px;" class="btn-alt" onclick="closeModal()">Закрыть</button>
  </div>
</div>

<script>
const id="${userId}";
const START_BONUS=0.10,DAILY_RATE=0.03,DAY_MS=86400000;
let users=JSON.parse(localStorage.getItem("users")||"{}");
if(!users[id]){
  users[id]={ton:{balance:START_BONUS,last:Date.now()},usdt:{balance:0,last:Date.now()},
             refs:[],refBonus:0,taskDone:false,history:[\`Стартовый бонус +\${START_BONUS} TON\`]};
  save();
}
document.getElementById("memoId").innerText=id;
document.getElementById("refLink").value=location.origin+location.pathname+"?start="+id;
function save(){localStorage.setItem("users",JSON.stringify(users));}
function nowBal(cur){return cur.balance*Math.exp(Math.log(1+DAILY_RATE)*(Date.now()-cur.last)/DAY_MS);}
function commit(cur,b){cur.balance=b;cur.last=Date.now();save();}
function addHist(t){users[id].history.unshift("["+new Date().toLocaleTimeString()+"] "+t);save();}
function update(){
  const u=users[id];
  document.getElementById("tonBalance").textContent=nowBal(u.ton).toFixed(6);
  document.getElementById("usdtBalance").textContent=nowBal(u.usdt).toFixed(6);
}
setInterval(()=>{
  const u=users[id];
  let bt=nowBal(u.ton);if(bt!==u.ton.balance)commit(u.ton,bt);
  let bu=nowBal(u.usdt);if(bu!==u.usdt.balance)commit(u.usdt,bu);
  update();
},1000);
function openTopUp(cur){document.getElementById("modalTitle").innerText="Пополнение "+cur;document.getElementById("topUpModal").style.display="flex";}
function closeModal(){document.getElementById("topUpModal").style.display="none";}
function copyText(idEl){navigator.clipboard.writeText(document.getElementById(idEl).innerText);alert("Скопировано!");}
function withdraw(cur){
  const min=cur==="TON"?2:5;
  const amt=parseFloat(prompt("Введите сумму ("+cur+") мин."+min+":"));
  if(isNaN(amt)||amt<min)return alert("Минимум "+min+" "+cur);
  const w=prompt("Введите ваш кошелёк TON:");
  if(!w)return;
  const u=users[id],c=cur==="TON"?u.ton:u.usdt,b=nowBal(c);
  if(amt>b)return alert("Недостаточно средств");
  commit(c,b-amt);addHist("Вывод "+amt+" "+cur+" на "+w);update();renderHist();
}
function copyRef(){navigator.clipboard.writeText(document.getElementById("refLink").value);alert("Ссылка скопирована!");}
function completeTask(){
  const u=users[id];if(u.taskDone)return alert("Награда уже получена");
  u.ton.balance=nowBal(u.ton)+0.02;u.taskDone=true;
  addHist("Задание выполнено +0.02 TON");save();update();alert("Поздравляем! +0.02 TON зачислено");
}
function renderHist(){
  const u=users[id],h=document.getElementById("historyList");h.innerHTML="";
  u.history.slice(0,30).forEach(e=>{const d=document.createElement("div");d.className="hist-item";d.textContent=e;h.append(d);});
}
setInterval(renderHist,4000);renderHist();
function copySupport(){navigator.clipboard.writeText("@Rocetinvesthelp");alert("Контакт скопирован!");}
document.querySelectorAll(".tab").forEach(t=>{t.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
document.querySelectorAll(".panel").forEach(p=>p.classList.remove("active"));
t.classList.add("active");document.getElementById(t.dataset.tab).classList.add("active");};});
update();
</script>
</body></html>`);
});

// ---------- запуск ----------
app.listen(PORT, () =>
  console.log("🌐 Открой в Telegram бота и введи /start → порт "+PORT)
);
