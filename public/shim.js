/* Collega l'app a Vercel: finge l'API "claude.use" usando le funzioni in /api. */
(function () {
  var L = localStorage;
  function rnd(n) {
    var a = new Uint8Array(n); crypto.getRandomValues(a);
    return Array.from(a, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  var pid = L.getItem("fmc_pid"); if (!pid) { pid = rnd(12); L.setItem("fmc_pid", pid); }
  var tok = L.getItem("fmc_tok"); if (!tok) { tok = rnd(16); L.setItem("fmc_tok", tok); }
  var adm = L.getItem("fmc_adm") || "";
  var subs = [], last = null, lastStr = "", started = false;

  function hdr() { var h = { "content-type": "application/json" }; if (adm) h["x-admin"] = adm; return h; }
  async function api(path, opt) {
    var r = await fetch(path, opt);
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }
  function emit(s, d) {
    if (s.k === "g") {
      s.cb({ exists: !!d.game, data: function () { return d.game; } });
    } else {
      s.cb({ docs: d.teams.map(function (t) {
        return { id: t.id, data: function () { var o = Object.assign({}, t); delete o.id; return o; } };
      }) });
    }
  }
  async function pull(bust) {
    try {
      var d = await api("/api/state" + (bust ? "?t=" + Date.now() : ""));
      var str = JSON.stringify(d);
      if (str === lastStr) return;
      lastStr = str; last = d;
      subs.forEach(function (s) { emit(s, d); });
    } catch (e) {
      if (!last) subs.forEach(function (s) { if (s.err) s.err(e); });
    }
  }
  function start() {
    if (started) return; started = true;
    pull();
    setInterval(function () { if (!document.hidden) pull(); }, 8000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) pull(true); });
  }
  function sub(k, cb, err) {
    var s = { k: k, cb: cb, err: err }; subs.push(s); start();
    if (last) emit(s, last);
  }
  var db = {
    doc: function (path) {
      return {
        onSnapshot: function (cb, err) { sub("g", cb, err); },
        set: async function (data) {
          if (path === "game/state")
            await api("/api/game", { method: "POST", headers: hdr(), body: JSON.stringify({ game: data }) });
          else
            await api("/api/team", { method: "POST", headers: hdr(), body: JSON.stringify({ id: path.split("/")[1], tok: tok, data: data }) });
          await pull(true);
        },
        delete: async function () {
          await api("/api/team?id=" + encodeURIComponent(path.split("/")[1]), { method: "DELETE", headers: hdr() });
          await pull(true);
        }
      };
    },
    collection: function () { return { onSnapshot: function (cb, err) { sub("t", cb, err); } }; }
  };
  var admP = null;
  function isAdm() {
    if (!adm) return Promise.resolve(false);
    if (!admP) admP = fetch("/api/login", { method: "POST", headers: hdr() })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) { L.removeItem("fmc_adm"); adm = ""; } return !!j.ok; })
      .catch(function () { return false; });
    return admP;
  }
  function toDataUrl(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(blob);
    });
  }
  window.claude = {
    use: async function (n) {
      if (n === "db") return db;
      if (n === "user") return { id: async function () { return pid; }, canEdit: isAdm, isOwner: isAdm };
      if (n === "assets") {
        if (!(await isAdm())) return null;
        return { upload: async function (blob) {
          var r = await api("/api/blob", { method: "POST", headers: hdr(), body: JSON.stringify({ data: await toDataUrl(blob) }) });
          return { id: r.id, url: "/_blob/" + r.id };
        } };
      }
      return null;
    }
  };
  document.addEventListener("DOMContentLoaded", function () {
    var f = document.createElement("div");
    f.style.cssText = "text-align:center;margin:28px 0 8px";
    var b = document.createElement("button");
    b.style.cssText = "border:0;background:none;color:#6b7280;font-size:.8rem;box-shadow:none";
    b.textContent = adm ? "Esci da organizzatore" : "\uD83D\uDD11 Organizzatore";
    b.onclick = async function () {
      if (adm) { L.removeItem("fmc_adm"); location.reload(); return; }
      var p = prompt("Password organizzatore"); if (!p) return;
      try {
        var r = await fetch("/api/login", { method: "POST", headers: { "x-admin": p } });
        var j = await r.json();
        if (j.ok) { L.setItem("fmc_adm", p); location.reload(); } else alert("Password errata");
      } catch (e) { alert("Errore di rete, riprova"); }
    };
    f.appendChild(b); document.querySelector("main").appendChild(f);
  });
})();
