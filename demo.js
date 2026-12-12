"use strict";
(() => {
  const DATA = {"types":{"tent":{"name":"Tent site","short":"Tent","day":40,"week":240,"month":null},"we":{"name":"Water and electric","short":"Water and electric","day":50,"week":300,"month":1200},"full":{"name":"Full hookup, 30 amp","short":"Full hookup","day":65,"week":390,"month":1560},"premium":{"name":"Premium full hookup, 50 amp","short":"Premium full hookup","day":75,"week":450,"month":1800}},"products":[{"id":"tee","name":"Owl T-shirt","price":22,"sizes":["Small","Medium","Large","XL","2XL"],"text":"Pine green cotton with the barred owl on the front."},{"id":"kids","name":"Kids' owl T-shirt","price":16,"sizes":["Youth small","Youth medium","Youth large"],"text":"The same owl in lantern yellow, cut for campers under 12."},{"id":"hoodie","name":"Campfire hoodie","price":42,"sizes":["Small","Medium","Large","XL","2XL"],"text":"Heavy barn red hoodie for cool nights by the lake."},{"id":"magnet","name":"Campground sign magnet","price":5,"text":"A fridge sized copy of the sign at the entrance."},{"id":"mug","name":"Camp mug","price":14,"text":"A lake blue mug for coffee at the picnic table."},{"id":"sticker","name":"Round owl sticker","price":4,"text":"A weatherproof sticker for campers, coolers and water bottles."}],"sites":{"A1":"full","A2":"full","A3":"full","A4":"full","A5":"full","A6":"full","A7":"full","A8":"full","A9":"full","A10":"full","A11":"full","A12":"full","A13":"full","A14":"full","A16":"full","A18":"full","A19":"full","A20":"we","A21":"we","A22":"we","A23":"we","A24":"we","A25":"we","A26":"we","A27":"we","B1":"full","B2":"full","B3":"full","B4":"full","B5":"full","B6":"full","B7":"full","B8":"full","B9":"full","B10":"full","B11":"full","B12":"full","B14":"full","B16":"full","B17":"we","B18":"we","B19":"we","C2":"full","C3":"full","C4":"full","C6":"full","C7":"full","C8":"full","C9":"full","C12":"full","C13":"full","D4":"full","D5":"full","D6":"full","D7":"full","D8":"full","D9":"full","D10":"full","D11":"full","D13":"full","D14":"full","D16":"full","E1":"full","E2":"full","E3":"tent","E4":"tent","E7":"tent","E8":"tent","E9":"tent","E10":"tent","E11":"we","F1":"full","F2":"full","F4":"full","F6":"tent","F9":"tent","F10":"tent","F11":"tent","F12":"tent","F13":"tent","F14":"tent","F15":"tent","F17":"tent","F18":"tent","A28":"tent","P2":"full"}};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const press = (btns, on) => btns.forEach((b) => b.setAttribute("aria-pressed", String(b === on)));

  /* menu */
  const burger = $(".burger"), nav = $("#nav");
  const menu = (open) => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); burger.textContent = open ? "Close" : "Menu"; };
  burger.addEventListener("click", () => menu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); burger.focus(); } });

  /* price finder */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const now = new Date(), y = now > new Date(now.getFullYear(), 9, 17) ? now.getFullYear() + 1 : now.getFullYear();
  const first = `${y}-05-01`, last = `${y}-10-31`, today = iso(now), min = today > first ? today : first;
  const fa = $("#fa"), fd = $("#fd"), ft = $("#ft"), fo = $("#fo");
  [fa, fd].forEach((i) => { i.min = min; i.max = last; });
  const utc = (v) => Date.parse(v + "T00:00:00Z");
  const cost = (t, n) => { // lowest mix of nightly, weekly and 30 night rates
    const best = [0];
    for (let i = 1; i <= n; i++) best[i] = Math.min(best[i - 1] + t.day, best[Math.max(0, i - 7)] + t.week, t.month ? best[Math.max(0, i - 30)] + t.month : Infinity);
    return best[n];
  };
  const nextDay = (v) => { const d = v ? new Date(utc(v) + 864e5).toISOString().slice(0, 10) : min; return d > min ? d : min; };
  const say = (msg, bad) => { fo.textContent = msg; [fa, fd].forEach((i) => i.removeAttribute("aria-invalid")); if (bad) { bad.setAttribute("aria-invalid", "true"); bad.focus(); } };
  $("#finder").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = DATA.types[ft.value];
    if (!fa.value) return say("Choose the day you arrive.", fa);
    if (fa.value < min || fa.value > last) return say(`We're open May to October ${y}. Choose an arrival date in that season.`, fa);
    if (!fd.value) return say("Choose the day you leave.", fd);
    if (fd.value > last) return say(`Choose a day to leave on or before October 31, ${y}.`, fd);
    const n = Math.round((utc(fd.value) - utc(fa.value)) / 864e5);
    if (n < 1) return say("The day you leave has to be after the day you arrive.", fd);
    const c = cost(t, n);
    say(`${n} ${n === 1 ? "night" : "nights"} on a ${t.short.toLowerCase()} site: about ${money(c)}. ` + (n === 1 ? "One night stays are paid in full once the office approves them." : `Once the office approves your stay, a 50% deposit of ${money(c / 2)} holds it.`) + " The office confirms the final price. ");
    const go2 = el("a", "Request these dates"); go2.href = "#reserve"; go2.addEventListener("click", () => request(ft.value, null, fa.value, fd.value)); fo.append(go2);
  });
  fa.addEventListener("change", () => { fd.min = nextDay(fa.value); });

  /* sample reservation request: nothing is sent or saved */
  const R = Object.fromEntries(["rt", "rs", "ra", "rd", "rn", "rc", "rp", "ru", "rl", "rname", "rphone", "rmail", "rnote", "rage", "rok"].map((id) => [id, $("#" + id)]));
  const kind = (t) => (t === "premium" ? "full" : t), tentish = () => R.rt.value === "tent" || R.ru.value === "Tent";
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const long = (v) => new Date(utc(v)).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "long", day: "numeric", year: "numeric" });
  const siteOptions = [...R.rs.options].slice(1);
  [R.ra, R.rd].forEach((i) => { i.min = min; i.max = last; });

  const datesError = () => {
    if (!R.ra.value) return ["ra", "Choose the day you arrive."];
    if (R.ra.value < min || R.ra.value > last) return ["ra", `We're open May to October ${y}. Choose a date in that season.`];
    if (!R.rd.value) return ["rd", "Choose the day you leave."];
    if (R.rd.value > last) return ["rd", `Choose a day on or before October 31, ${y}.`];
    if (R.rd.value <= R.ra.value) return ["rd", "Choose a day after the day you arrive."];
    return null;
  };
  // Rates cover 2 adults and 2 children, or up to 4 adults. Extra adults are $10 a night, extra children $5.
  const extra = (a, c) => Math.min(10 * Math.max(0, a - 2) + 5 * Math.max(0, c - 2), 10 * Math.max(0, a - 4) + 5 * Math.max(0, c - Math.max(0, 4 - a)));
  const estimate = () => {
    if (datesError()) return null;
    const n = Math.round((utc(R.rd.value) - utc(R.ra.value)) / 864e5), site = cost(DATA.types[R.rt.value], n), more = n * extra(+R.rn.value, +R.rc.value);
    return { n, site, more, total: site + more };
  };
  const rows = (dl, list) => { dl.textContent = ""; list.forEach(([a, b, cls]) => { const d = el("div", null, cls); d.append(el("dt", a), el("dd", b)); dl.append(d); }); };
  const bill = () => {
    const e = estimate(), t = DATA.types[R.rt.value];
    const list = e
      ? [[`${t.short}, ${plural(e.n, "night", "nights")}`, money(e.site)], ...(e.more ? [["Extra guests", money(e.more)]] : []), ["Estimated total", money(e.total)], ["Due today", "$0", "tot"]]
      : [[t.short, `${money(t.day)} a night`], ["Due today", "$0", "tot"]];
    const note = e
      ? (e.n === 1 ? "One night stays are paid in full once we approve them." : `After we approve your stay, a 50% deposit of ${money(e.total / 2)} holds your site.`) + " The office confirms the final price."
      : "Choose your dates to see an estimate at the 2026 rates.";
    $$(".bill").forEach((b) => { rows($("dl", b), list); $("p", b).textContent = note; });
  };
  let was = "";
  const fit = () => { // only offer sites of the chosen type, and only ask for a length when there is a camper
    siteOptions.forEach((o) => { o.hidden = o.disabled = o.dataset.k !== kind(R.rt.value); });
    if (R.rs.selectedOptions[0].disabled) R.rs.value = "";
    if (R.rt.value === "tent") { R.ru.value = "Tent"; flag("ru", ""); } else if (was === "tent") R.ru.value = "";
    was = R.rt.value;
    $("#rlbox").hidden = tentish();
    bill();
  };
  const flag = (id, text) => { $(`#${id}-e`).textContent = text; if (text) R[id].setAttribute("aria-invalid", "true"); else R[id].removeAttribute("aria-invalid"); };
  const checks = {
    ru: () => !R.ru.value && "Choose what you're camping in.",
    rl: () => !tentish() && !(/^\d{1,3}$/.test(R.rl.value.trim()) && +R.rl.value >= 6 && +R.rl.value <= 60) && "Enter the length in feet, such as 28.",
    rname: () => !R.rname.value.trim() && "Enter your name.",
    rphone: () => !/^1?\d{10}$/.test(R.rphone.value.replace(/\D/g, "")) && "Enter a 10 digit phone number.",
    rmail: () => !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(R.rmail.value.trim()) && "Enter an email address, such as name@example.com.",
    rage: () => !R.rage.checked && "Reservations are only for guests 21 and over.",
    rok: () => !R.rok.checked && "Please read the refund policy and check this box.",
  };
  Object.keys(R).filter((id) => $(`#${id}-e`)).forEach((id) => ["input", "change"].forEach((n) => R[id].addEventListener(n, () => { flag(id, ""); if (id === "ra") flag("rd", ""); })));
  ["rt", "ru"].forEach((id) => R[id].addEventListener("change", fit));
  ["ra", "rd", "rn", "rc"].forEach((id) => R[id].addEventListener("change", bill));
  R.ra.addEventListener("change", () => { R.rd.min = nextDay(R.ra.value); });

  $("#rq").addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = []; ["ra", "rd"].forEach((id) => flag(id, ""));
    const d = datesError(); if (d) { flag(...d); bad.push(d[0]); }
    Object.keys(checks).forEach((id) => { const m = checks[id]() || ""; flag(id, m); if (m) bad.push(id); });
    if (bad.length) return R[bad[0]].focus();
    const c = estimate(), t = DATA.types[R.rt.value], who = R.rname.value.trim();
    $("#doneh").textContent = "Your request is in";
    $("#donep").textContent = `Thanks, ${who}. You asked for ${plural(c.n, "night", "nights")} on a ${t.short.toLowerCase()} site, from ${long(R.ra.value)} to ${long(R.rd.value)}. Nothing has been charged.`;
    rows($("#mail"), [
      ["Guest", who], ["Phone", R.rphone.value.trim()], ["Email", R.rmail.value.trim()], ["Arriving", long(R.ra.value)], ["Leaving", long(R.rd.value)],
      ["Type of site", t.name], ["Site requested", R.rs.value || "No preference"], ["Camping in", tentish() ? "Tent" : `${R.ru.value}, ${+R.rl.value} feet`],
      ["Guests", `${plural(+R.rn.value, "adult", "adults")}, ${plural(+R.rc.value, "child", "children")}, ${plural(+R.rp.value, "pet", "pets")}`],
      ...(R.rnote.value.trim() ? [["Note", R.rnote.value.trim()]] : []), ["Estimated total", money(c.total)],
    ]);
    $("#rform").hidden = true; $("#rdone").hidden = false; $("#rdone").focus({ preventScroll: true }); $("#reserve").scrollIntoView();
  });
  $("#rback").addEventListener("click", () => { $("#rdone").hidden = true; $("#rform").hidden = false; R.rt.focus({ preventScroll: true }); $("#reserve").scrollIntoView(); });
  const request = (type, site, a, d) => { // fill the form in from the price box or the map
    $("#rdone").hidden = true; $("#rform").hidden = false;
    if (type) R.rt.value = type; fit(); if (site != null) R.rs.value = site;
    if (a) { R.ra.value = a; R.rd.min = nextDay(a); flag("ra", ""); } if (d) { R.rd.value = d; flag("rd", ""); }
    bill();
  };
  fit();

  /* map */
  const posts = $$(".post"), jump = $("#jump"), info = $("#siteinfo"), chips = $$("[data-f]");
  const filter = (f) => { press(chips, chips.find((c) => c.dataset.f === f)); posts.forEach((p) => p.classList.toggle("dim", f !== "all" && !p.classList.contains(f))); };
  const pick = (id) => {
    posts.forEach((p) => p.classList.toggle("on", p.dataset.id === id));
    jump.value = id; info.textContent = "";
    if (!id) return info.append(el("p", "Choose a site here or tap one on the map."));
    const k = DATA.sites[id], t = DATA.types[k];
    info.append(el("div", id, "num"), el("h2", t.short), el("p", `${money(t.day)} a night or ${money(t.week)} a week at the 2026 rate.`));
    if (k === "full") info.append(el("p", "Larger 50 amp premium sites are $75 a night. Ask the office which ones."));
    const b = el("a", "Price a stay here", "btn"); b.href = "#price"; b.addEventListener("click", () => { ft.value = k; });
    b.className = "btn plain"; const r = el("a", "Request this site", "btn"); r.href = "#reserve"; r.addEventListener("click", () => request(k, id)); const row = el("div", null, "row"); row.append(r, b); info.append(row);
  };
  posts.forEach((p) => p.addEventListener("click", () => pick(p.dataset.id)));
  jump.addEventListener("change", () => { filter("all"); pick(jump.value); const on = $(".post.on"), box = $(".mapbox"); if (on) { const a = on.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollBy({ left: a.left - b.left - b.width / 2, top: a.top - b.top - b.height / 2 }); } });
  chips.forEach((c) => c.addEventListener("click", () => filter(c.dataset.f)));

  /* events */
  const ev = $$("[data-e]");
  ev.forEach((b) => b.addEventListener("click", () => { press(ev, b); $$(".events li").forEach((l) => { l.hidden = b.dataset.e !== "all" && !l.dataset.k.split(" ").includes(b.dataset.e); }); }));

  /* magazine */
  const book = $("#book"), leaves = $$(".leaf", book), N = leaves.length, wide = matchMedia("(min-width:56rem)");
  let at = 0;
  const go = (i, dir) => {
    i = Math.max(0, Math.min(N - 1, i));
    const two = wide.matches, solo = !two || i === 0 || i === N - 1;
    if (!solo && i % 2 === 0) i--;
    at = i;
    const show = solo ? [i] : [i, i + 1];
    book.className = "book" + (two ? (solo ? " solo" : "") : " single") + (dir ? " turn-" + dir : "");
    leaves.forEach((l, n) => { l.classList.toggle("show", show.includes(n)); l.classList.toggle("left", !solo && n === i); l.classList.toggle("right", !solo && n === i + 1); });
    $("#count").textContent = i === 0 ? "Cover" : i === N - 1 ? "Back cover" : solo ? `Page ${i + 1} of ${N}` : `Pages ${i + 1} and ${i + 2} of ${N}`;
    $("#prev").disabled = i === 0; $("#next").disabled = show.includes(N - 1); $("#goto").value = String(i);
  };
  const step = (d) => { const solo = !wide.matches || at === 0 || at === N - 1; go(d > 0 ? at + (solo ? 1 : 2) : at - 1, d > 0 ? "next" : "prev"); };
  $("#prev").addEventListener("click", () => step(-1));
  $("#next").addEventListener("click", () => step(1));
  $("#goto").addEventListener("change", (e) => go(+e.target.value, +e.target.value > at ? "next" : "prev"));
  book.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" && !$("#next").disabled) { e.preventDefault(); step(1); } if (e.key === "ArrowLeft" && !$("#prev").disabled) { e.preventDefault(); step(-1); } });
  let sx = null, sy = 0;
  book.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  book.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) { if (dx < 0 && !$("#next").disabled) step(1); if (dx > 0 && !$("#prev").disabled) step(-1); } });
  wide.addEventListener("change", () => go(at));
  go(0);

  /* store */
  const cart = new Map(), dlg = $("#cart"), open = $("#cartbtn"), lines = $("#lines"), msg = $("#cartmsg");
  const draw = () => {
    let count = 0, sum = 0; lines.textContent = "";
    cart.forEach((l, key) => {
      count += l.q; sum += l.q * l.p.price;
      const row = el("li"), left = el("div"), qty = el("div", null, "qty"), name = l.p.name + (l.size ? `, ${l.size}` : "");
      left.append(el("b", name));
      const btn = (t, label, f) => { const b = el("button", t); b.type = "button"; b.setAttribute("aria-label", label); b.addEventListener("click", () => { f(); msg.textContent = ""; draw(); (dlg.querySelector(`[aria-label="${CSS.escape(label)}"]`) || $("#cartx")).focus(); }); return b; };
      qty.append(btn("−", `Remove one ${name}`, () => { if (--l.q < 1) cart.delete(key); }), el("span", l.q), btn("+", `Add one more ${name}`, () => { l.q = Math.min(20, l.q + 1); }));
      row.append(left, el("b", money(l.q * l.p.price)), qty); lines.append(row);
    });
    if (!count) lines.append(el("li", "Your cart is empty."));
    $("#total").textContent = money(sum); $("#checkout").disabled = !count;
    open.hidden = !count; open.textContent = `Cart (${count})`;
  };
  $$("[data-add]").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = DATA.products.find((x) => x.id === f.dataset.add), s = $("select", f), size = s ? s.value : "", key = p.id + "|" + size;
    const l = cart.get(key) || { p, size, q: 0 }; l.q = Math.min(20, l.q + 1); cart.set(key, l); msg.textContent = ""; draw(); dlg.showModal();
  }));
  open.addEventListener("click", () => { msg.textContent = ""; dlg.showModal(); });
  $("#cartx").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  $("#checkout").addEventListener("click", () => { msg.textContent = "This is a demo, so nothing was ordered. On the finished site this button opens your card processor's own secure checkout page."; });
  draw();

  /* weather, from the National Weather Service */
  const wx = $("#wx"), get = (u) => fetch(u, { signal: AbortSignal.timeout(12000) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  get("https://api.weather.gov/points/43.7184,-71.5215").then((p) => get(p.properties.forecast)).then((f) => {
    const ps = f.properties.periods, ul = el("ul", null, "days");
    ps.forEach((d, i) => { if (!d.isDaytime || ul.children.length > 2) return; const li = el("li"), night = ps[i + 1]; li.append(el("b", d.name), el("span", `${d.temperature}°`, "t"), el("small", (night ? `Low ${night.temperature}°. ` : "") + d.shortForecast)); ul.append(li); });
    if (!ul.children.length) throw new Error("empty");
    wx.textContent = ""; wx.append(ul);
  }).catch(() => { const p = el("p", "The forecast isn't loading right now. "), a = el("a", "See it at weather.gov"); a.href = "https://forecast.weather.gov/MapClick.php?lat=43.7184&lon=-71.5215"; a.rel = "noopener"; p.append(a); wx.textContent = ""; wx.append(p); });
})();
