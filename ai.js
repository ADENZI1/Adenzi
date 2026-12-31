/* ===== Adenzi AI — مساعد ذكي (مستواي / رسالة اليوم / اسأل / شرح الدرس) =====
   الكود كله هنا. المفتاح مش موجود في الموقع: كل النداءات بتمر على بروكسي سيرفر
   بيشيك إن الطالب مسجل دخول الأول. */
(() => {
  "use strict";
  const API = "https://adenzi-ai.marawan9687-com.workers.dev";
  const MAX_CHAT = 12;          // أقصى رسالة في المحادثة الواحدة
  const DAILY_CAP = 25;         // أقصى عدد ردود شات في اليوم للطالب الواحد

  /* ---------- ستايل ---------- */
  const css = `
  #aiFab{position:fixed;inset-inline-start:18px;bottom:18px;z-index:80;width:58px;height:58px;border-radius:50%;
    border:1px solid var(--edge);background:linear-gradient(150deg,var(--brand2),var(--brand));color:#fff;
    font:700 22px var(--disp);cursor:pointer;display:grid;place-items:center;box-shadow:0 18px 40px -18px rgba(10,24,58,.75);
    transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
  #aiFab:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 24px 48px -18px rgba(10,24,58,.85)}
  #aiFab.on{background:linear-gradient(150deg,var(--gold2),var(--gold))}
  #aiWrap{position:fixed;inset:0;z-index:90;display:none;place-items:end center;background:rgba(6,12,26,.5);backdrop-filter:blur(5px)}
  #aiWrap.on{display:grid;animation:aifade .25s var(--ease) both}
  @keyframes aifade{from{opacity:0}to{opacity:1}}
  #aiSheet{width:min(720px,100%);max-height:88vh;display:grid;grid-template-rows:auto auto 1fr auto;gap:10px;
    padding:16px;border-radius:26px 26px 0 0;background:linear-gradient(158deg,var(--card2),var(--card));
    border:1px solid var(--edge);box-shadow:var(--shadow);backdrop-filter:blur(22px);animation:aiup .32s var(--ease) both;overflow:hidden}
  @keyframes aiup{from{transform:translateY(30px);opacity:.4}to{transform:none;opacity:1}}
  #aiSheet h3{margin:0;font:700 19px var(--disp);color:var(--brand);display:flex;align-items:center;gap:8px}
  #aiSheet h3 span{margin-inline-start:auto;cursor:pointer;font-size:20px;color:var(--mut);line-height:1}
  .aiTabs{display:flex;gap:6px;flex-wrap:wrap}
  .aiTabs button{flex:1 1 auto;font:700 13px var(--disp);padding:9px 8px;border-radius:14px;cursor:pointer;
    border:1px solid var(--line);background:rgba(255,255,255,.45);color:var(--brand)}
  .aiTabs button.on{background:linear-gradient(135deg,var(--brand2),var(--brand));color:#fff;border-color:transparent}
  #aiBody{overflow:auto;display:grid;gap:10px;align-content:start;min-height:120px}
  #aiBody p{margin:0;font-size:15px;line-height:1.85;color:var(--tx);white-space:pre-wrap;word-break:break-word}
  #aiBody .aiHint{color:var(--mut);font-size:13.5px}
  #aiBody textarea,#aiBody input,#aiBody select{font:600 15px var(--body);padding:12px 14px;border-radius:14px;
    border:1px solid var(--line);background:rgba(255,255,255,.75);color:var(--tx);width:100%}
  #aiBody .aiRow{display:flex;gap:8px;flex-wrap:wrap}
  #aiBody .aiRow>*{flex:1 1 150px}
  #aiBody .aiCard{padding:14px 16px;border-radius:18px;border:1px solid var(--line);background:rgba(255,255,255,.55);display:grid;gap:8px}
  #aiBody .aiCard b{font:700 15px var(--disp);color:var(--brand)}
  .aiMsg{max-width:88%;padding:11px 14px;border-radius:16px;font-size:15px;line-height:1.8;white-space:pre-wrap}
  .aiMsg.u{justify-self:end;background:linear-gradient(135deg,var(--brand2),var(--brand));color:#fff}
  .aiMsg.a{justify-self:start;background:rgba(255,255,255,.8);border:1px solid var(--line);color:var(--tx)}
  .aiMsg.e{justify-self:start;background:rgba(239,99,32,.12);border:1px solid rgba(239,99,32,.35);color:var(--tx)}
  #aiFoot{display:flex;gap:8px;align-items:center}
  #aiFoot .btn{flex:1;padding:12px}
  .aiLoad{display:inline-flex;gap:5px;align-items:center;color:var(--mut);font-size:14px}
  .aiLoad i{width:7px;height:7px;border-radius:50%;background:var(--gold);animation:aiblink 1s infinite}
  .aiLoad i:nth-child(2){animation-delay:.15s}.aiLoad i:nth-child(3){animation-delay:.3s}
  @keyframes aiblink{0%,100%{opacity:.25}50%{opacity:1}}
  #aiEx{margin:6px 0 0;display:inline-flex;gap:6px;align-items:center}
  html[data-theme=dark] #aiBody textarea,html[data-theme=dark] #aiBody input,html[data-theme=dark] #aiBody select{background:rgba(255,255,255,.08);color:#eef}
  html[data-theme=dark] #aiBody .aiCard{background:rgba(255,255,255,.07)}
  html[data-theme=dark] .aiMsg.a{background:rgba(255,255,255,.1);color:#eef}
  @media(max-width:520px){#aiSheet{max-height:92vh;border-radius:22px 22px 0 0}}
  `;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- أدوات ---------- */
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const day = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  async function token() {
    try {
      if (typeof fb === "function") await fb();
      const u = firebase.auth && firebase.auth().currentUser;
      if (!u) return null;
      return await u.getIdToken();
    } catch (e) { console.error(e); return null; }
  }

  async function call(mode, payload) {
    const t = await token();
    if (!t) throw new Error("auth");
    const r = await fetch(API, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + t },
      body: JSON.stringify({ mode, ...payload })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) {
      const code = d.error || ("http" + r.status);
      const e = new Error(code); e.code = code; throw e;
    }
    return d.text;
  }

  const errText = e => {
    const c = (e && e.code) || "";
    if (c === "busy" || c === "http429") return "المساعد مشغول دلوقتي بسبب الضغط. جرّب تاني بعد شوية.";
    if (c === "auth" || c === "unauthorized") return "لازم تكون مسجل دخول عشان تستخدم المساعد.";
    return "حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.";
  };

  /* اسم الصف بالعربي بدل الكود (s2 -> الصف الثاني – الثانوي) */
  function gradeLabel() {
    try {
      const g = ses && ses.st && ses.st.grade;
      if (!g) return "";
      if (typeof GL === "function") { const l = GL(g); if (l && l !== "—") return l; }
      return g;
    } catch (_) { return ""; }
  }

  /* ---------- بيانات الطالب ---------- */
  async function myResults() {
    try { return Object.values(await loadR()); } catch (_) { return []; }
  }

  function summary(R) {
    const seen = R.filter(x => !x.hidden);
    const bySub = {};
    seen.forEach(x => {
      const k = x.sj || "عام";
      const o = bySub[k] = bySub[k] || { n: 0, sum: 0, last: 0 };
      o.n++; o.sum += (+x.p || 0); o.last = Math.max(o.last, x.at || 0);
    });
    const subs = Object.entries(bySub).map(([k, o]) => ({
      subject: k, count: o.n, avg: Math.round(o.sum / o.n),
      last: new Date(o.last).toLocaleDateString("ar-EG")
    })).sort((a, b) => b.count - a.count);
    const recent = seen.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 8).map(x => ({
      name: String(x.n || "").slice(0, 60), course: String(x.cn || "").slice(0, 60),
      score: x.s + "/" + x.t, percent: x.p, date: new Date(x.at || 0).toLocaleDateString("ar-EG")
    }));
    const avg = seen.length ? Math.round(seen.reduce((a, x) => a + (+x.p || 0), 0) / seen.length) : 0;
    return {
      student: (ses && ses.st && ses.st.name) || "",
      grade: gradeLabel(),
      subjects: subs, recent, overall: avg, total: seen.length
    };
  }

  /* ---------- الواجهة ---------- */
  let wrap, body, foot, curTab = "level", chat = [], busy = false;

  function mount() {
    if (document.getElementById("aiFab")) return;
    const fab = document.createElement("button");
    fab.id = "aiFab"; fab.type = "button"; fab.title = "مساعد أدينزي"; fab.textContent = "✦";
    fab.onclick = open;
    document.body.appendChild(fab);

    wrap = document.createElement("div"); wrap.id = "aiWrap";
    wrap.innerHTML = `<div id="aiSheet" role="dialog" aria-label="مساعد أدينزي">
      <h3>✦ مساعد أدينزي <span id="aiX" title="قفل">✕</span></h3>
      <div class="aiTabs">
        <button data-t="level" class="on">مستواي</button>
        <button data-t="daily">رسالة اليوم</button>
        <button data-t="chat">اسأل</button>
        <button data-t="explain">شرح درس</button>
      </div>
      <div id="aiBody"></div>
      <div id="aiFoot"></div>
    </div>`;
    document.body.appendChild(wrap);
    body = wrap.querySelector("#aiBody");
    foot = wrap.querySelector("#aiFoot");
    wrap.querySelector("#aiX").onclick = close;
    wrap.onclick = e => { if (e.target === wrap) close(); };
    wrap.querySelectorAll(".aiTabs button").forEach(b => b.onclick = () => tab(b.dataset.t));
  }

  function open() { mount(); wrap.classList.add("on"); document.getElementById("aiFab").classList.add("on"); tab(curTab); }
  function close() { if (wrap) wrap.classList.remove("on"); const f = document.getElementById("aiFab"); if (f) f.classList.remove("on"); }

  function loading(msg) { body.innerHTML = `<span class="aiLoad"><i></i><i></i><i></i> ${esc(msg || "بفكر...")}</span>`; }

  function tab(t) {
    curTab = t;
    wrap.querySelectorAll(".aiTabs button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    foot.innerHTML = "";
    if (t === "level") levelTab();
    if (t === "daily") dailyTab();
    if (t === "chat") chatTab();
    if (t === "explain") explainTab();
  }

  /* ---------- ١) مستواي ---------- */
  async function levelTab() {
    loading("بجمع نتايجك...");
    const R = await myResults();
    if (!R.length) { body.innerHTML = `<p class="aiHint">لسه مفيش نتايج واجبات أو امتحانات على حسابك. أول ما تحل حاجة، هحللك مستواك هنا.</p>`; return; }
    const S = summary(R);
    const key = "adzai_lvl_" + (ses.uid || "x") + "_" + day();
    const cached = lsGet(key, null);
    if (cached) return showLevel(S, cached);

    body.innerHTML = `<div class="aiCard"><b>نتايجك</b>
      <p>${S.total} نتيجة – متوسطك ${S.overall}%</p>
      <p class="aiHint">${S.subjects.slice(0, 6).map(s => esc(s.subject) + ": " + s.avg + "%").join(" · ")}</p></div>`;
    loading("بحلل مستواك...");
    try {
      const txt = await call("progress", { context: S });
      lsSet(key, txt);
      showLevel(S, txt);
    } catch (e) { body.innerHTML = `<p class="aiHint">${esc(errText(e))}</p>`; }
  }

  function showLevel(S, txt) {
    body.innerHTML = `<div class="aiCard"><b>نتايجك</b>
        <p>${S.total} نتيجة – متوسطك ${S.overall}%</p>
        <p class="aiHint">${S.subjects.slice(0, 6).map(s => esc(s.subject) + ": " + s.avg + "%").join(" · ")}</p></div>
      <div class="aiCard"><b>تحليل مستواك</b><p>${esc(txt)}</p></div>`;
    foot.innerHTML = `<button class="btn g" id="aiLvlAgain">تحليل جديد</button>`;
    const b = foot.querySelector("#aiLvlAgain");
    if (b) b.onclick = () => { try { localStorage.removeItem("adzai_lvl_" + (ses.uid || "x") + "_" + day()); } catch (_) {} levelTab(); };
  }

  /* ---------- ٢) رسالة اليوم ---------- */
  async function dailyTab() {
    const key = "adzai_day_" + (ses.uid || "x") + "_" + day();
    const cached = lsGet(key, null);
    if (cached) {
      body.innerHTML = `<div class="aiCard"><b>رسالة النهاردة</b><p>${esc(cached)}</p></div>`;
      return;
    }
    loading("بجهز رسالتك...");
    const R = await myResults();
    const S = R.length ? summary(R) : { student: (ses.st && ses.st.name) || "", grade: (ses.st && ses.st.grade) || "", subjects: [], overall: 0, total: 0 };
    try {
      const txt = await call("daily", { context: S });
      lsSet(key, txt);
      body.innerHTML = `<div class="aiCard"><b>رسالة النهاردة</b><p>${esc(txt)}</p></div>`;
    } catch (e) { body.innerHTML = `<p class="aiHint">${esc(errText(e))}</p>`; }
  }

  /* ---------- ٣) اسأل ---------- */
  function chatTab() {
    chat = lsGet("adzai_chat_" + (ses.uid || "x"), []);
    renderChat();
    foot.innerHTML = `<textarea id="aiIn" rows="1" placeholder="اكتب سؤالك... مثال: مش فاهم قانون أوم" style="flex:2"></textarea>
      <button class="btn" id="aiSend" style="flex:0 0 auto">إرسال</button>`;
    const inp = foot.querySelector("#aiIn"), btn = foot.querySelector("#aiSend");
    const send = async () => {
      const v = inp.value.trim();
      if (!v || busy) return;
      const cap = lsGet("adzai_cap_" + day(), 0);
      if (cap >= DAILY_CAP) { addMsg("e", "خلصت حصتك من الأسئلة النهاردة. كفاية كده وارجع بكرة تكمل 🙂"); return; }
      inp.value = ""; busy = true; btn.disabled = true;
      chat.push({ role: "user", content: v }); renderChat(true);
      try {
        const txt = await call("chat", { messages: chat.slice(-MAX_CHAT) });
        chat.push({ role: "assistant", content: txt });
        lsSet("adzai_chat_" + (ses.uid || "x"), chat.slice(-MAX_CHAT));
        lsSet("adzai_cap_" + day(), cap + 1);
      } catch (e) { addMsg("e", errText(e)); }
      busy = false; btn.disabled = false; renderChat();
    };
    btn.onclick = send;
    inp.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
    inp.focus();
  }

  function addMsg(cls, text) { chat.push({ role: cls === "u" ? "user" : "assistant", content: text, err: cls === "e" }); renderChat(); }

  function renderChat(pending) {
    const msgs = chat.map(m => `<div class="aiMsg ${m.err ? "e" : (m.role === "user" ? "u" : "a")}">${esc(m.content)}</div>`).join("");
    body.innerHTML = msgs + (pending ? `<span class="aiLoad"><i></i><i></i><i></i> بفكر...</span>` : "");
    body.scrollTop = body.scrollHeight;
  }

  /* ---------- ٤) شرح درس ---------- */
  function currentLecture() {
    const h = document.querySelector("#av h3.sth");
    const inApp = location.hash === "#app";
    return inApp && h ? h.textContent.trim() : "";
  }

  function explainTab(pre) {
    const topic = pre || currentLecture();
    const subs = ["علوم", "رياضيات", "لغة عربية", "إنجليزي", "فيزياء", "كيمياء", "أحياء", "دراسات", "تاريخ", "جغرافيا"];
    body.innerHTML = `<div class="aiCard"><b>اشرحلي الدرس</b>
      <div class="aiRow"><input id="aiTopic" placeholder="اسم الدرس أو الموضوع" value="${esc(topic)}">
      <select id="aiSub">${subs.map(s => `<option>${s}</option>`).join("")}</select></div>
      <p class="aiHint">اكتب اسم الدرس بأي صيغة، وأنا أشرحهولك خطوة خطوة بمثال.</p></div>
      <div id="aiExp"></div>`;
    foot.innerHTML = `<button class="btn" id="aiGo">اشرح</button>`;
    const inp = body.querySelector("#aiTopic");
    foot.querySelector("#aiGo").onclick = async () => {
      const t = inp.value.trim();
      if (!t) { inp.focus(); return; }
      const sub = body.querySelector("#aiSub").value;
      const out = body.querySelector("#aiExp");
      out.innerHTML = `<span class="aiLoad"><i></i><i></i><i></i> بشرح...</span>`;
      try {
        const txt = await call("explain", {
          prompt: "اشرح: " + t + " — المادة: " + sub,
          context: { grade: gradeLabel(), subject: sub, topic: t }
        });
        out.innerHTML = `<div class="aiCard"><b>${esc(t)}</b><p>${esc(txt)}</p></div>`;
      } catch (e) { out.innerHTML = `<p class="aiHint">${esc(errText(e))}</p>`; }
    };
  }

  /* ---------- زرار «اشرح الدرس» جوه صفحة المحاضرة ---------- */
  function injectLectureBtn() {
    const av = document.getElementById("av");
    if (!av || location.hash !== "#app") return;
    const title = av.querySelector("h3.sth");
    if (!title || !av.querySelector("#pw")) return;
    if (av.querySelector("#aiEx")) return;
    const b = document.createElement("button");
    b.id = "aiEx"; b.className = "btn g"; b.type = "button";
    b.textContent = "✦ اشرحلي الدرس ده";
    b.onclick = () => { open(); tab("explain"); explainTab(title.textContent.trim()); };
    title.after(b);
  }

  const mo = new MutationObserver(() => { clearTimeout(mo._t); mo._t = setTimeout(injectLectureBtn, 400); });
  mo.observe(document.body, { childList: true, subtree: true });

  /* ---------- تشغيل ---------- */
  const tick = setInterval(() => {
    const ok = typeof ses !== "undefined" && ses && ses.role === "student" && location.hash === "#app";
    const fab = document.getElementById("aiFab");
    if (ok && !fab) mount();
    if (!ok && fab && !wrap.classList.contains("on")) { fab.remove(); wrap && wrap.remove(); wrap = null; }
    if (ok) injectLectureBtn();
  }, 1200);
})();
