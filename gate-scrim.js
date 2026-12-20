// 1군 스크림 기록 — encrypt.mjs 가 출입문(gate-template.html)의 스크림 자리표에 이 파일을 그대로 끼워 넣는다(12/18 분리).
// 고치는 담당: 화면·동작 = Cowork · 빌드·배포·서버 = Code. 약속과 금지 사항은 HLE허브_툴킷/회신_Code_스크림_이관.md.
// 이 파일은 출입문 스크립트 한가운데 들어가므로 import/export 없이 출입문의 ST · S · rest · api · logEvent · esc · GI · OPENED 를 그대로 쓴다.
            /* ── 1군 스크림 기록(12/17~ · 12/11 사용자 결정) ──
               출입문이 1군 허브 위에 띄우는 겹창(#hle-scrim). 허브는 단추(#hubscr)만 두고 window.HLEGATE.scrim.open() 을 부른다.
               기록은 서버(scrim1_games · 스크린샷 비공개 보관함 scrim1-shots)에만 둔다 — 허브 파일 · localStorage 에 넣지 않는다.
               보기 = 1군 권한 전원(hub_can_view_team1) · 쓰기 = 관리자 또는 「스크림 기록」 켠 1군 계정(hub_can_scrim1 · ST.scrim1). 막는 것은 서버 규칙.
               허브 단축키는 html.hle-scrim-open 이거나 대상이 #hle-scrim 안이면 반응하지 않는다(허브 __hleScrimBusy).
               챔피언 이름 = ddragon ko_KR(출입문이 직접) · 그림 = 사이트 /img/cs(없으면 ddragon). */
            const SCR = { rows: null, champs: null, byId: {}, ddv: "", tab: "summary", view: null, form: null, prev: null, pick: null, filt: { patch: "", days: 0, q: "" }, urls: [] };
            const SCR_POS = ["탑", "정글", "미드", "원딜", "서폿"];
            const SCR_BUCKET = "scrim1-shots";
            GI.scr = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';
            const scrCanWrite = () => !!(ST && (ST.tier === "admin" || ST.scrim1));
            const scrMine = (r) => !!(ST && (ST.tier === "admin" || (scrCanWrite() && r.entered_by === S.email)));
            const scrToday = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10);
            const SCR_CSS = ":host{all:initial}:host([hidden]){display:none!important}.ov{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-family:Pretendard,system-ui,-apple-system,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo',sans-serif;font-size:13.5px;line-height:1.5;color:#ece9e1;word-break:keep-all;-webkit-font-smoothing:antialiased}"
                + ".ov *{box-sizing:border-box}.ov b{font-weight:800}"
                + ".ov .sb{position:absolute;inset:0;background:rgba(6,6,7,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}"
                + ".ov .pn{position:relative;display:flex;flex-direction:column;width:min(1120px,calc(100vw - 32px));height:min(860px,calc(100vh - 32px));background:#141414;border:1px solid rgba(255,255,255,.12);border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}"
                + ".ov .hd{display:flex;align-items:center;gap:14px;padding:14px 18px;border-bottom:2px solid #f37321;background:#101010;outline:none;flex:none}"
                + ".ov .hd .tt{font-size:16px;font-weight:800;color:#fff;white-space:nowrap}.ov .hd .tt i{font-style:normal;font-size:11.5px;font-weight:700;color:#f5a06b;margin-left:7px;padding:2px 7px;border:1px solid rgba(243,115,33,.5);border-radius:999px;vertical-align:2px}"
                + ".ov .tabs{display:flex;gap:4px;margin-left:8px;flex-wrap:wrap}"
                + ".ov button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0;margin:0;line-height:inherit;text-transform:none;letter-spacing:normal}"
                + ".ov .tabs button{padding:7px 14px;border-radius:999px;font-weight:700;color:#bdb9ae;border:1px solid transparent}.ov .tabs button:hover{color:#fff;background:rgba(255,255,255,.05)}"
                + ".ov .tabs button[aria-selected=true]{color:#fff;background:rgba(243,115,33,.16);border-color:rgba(243,115,33,.55)}"
                + ".ov .hd .x{margin-left:auto;width:34px;height:34px;border-radius:10px;font-size:22px;line-height:34px;text-align:center;color:#bdb9ae}.ov .hd .x:hover{background:rgba(255,255,255,.08);color:#fff}"
                + ".ov .bd{flex:1;overflow:auto;padding:18px 20px 26px;overscroll-behavior:contain}"
                + ".ov :focus-visible{outline:2px solid #f5a06b;outline-offset:2px}"
                + ".ov .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}"
                + ".ov .card{background:#1b1b1a;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:14px 16px;min-width:0;overflow-x:auto}"
                + ".ov .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))}"
                + ".ov h4{margin:0 0 10px;font-size:13px;font-weight:800;color:#f5c7a6;letter-spacing:.02em}"
                + ".ov .kpi{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}.ov .kpi div{flex:1;min-width:120px;background:#1b1b1a;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 14px}"
                + ".ov .kpi b{display:block;font-size:24px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.ov .kpi span{font-size:12px;color:#9a968c}"
                + ".ov table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.ov th{font-size:11.5px;font-weight:700;color:#9a968c;text-align:left;padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.08);white-space:nowrap}"
                + ".ov td{padding:7px 8px;border-bottom:1px solid rgba(255,255,255,.05);vertical-align:middle}.ov td.n,.ov th.n{text-align:right}"
                + ".ov tr.go{cursor:pointer}.ov tr.go:hover td{background:rgba(255,255,255,.035)}"
                + ".ov .w{color:#5fd068;font-weight:800}.ov .l{color:#ef6b6b;font-weight:800}.ov .mut{color:#9a968c}"
                + ".ov td:first-child{white-space:nowrap}.ov .bar{position:relative;height:6px;border-radius:3px;background:rgba(239,107,107,.35);min-width:36px}.ov .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:#5fd068}"
                + ".ov .side{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11.5px;font-weight:800}.ov .side.blue{background:rgba(70,130,255,.18);color:#8fb4ff}.ov .side.red{background:rgba(239,80,80,.18);color:#ff9b9b}"
                + ".ov .ch{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.ov .ch img,.ov .ic{width:26px;height:26px;border-radius:7px;object-fit:cover;background:#262624;flex:none}"
                + ".ov .ics{display:inline-flex;gap:3px}.ov .ics img{width:24px;height:24px;border-radius:6px;object-fit:cover;background:#262624}"
                + ".ov .tag{display:inline-block;padding:1px 8px;margin:1px 3px 1px 0;border-radius:999px;font-size:11.5px;background:rgba(255,255,255,.07);color:#d8d4ca}"
                + ".ov .btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;font-weight:700;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#ece9e1;white-space:nowrap}.ov .btn:hover{border-color:rgba(243,115,33,.6);color:#fff}"
                + ".ov .btn.pri{background:#f37321;border-color:#f37321;color:#160c05}.ov .btn.pri:hover{background:#ff8a3d}.ov .btn.del{color:#ff9b9b}.ov .btn[disabled]{opacity:.45;cursor:default}"
                + ".ov input,.ov select,.ov textarea{font:inherit;color:#fff;background:#0f0f0f;border:1px solid rgba(255,255,255,.16);border-radius:9px;padding:7px 10px;min-height:36px;width:100%}"
                + ".ov input:focus,.ov select:focus,.ov textarea:focus{border-color:#f37321;outline:none}.ov textarea{min-height:90px;resize:vertical}"
                + ".ov label.f{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#9a968c}"
                + ".ov .fg{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:14px}"
                + ".ov .seg{display:flex;border:1px solid rgba(255,255,255,.16);border-radius:9px;overflow:hidden;min-height:36px}.ov .seg button{flex:1;padding:0 10px;font-weight:800;color:#bdb9ae}"
                + ".ov .seg button[aria-pressed=true].blue{background:rgba(70,130,255,.3);color:#fff}.ov .seg button[aria-pressed=true].red{background:rgba(239,80,80,.32);color:#fff}"
                + ".ov .seg button[aria-pressed=true].W{background:rgba(95,208,104,.28);color:#fff}.ov .seg button[aria-pressed=true].L{background:rgba(239,107,107,.3);color:#fff}"
                + ".ov .teams{display:grid;gap:14px;grid-template-columns:1fr 1fr;margin-bottom:14px}"
                + ".ov .slots{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.ov .slot{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:10px;border:1px dashed rgba(255,255,255,.18);min-height:74px;justify-content:center;font-size:11.5px;color:#9a968c;text-align:center}"
                + ".ov .slot.on{border-style:solid;border-color:rgba(255,255,255,.14);background:#1f1f1e;color:#ece9e1}.ov .slot img{width:38px;height:38px;border-radius:9px;object-fit:cover}.ov .slot:hover{border-color:#f37321}"
                + ".ov .slots.ban .slot{min-height:56px}.ov .slots.ban .slot img{width:30px;height:30px;filter:grayscale(.6)}"
                + ".ov .drop{border:1px dashed rgba(255,255,255,.22);border-radius:12px;padding:14px;text-align:center;color:#9a968c}.ov .drop.on{border-color:#f37321;background:rgba(243,115,33,.07)}"
                + ".ov .shots{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}.ov .shot{position:relative;width:180px;height:110px;border-radius:10px;overflow:hidden;background:#0d0d0d;border:1px solid rgba(255,255,255,.1)}.ov .shot img{width:100%;height:100%;object-fit:cover;cursor:zoom-in}"
                + ".ov .shot .rm{position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,.7);color:#fff;font-size:15px;line-height:24px;text-align:center}"
                + ".ov .pk{position:absolute;z-index:3;width:min(460px,calc(100vw - 40px));max-height:min(440px,70vh);display:flex;flex-direction:column;background:#1b1b1a;border:1px solid rgba(243,115,33,.5);border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.6);padding:10px}"
                + ".ov .pk .gr{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;margin-top:8px}"
                + ".ov .pk .gr button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 2px;border-radius:9px;font-size:11px;color:#d8d4ca}.ov .pk .gr button:hover,.ov .pk .gr button.hi{background:rgba(243,115,33,.18);color:#fff}"
                + ".ov .pk .gr button[disabled]{opacity:.25;cursor:default}.ov .pk .gr img{width:40px;height:40px;border-radius:9px;object-fit:cover}"
                + ".ov .big{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center;cursor:zoom-out}.ov .big img{max-width:96%;max-height:94%;border-radius:8px}"
                + ".ov .toast{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:6;padding:9px 16px;border-radius:999px;background:#262624;border:1px solid rgba(243,115,33,.5);color:#fff;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.5)}"
                + ".ov .empty{padding:50px 10px;text-align:center;color:#9a968c}.ov .empty b{display:block;color:#ece9e1;font-size:15px;margin-bottom:6px}"
                + ".ov .err{color:#ff9b9b;font-weight:700}.ov .ok{color:#7fd88a;font-weight:700}"
                + "@media (max-width:760px){.ov .pn{width:100vw;height:100vh;height:100dvh;border-radius:0;border:0}.ov .hd{flex-wrap:wrap;gap:8px;padding:10px 12px}.ov .tabs{order:3;width:100%;margin:0}.ov .bd{padding:14px 12px 24px}"
                + ".ov .teams{grid-template-columns:1fr}.ov .grid{grid-template-columns:1fr}.ov .hide-s{display:none}.ov input,.ov select,.ov textarea{font-size:16px}}";

            function scrimInit() {
                if (!(ST && (ST.tier === "team1" || ST.tier === "both" || ST.tier === "admin"))) return;
                if (/^\/2026(\/|$)/.test(location.pathname)) return;   // 2026 보관판에는 통로를 두지 않는다
                window.HLEGATE = { scrim: { open: (o) => { scrOpen(o); }, canWrite: () => scrCanWrite() } };
                const fire = () => { try { window.dispatchEvent(new CustomEvent("hle-scrim-ready")); } catch (e) {} };
                fire(); window.addEventListener("load", fire, { once: true });
            }
            async function scrChamps() {
                if (SCR.champs) return SCR.champs;
                try {
                    const vs = await (await fetch("https://ddragon.leagueoflegends.com/api/versions.json")).json();
                    SCR.ddv = vs[0];
                    const d = (await (await fetch("https://ddragon.leagueoflegends.com/cdn/" + SCR.ddv + "/data/ko_KR/champion.json")).json()).data;
                    SCR.champs = Object.values(d).map((c) => ({ id: c.id, nm: c.name })).sort((a, b) => a.nm.localeCompare(b.nm, "ko"));
                } catch (e) { SCR.champs = []; }
                SCR.champs.forEach((c) => { SCR.byId[c.id] = c; });
                return SCR.champs;
            }
            const scrNm = (id) => (SCR.byId[id] && SCR.byId[id].nm) || id || "";
            const scrImg = (id, cls) => id ? '<img' + (cls ? ' class="' + cls + '"' : "") + ' src="/img/cs/' + encodeURIComponent(id) + '.webp" data-dd="' + esc(id) + '" alt="' + esc(scrNm(id)) + '" title="' + esc(scrNm(id)) + '" loading="lazy">' : "";
            function scrFixImgs(root) {
                root.querySelectorAll("img[data-dd]").forEach((im) => { if (im._dd) return; im._dd = 1; im.addEventListener("error", () => { if (im.dataset.dd && SCR.ddv) { const id = im.dataset.dd; im.removeAttribute("data-dd"); im.src = "https://ddragon.leagueoflegends.com/cdn/" + SCR.ddv + "/img/champion/" + id + ".png"; } }, { once: true }); });
            }
            async function scrLoad(force) {
                if (SCR.rows && !force) return SCR.rows;
                SCR.rows = (await rest("scrim1_games?select=*&order=played_on.desc,set_no.desc.nullslast,id.desc&limit=3000")) || [];
                return SCR.rows;
            }
            function scrToast(t) {
                const ov = scrR(); if (!ov) return; let el = ov.querySelector(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); ov.querySelector(".pn").appendChild(el); }
                el.textContent = t; clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 2600);
            }
            const $scr = () => document.getElementById("hle-scrim");
            const scrR = () => { const h = $scr(); return h && h.shadowRoot; };   // 겹창 안(shadow) — querySelector 는 여기서
            function scrBuild() {
                if (!document.getElementById("hle-scrim-style")) { const st = document.createElement("style"); st.id = "hle-scrim-style"; st.textContent = SCR_CSS; (document.head || document.body).appendChild(st); }
                // 겹창은 shadow 안에 그린다 — 허브 · 출입문 CSS(.card · .drop · .grid …)와 서로 섞이지 않게(12/17 미리보기에서 겹침 확인)
                const host = document.createElement("div"); host.id = "hle-scrim"; host.hidden = true;
                host.style.cssText = "position:fixed;inset:0;z-index:2147483600";
                const R = host.attachShadow({ mode: "open" });
                const ov = document.createElement("div"); ov.className = "ov";
                ov.innerHTML = '<style>' + SCR_CSS + '</style><div class="sb"></div><div class="pn" role="dialog" aria-modal="true" aria-labelledby="hle-scrim-tt"><div class="hd" tabindex="-1"><span class="tt" id="hle-scrim-tt">스크림 기록<i>1군</i></span>'
                    + '<div class="tabs" role="tablist"><button role="tab" data-t="summary">요약</button><button role="tab" data-t="list">전체 기록</button>' + (scrCanWrite() ? '<button role="tab" data-t="write">기록하기</button>' : "") + "</div>"
                    + '<button class="x" aria-label="닫기" title="닫기 (Esc)">×</button></div><div class="bd"></div></div>';
                R.appendChild(ov); document.body.appendChild(host);
                ov.querySelector(".sb").addEventListener("click", scrClose);
                ov.querySelector(".x").addEventListener("click", scrClose);
                ov.querySelector(".tabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-t]"); if (b) scrTab(b.dataset.t); });
                host.addEventListener("keydown", scrKey);
                document.addEventListener("paste", (e) => { const o = $scr(); if (o && !o.hidden) scrPaste(e); }, true);   // 초점이 겹창 밖(본문)에 있어도 붙여 넣기를 받는다
                return host;
            }
            function scrKey(e) {
                const ov = scrR();
                if (e.key === "Escape") {
                    e.preventDefault(); e.stopPropagation();
                    const big = ov.querySelector(".big"); if (big) { big.remove(); return; }
                    if (SCR.pick) { scrPickClose(true); return; }
                    scrClose(); return;
                }
                if (e.key === "Tab") {   // 겹창 안에서만 돈다
                    const f = [...ov.querySelectorAll('button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
                    if (!f.length) return;
                    const i = f.indexOf(ov.activeElement);
                    if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
                    else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
                }
                e.stopPropagation();
            }
            async function scrOpen(opt) {
                const ov = $scr() || scrBuild();
                if (ov.hidden) {
                    SCR.prev = document.activeElement;
                    try { if (SCR.prev && SCR.prev.tagName === "IFRAME") SCR.prev.blur(); } catch (e) {}
                }
                document.documentElement.classList.add("hle-scrim-open");
                ov.hidden = false;
                let t = (opt && opt.tab) || "summary"; if (t === "write" && !scrCanWrite()) t = "summary";
                if (t === "write") SCR.form = null;
                await scrTab(t);
            }
            function scrClose() {
                const ov = $scr(); if (!ov || ov.hidden) return;
                scrPickClose();
                ov.hidden = true; document.documentElement.classList.remove("hle-scrim-open");
                SCR.urls.forEach((u) => URL.revokeObjectURL(u)); SCR.urls = [];
                const p = SCR.prev; SCR.prev = null;
                try { if (p && p.isConnected && p.focus) p.focus(); } catch (e) {}
            }
            async function scrTab(t, keepView) {
                const ov = scrR(); SCR.tab = t; if (!keepView) SCR.view = null;
                ov.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t ? "true" : "false"));
                const bd = ov.querySelector(".bd"); bd.innerHTML = '<div class="empty">불러오는 중…</div>';
                try { await Promise.all([scrChamps(), scrLoad()]); }
                catch (e) { bd.innerHTML = '<div class="empty"><b class="err">기록을 불러오지 못했습니다.</b>' + esc(e.message || e) + '<br><br><button class="btn" data-a="retry">다시 시도</button></div>'; bd.querySelector("[data-a=retry]").onclick = () => { SCR.rows = null; scrTab(t); }; return; }
                if (t === "summary") scrSummary(bd);
                else if (t === "list") { if (SCR.view) scrDetail(bd, SCR.view); else scrList(bd); }
                else scrWrite(bd);
                scrFixImgs(bd);
                bd.scrollTop = 0;
                const first = t === "write" ? bd.querySelector("input,select,textarea") : ov.querySelector(".hd");
                try { (first || ov.querySelector(".hd")).focus({ preventScroll: true }); } catch (e) {}
            }

            /* 요약 */
            function scrFiltered() {
                const f = SCR.filt; let rows = SCR.rows.slice();
                if (f.patch) rows = rows.filter((r) => r.patch === f.patch);
                if (f.days) { const lim = new Date(Date.now() + 324e5 - f.days * 864e5).toISOString().slice(0, 10); rows = rows.filter((r) => r.played_on >= lim); }
                return rows;
            }
            const scrPct = (w, n) => n ? Math.round(w / n * 100) : 0;
            const scrWL = (w, n) => '<span class="w">' + w + '</span><span class="mut">–</span><span class="l">' + (n - w) + "</span>";
            const scrBar = (w, n) => '<div class="bar" title="' + scrPct(w, n) + '%"><i style="width:' + scrPct(w, n) + '%"></i></div>';
            function scrGroup(rows, keyFn) {
                const m = new Map();
                rows.forEach((r) => { [].concat(keyFn(r)).forEach((k) => { if (k == null || k === "") return; const g = m.get(k) || { k, n: 0, w: 0 }; g.n++; if (r.result === "W") g.w++; m.set(k, g); }); });
                return [...m.values()].sort((a, b) => b.n - a.n || b.w - a.w);
            }
            function scrSummary(bd) {
                const all = SCR.rows;
                if (!all.length) { bd.innerHTML = '<div class="empty"><b>아직 기록이 없습니다.</b>' + (scrCanWrite() ? '첫 스크림을 기록해 보세요.<br><br><button class="btn pri" data-a="new">＋ 기록하기</button>' : "코치 · 분석관이 기록하면 여기에 모입니다.") + "</div>"; const b = bd.querySelector("[data-a=new]"); if (b) b.onclick = () => scrTab("write"); return; }
                const patches = [...new Set(all.map((r) => r.patch).filter(Boolean))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
                const rows = scrFiltered(), n = rows.length, w = rows.filter((r) => r.result === "W").length;
                const side = (s) => rows.filter((r) => r.side === s), bl = side("blue"), rd = side("red");
                const wOf = (a) => a.filter((r) => r.result === "W").length;
                const days = new Set(rows.map((r) => r.played_on)).size;
                let h = '<div class="row" style="margin-bottom:14px"><label class="f" style="width:150px">패치<select data-f="patch"><option value="">전체</option>' + patches.map((p) => '<option' + (SCR.filt.patch === p ? " selected" : "") + ">" + esc(p) + "</option>").join("") + "</select></label>"
                    + '<label class="f" style="width:150px">기간<select data-f="days">' + [[0, "전체"], [7, "최근 7일"], [14, "최근 14일"], [30, "최근 30일"]].map(([v, t]) => '<option value="' + v + '"' + (SCR.filt.days === v ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>"
                    + (scrCanWrite() ? '<button class="btn pri" data-a="new" style="margin-left:auto;align-self:flex-end">＋ 기록하기</button>' : "") + "</div>";
                if (!n) { bd.innerHTML = h + '<div class="empty">이 조건에 맞는 기록이 없습니다.</div>'; scrSumBind(bd); return; }
                h += '<div class="kpi"><div><b>' + scrPct(w, n) + '%</b><span>승률 · ' + scrWL(w, n) + " · " + n + "세트</span></div>"
                    + '<div><b><span class="side blue">블루</span> ' + scrPct(wOf(bl), bl.length) + '%</b><span>' + scrWL(wOf(bl), bl.length) + " · " + bl.length + "세트</span></div>"
                    + '<div><b><span class="side red">레드</span> ' + scrPct(wOf(rd), rd.length) + '%</b><span>' + scrWL(wOf(rd), rd.length) + " · " + rd.length + "세트</span></div>"
                    + "<div><b>" + days + "</b><span>스크림한 날 · 상대 " + new Set(rows.map((r) => r.opp)).size + "팀</span></div></div>";
                const tbl = (title, list, label, max) => '<div class="card"><h4>' + title + "</h4>" + (list.length ? "<table><thead><tr><th>" + label + '</th><th class="n">세트</th><th class="n">승–패</th><th class="n">승률</th><th style="width:30%"></th></tr></thead><tbody>'
                    + list.slice(0, max || 99).map((g) => "<tr><td>" + g.lab + '</td><td class="n">' + g.n + '</td><td class="n">' + scrWL(g.w, g.n) + '</td><td class="n">' + scrPct(g.w, g.n) + "%</td><td>" + scrBar(g.w, g.n) + "</td></tr>").join("") + "</tbody></table>" : '<div class="mut">없음</div>') + "</div>";
                const byPatch = scrGroup(rows, (r) => r.patch).sort((a, b) => b.k.localeCompare(a.k, undefined, { numeric: true })).map((g) => Object.assign(g, { lab: esc(g.k) }));
                const byOpp = scrGroup(rows, (r) => r.opp).map((g) => Object.assign(g, { lab: esc(g.k) }));
                const posOf = {}; rows.forEach((r) => (r.our_picks || []).forEach((c, i) => { if (!c) return; (posOf[c] = posOf[c] || [0, 0, 0, 0, 0])[i]++; }));
                const champLab = (g) => '<span class="ch">' + scrImg(g.k) + esc(scrNm(g.k)) + (posOf[g.k] ? ' <span class="mut" style="font-size:11.5px">' + SCR_POS[posOf[g.k].indexOf(Math.max(...posOf[g.k]))] + "</span>" : "") + "</span>";
                const ours = scrGroup(rows, (r) => (r.our_picks || []).filter(Boolean)).map((g) => Object.assign(g, { lab: champLab(g) }));
                const vs = scrGroup(rows, (r) => (r.opp_picks || []).filter(Boolean)).map((g) => Object.assign(g, { lab: '<span class="ch">' + scrImg(g.k) + esc(scrNm(g.k)) + "</span>" }));
                const cnt = (key) => { const m = {}; rows.forEach((r) => (r[key] || []).forEach((c) => { if (c) m[c] = (m[c] || 0) + 1; })); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 12); };
                const banCard = (title, list) => '<div class="card"><h4>' + title + "</h4>" + (list.length ? '<div class="row">' + list.map(([c, k]) => '<span class="ch" style="min-width:120px">' + scrImg(c) + esc(scrNm(c)) + ' <span class="mut">' + k + "</span></span>").join("") + "</div>" : '<div class="mut">없음</div>') + "</div>";
                h += '<div class="grid">' + tbl("우리 챔피언", ours, "챔피언", 20) + tbl("상대별", byOpp, "상대") + tbl("패치별", byPatch, "패치") + tbl("상대가 고른 챔피언", vs, "챔피언", 15)
                    + banCard("상대가 우리에게 건 밴", cnt("opp_bans")) + banCard("우리가 건 밴", cnt("our_bans")) + "</div>";
                bd.innerHTML = h; scrSumBind(bd);
            }
            function scrSumBind(bd) {
                bd.querySelectorAll("select[data-f]").forEach((s) => s.addEventListener("change", () => { SCR.filt[s.dataset.f] = s.dataset.f === "days" ? +s.value : s.value; scrSummary(bd); scrFixImgs(bd); }));
                const b = bd.querySelector("[data-a=new]"); if (b) b.onclick = () => { SCR.form = null; scrTab("write"); };
            }

            /* 전체 기록 */
            function scrList(bd) {
                const q = SCR.filt.q.trim().toLowerCase();
                let rows = SCR.rows;
                // 12/18(Cowork): 전체 기록 찾기도 낱자 · 초성으로 — 글자가 완성되기 전(탐ㅋ)에도 찾고, 초성(ㅌㅋ)은 상대 · 태그 · 챔피언 이름에서만 찾는다(메모는 글자 · 낱자만)
                const qn = q.replace(/\s/g, ""), qj = qn ? scrJamo(qn) : "", qc = /^[ㄱ-ㅎ]+$/.test(qn) ? qn : "";
                const hitV = (v, cho) => { if (!v) return false; const s = String(v).toLowerCase(); if (s.includes(q)) return true; const n = s.replace(/\s/g, ""); return !!qn && (n.includes(qn) || scrJamo(n).includes(qj) || (!!cho && !!qc && scrCho(n).includes(qc))); };
                if (q) rows = rows.filter((r) => [r.patch, r.note].some((v) => hitV(v, false)) || [r.opp, ...(r.tags || []), ...[].concat(r.our_picks, r.opp_picks).filter(Boolean).flatMap((c) => [c, scrNm(c)])].some((v) => hitV(v, true)));
                let h = '<div class="row" style="margin-bottom:12px"><input type="search" data-a="q" placeholder="상대 · 챔피언 · 태그 · 메모로 찾기" value="' + esc(SCR.filt.q) + '" style="max-width:360px"><span class="mut">' + rows.length + "세트</span>"
                    + (scrCanWrite() ? '<button class="btn pri" data-a="new" style="margin-left:auto">＋ 기록하기</button>' : "") + "</div>";
                if (!SCR.rows.length) h += '<div class="empty"><b>아직 기록이 없습니다.</b></div>';
                else h += '<div class="card" style="padding:4px 6px;overflow-x:auto"><table><thead><tr><th>날짜</th><th>상대</th><th class="n">세트</th><th class="hide-s">패치</th><th>진영</th><th>결과</th><th class="n hide-s">시간</th><th>우리 픽</th><th class="hide-s">상대 픽</th><th class="hide-s">태그</th><th class="n hide-s">📷</th></tr></thead><tbody>'
                    + rows.map((r) => '<tr class="go" tabindex="0" data-id="' + r.id + '"><td style="white-space:nowrap">' + esc(r.played_on.slice(5).replace("-", "/")) + "</td><td>" + esc(r.opp) + '</td><td class="n">' + (r.set_no || "") + '</td><td class="hide-s">' + esc(r.patch || "") + "</td><td>" + (r.side ? '<span class="side ' + r.side + '">' + (r.side === "blue" ? "블루" : "레드") + "</span>" : "") + "</td>"
                        + '<td class="' + (r.result === "W" ? "w" : "l") + '">' + (r.result === "W" ? "승" : "패") + '</td><td class="n hide-s">' + (r.dur_min ? r.dur_min + "분" : "") + '</td><td><span class="ics">' + (r.our_picks || []).map((c) => scrImg(c)).join("") + '</span></td><td class="hide-s"><span class="ics">' + (r.opp_picks || []).map((c) => scrImg(c)).join("") + "</span></td>"
                        + '<td class="hide-s">' + (r.tags || []).map((t) => '<span class="tag">' + esc(t) + "</span>").join("") + '</td><td class="n hide-s mut">' + ((r.shots || []).length || "") + "</td></tr>").join("") + "</tbody></table></div>";
                bd.innerHTML = h;
                const qi = bd.querySelector("[data-a=q]");
                qi.addEventListener("input", () => { SCR.filt.q = qi.value; const pos = qi.selectionStart; scrList(bd); scrFixImgs(bd); const n = bd.querySelector("[data-a=q]"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
                const nb = bd.querySelector("[data-a=new]"); if (nb) nb.onclick = () => { SCR.form = null; scrTab("write"); };
                const go = (tr) => { SCR.view = +tr.dataset.id; scrDetail(bd, SCR.view); scrFixImgs(bd); bd.scrollTop = 0; };
                bd.querySelectorAll("tr.go").forEach((tr) => { tr.addEventListener("click", () => go(tr)); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") go(tr); }); });
            }
            async function scrShotUrl(path) {
                const r = await api("/storage/v1/object/authenticated/" + SCR_BUCKET + "/" + path.split("/").map(encodeURIComponent).join("/"));
                if (!r.ok) throw new Error("HTTP " + r.status);
                const u = URL.createObjectURL(await r.blob()); SCR.urls.push(u); return u;
            }
            function scrBig(src) { const ov = scrR(), b = document.createElement("div"); b.className = "big"; b.innerHTML = '<img alt="스크린샷 크게 보기">'; b.querySelector("img").src = src; b.addEventListener("click", () => b.remove()); ov.querySelector(".pn").appendChild(b); }
            function scrDetail(bd, id) {
                const r = SCR.rows.find((x) => x.id === id); if (!r) { SCR.view = null; scrList(bd); return; }
                const team = (title, picks, bans, side) => '<div class="card"><h4>' + title + (side ? ' <span class="side ' + side + '">' + (side === "blue" ? "블루" : "레드") + "</span>" : "") + "</h4>"
                    + '<div class="slots">' + SCR_POS.map((p, i) => '<div class="slot' + (picks[i] ? " on" : "") + '">' + (picks[i] ? scrImg(picks[i]) + esc(scrNm(picks[i])) : "") + '<span class="mut">' + p + "</span></div>").join("") + "</div>"
                    + '<div style="margin-top:10px" class="mut">밴 <span class="ics">' + (bans || []).map((c) => scrImg(c)).join("") + "</span>" + ((bans || []).length ? "" : " 없음") + "</div></div>";
                const other = r.side === "blue" ? "red" : r.side === "red" ? "blue" : "";
                let h = '<div class="row" style="margin-bottom:14px"><button class="btn" data-a="back">← 목록</button><b style="font-size:16px;color:#fff">' + esc(r.played_on) + " · " + esc(r.opp) + (r.set_no ? " " + r.set_no + "세트" : "") + "</b>"
                    + '<span class="' + (r.result === "W" ? "w" : "l") + '" style="font-size:16px">' + (r.result === "W" ? "승" : "패") + "</span>"
                    + '<span class="mut">' + [r.patch ? "패치 " + esc(r.patch) : "", r.dur_min ? r.dur_min + "분" : ""].filter(Boolean).join(" · ") + "</span>"
                    + (scrMine(r) ? '<span style="margin-left:auto" class="row"><button class="btn" data-a="edit">수정</button><button class="btn del" data-a="del">삭제</button></span>' : "") + "</div>"
                    + '<div class="teams">' + team("우리 (HLE)", r.our_picks || [], r.our_bans, r.side) + team(esc(r.opp), r.opp_picks || [], r.opp_bans, other) + "</div>";
                if ((r.tags || []).length || r.note) h += '<div class="card" style="margin-bottom:14px">' + ((r.tags || []).length ? '<div style="margin-bottom:8px">' + r.tags.map((t) => '<span class="tag">' + esc(t) + "</span>").join("") + "</div>" : "") + (r.note ? '<div style="white-space:pre-wrap">' + esc(r.note) + "</div>" : "") + "</div>";
                if ((r.shots || []).length) h += '<div class="card"><h4>스크린샷 ' + r.shots.length + '장</h4><div class="shots">' + r.shots.map((p, i) => '<div class="shot" data-i="' + i + '"><div class="mut" style="padding:40px 0;text-align:center">불러오는 중…</div></div>').join("") + "</div></div>";
                if (r.detail && (r.detail.teams || []).length) h += '<div class="card" style="margin-top:14px"><h4>점수판 기록' + (r.detail.duration ? ' <span class="mut">' + esc(r.detail.duration) + "</span>" : "") + "</h4>" + scrDetTable(r.detail, r.detail.our_team, r.opp) + "</div>";
                h += '<div class="mut" style="margin-top:12px;font-size:12px">기록 ' + esc(idOf(r.entered_by)) + " · " + esc(new Date(r.updated_at).toLocaleString("ko-KR")) + "</div>";
                bd.innerHTML = h;
                bd.querySelector("[data-a=back]").onclick = () => { SCR.view = null; scrList(bd); scrFixImgs(bd); };
                const eb = bd.querySelector("[data-a=edit]"); if (eb) eb.onclick = () => { SCR.form = scrFormFrom(r); scrTab("write"); };
                const db = bd.querySelector("[data-a=del]"); if (db) db.onclick = () => scrDelete(r);
                (r.shots || []).forEach((p, i) => scrShotUrl(p).then((u) => { const el = bd.querySelector('.shot[data-i="' + i + '"]'); if (!el) return; el.innerHTML = '<img alt="스크린샷 ' + (i + 1) + '">'; el.querySelector("img").src = u; el.querySelector("img").onclick = () => scrBig(u); },
                    () => { const el = bd.querySelector('.shot[data-i="' + i + '"]'); if (el) el.innerHTML = '<div class="err" style="padding:40px 8px;text-align:center">못 불러옴</div>'; }));
                try { bd.querySelector("[data-a=back]").focus({ preventScroll: true }); } catch (e) {}
            }
            async function scrDelete(r) {
                if (!confirm(r.played_on + " " + r.opp + (r.set_no ? " " + r.set_no + "세트" : "") + " 기록을 삭제할까요?\n스크린샷도 같이 지워지고 되돌릴 수 없습니다.")) return;
                try {
                    const del = await rest("scrim1_games?id=eq." + r.id, { method: "DELETE", headers: { Prefer: "return=representation" } });
                    if (!del || !del.length) throw new Error("삭제 권한이 없습니다");
                    if ((r.shots || []).length) await api("/storage/v1/object/" + SCR_BUCKET, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: r.shots }) }).catch(() => {});
                    logEvent("스크림 기록 삭제", r.played_on + " " + r.opp + (r.set_no ? " " + r.set_no : ""));
                    SCR.rows = SCR.rows.filter((x) => x.id !== r.id); SCR.view = null;
                    window.dispatchEvent(new CustomEvent("hle-scrim-change"));
                    await scrTab("list"); scrToast("삭제했습니다");
                } catch (e) { alert("삭제하지 못했습니다: " + (e.message || e)); }
            }

            /* 기록하기 */
            function scrFormFrom(r) {
                const five = (a) => Array.from({ length: 5 }, (_, i) => (a || [])[i] || "");
                return { id: r ? r.id : null, played_on: r ? r.played_on : scrToday(), opp: r ? r.opp : "", set_no: r ? r.set_no || "" : 1, patch: r ? r.patch || "" : scrPatchGuess(), side: r ? r.side || "" : "", result: r ? r.result : "", dur_min: r ? r.dur_min || "" : "",
                    our_picks: five(r && r.our_picks), opp_picks: five(r && r.opp_picks), our_bans: five(r && r.our_bans), opp_bans: five(r && r.opp_bans),
                    tags: r ? (r.tags || []).join(", ") : "", note: r ? r.note || "" : "", shots: r ? (r.shots || []).slice() : [], drop: [], add: [], detail: r && r.detail ? JSON.parse(JSON.stringify(r.detail)) : null };
            }
            function scrPatchGuess() {
                const last = (SCR.rows || []).find((r) => r.patch); if (last) return last.patch;
                const m = /^(\d+)\.(\d+)/.exec(SCR.ddv || ""); return m ? (+m[1] + 10) + "." + m[2] : "";
            }
            function scrWrite(bd) {
                if (!scrCanWrite()) { bd.innerHTML = '<div class="empty">이 계정은 스크림 기록 권한이 없습니다. 관리자에게 「스크림 기록 켜기」를 부탁하세요.</div>'; return; }
                const F = SCR.form || (SCR.form = scrFormFrom(null));
                const opps = [...new Set((SCR.rows || []).map((r) => r.opp))];
                const tagsAll = [...new Set((SCR.rows || []).flatMap((r) => r.tags || []))].slice(0, 30);
                const seg = (k, opts) => '<div class="seg" role="group">' + opts.map(([v, t]) => '<button type="button" class="' + v + '" data-seg="' + k + '" data-v="' + v + '" aria-pressed="' + (F[k] === v) + '">' + t + "</button>").join("") + "</div>";
                const slots = (k, ban) => '<div class="slots' + (ban ? " ban" : "") + '">' + F[k].map((c, i) => '<button type="button" class="slot' + (c ? " on" : "") + '" data-k="' + k + '" data-i="' + i + '" aria-label="' + (ban ? "밴 " + (i + 1) : SCR_POS[i]) + (c ? " — " + esc(scrNm(c)) : " — 비어 있음") + '">' + (c ? scrImg(c) + esc(scrNm(c)) : "") + '<span class="mut">' + (ban ? "밴 " + (i + 1) : SCR_POS[i]) + "</span></button>").join("") + "</div>";
                let h = (F.id ? '<div class="row" style="margin-bottom:12px"><b style="color:#f5c7a6">기록 수정 중</b><span class="mut">' + esc(F.played_on) + " · " + esc(F.opp) + "</span></div>" : "")
                    + '<div class="fg"><label class="f">날짜<input type="date" data-k="played_on" value="' + esc(F.played_on) + '" required></label>'
                    + '<label class="f">상대<input data-k="opp" list="hle-scrim-opps" value="' + esc(F.opp) + '" maxlength="40" placeholder="팀 이름" required></label>'
                    + '<label class="f">세트<input type="number" data-k="set_no" min="1" max="9" value="' + esc(F.set_no) + '"></label>'
                    + '<label class="f">패치<input data-k="patch" value="' + esc(F.patch) + '" placeholder="26.24" maxlength="5"></label>'
                    + '<label class="f">시간(분)<input type="number" data-k="dur_min" min="5" max="90" value="' + esc(F.dur_min) + '"></label></div>'
                    + '<datalist id="hle-scrim-opps">' + opps.map((o) => '<option value="' + esc(o) + '">').join("") + "</datalist>"
                    + '<div class="fg"><div class="f" style="display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#9a968c">우리 진영' + seg("side", [["blue", "블루"], ["red", "레드"]]) + "</div>"
                    + '<div style="display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#9a968c">결과' + seg("result", [["W", "승"], ["L", "패"]]) + "</div></div>"
                    + '<div class="teams"><div class="card"><h4>우리 픽</h4>' + slots("our_picks") + '<h4 style="margin-top:12px">우리 밴</h4>' + slots("our_bans", 1) + "</div>"
                    + '<div class="card"><h4>상대 픽</h4>' + slots("opp_picks") + '<h4 style="margin-top:12px">상대 밴</h4>' + slots("opp_bans", 1) + "</div></div>"
                    + '<div class="card" style="margin-bottom:14px"><h4>스크린샷 (경기 결과 화면)</h4><div class="drop" tabindex="0" data-a="drop">여기에 끌어 놓거나 <b>Ctrl+V</b> 로 붙여 넣기 · <button type="button" class="btn" data-a="file" style="padding:4px 10px">파일 고르기</button><input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-a="fi"></div><div class="shots" data-a="shots"></div><div class="row" style="margin-top:10px"><button type="button" class="btn" data-a="read">점수판 읽기</button><span class="mut" data-a="readmsg" role="status">경기 결과 「점수판」 화면을 넣으면 승패 · 시간 · 픽 · 밴 · KDA 를 읽어 칸을 채웁니다. 저장 전에 꼭 확인하세요.</span></div><div data-a="readbox"></div></div>'
                    + '<div class="fg" style="grid-template-columns:1fr"><label class="f">태그 (쉼표로 나눔)<input data-k="tags" value="' + esc(F.tags) + '" placeholder="예: 초반 교전, 바텀 다이브, 시험 조합"></label>'
                    + (tagsAll.length ? '<div class="row" style="gap:4px">' + tagsAll.map((t) => '<button type="button" class="tag" data-tag="' + esc(t) + '">+ ' + esc(t) + "</button>").join("") + "</div>" : "")
                    + '<label class="f">메모<textarea data-k="note" maxlength="4000" placeholder="잘된 점 · 고칠 점 · 상대 특징">' + esc(F.note) + "</textarea></label></div>"
                    + '<div class="row" style="margin-top:6px"><button type="button" class="btn pri" data-a="save">' + (F.id ? "수정 저장" : "저장") + '</button>' + (F.id ? '<button type="button" class="btn" data-a="cancel">수정 그만두기</button>' : '<button type="button" class="btn" data-a="reset">비우기</button>') + '<span class="mut" data-a="msg"></span></div>';
                bd.innerHTML = h;
                bd.querySelectorAll("[data-k]").forEach((el) => { if (el.tagName === "BUTTON") return; el.addEventListener("input", () => { F[el.dataset.k] = el.value; }); });
                bd.querySelectorAll("[data-seg]").forEach((b) => b.addEventListener("click", () => { F[b.dataset.seg] = F[b.dataset.seg] === b.dataset.v ? "" : b.dataset.v; bd.querySelectorAll('[data-seg="' + b.dataset.seg + '"]').forEach((x) => x.setAttribute("aria-pressed", String(F[x.dataset.seg] === x.dataset.v))); }));
                bd.querySelectorAll("button.slot").forEach((b) => b.addEventListener("click", () => scrPickOpen(b)));
                bd.querySelectorAll("[data-tag]").forEach((b) => b.addEventListener("click", () => { const cur = F.tags.split(",").map((s) => s.trim()).filter(Boolean); if (!cur.includes(b.dataset.tag)) cur.push(b.dataset.tag); F.tags = cur.join(", "); bd.querySelector('[data-k="tags"]').value = F.tags; }));
                const fi = bd.querySelector("[data-a=fi]");
                bd.querySelector("[data-a=file]").addEventListener("click", (e) => { e.stopPropagation(); fi.click(); });
                fi.addEventListener("change", () => { scrAddFiles([...fi.files]); fi.value = ""; });
                const dz = bd.querySelector("[data-a=drop]");
                dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("on"); });
                dz.addEventListener("dragleave", () => dz.classList.remove("on"));
                dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("on"); scrAddFiles([...(e.dataTransfer.files || [])]); });
                bd.querySelector("[data-a=save]").addEventListener("click", () => scrSave(bd));
                const rs = bd.querySelector("[data-a=reset]"); if (rs) rs.addEventListener("click", () => { if (confirm("입력한 내용을 비울까요?")) { SCR.form = null; scrWrite(bd); scrFixImgs(bd); } });
                const cc = bd.querySelector("[data-a=cancel]"); if (cc) cc.addEventListener("click", () => { const id = F.id; SCR.form = null; SCR.view = id; scrTab("list", true); });
                scrShots(bd);
                bd.querySelector("[data-a=read]").addEventListener("click", () => scrRead(bd));
                scrReadBox(bd);
            }
            function scrShots(bd) {
                const F = SCR.form, box = bd.querySelector("[data-a=shots]"); if (!box) return;
                box.innerHTML = "";
                F.shots.forEach((p) => { const d = document.createElement("div"); d.className = "shot"; d.innerHTML = '<div class="mut" style="padding:40px 0;text-align:center">…</div><button type="button" class="rm" aria-label="이 스크린샷 빼기">×</button>'; box.appendChild(d);
                    d.querySelector(".rm").onclick = () => { F.shots = F.shots.filter((x) => x !== p); F.drop.push(p); scrShots(bd); };
                    scrShotUrl(p).then((u) => { const im = document.createElement("img"); im.src = u; im.alt = "스크린샷"; im.onclick = () => scrBig(u); d.firstChild.replaceWith(im); }, () => {}); });
                F.add.forEach((a) => { const d = document.createElement("div"); d.className = "shot"; d.innerHTML = '<img alt="새 스크린샷"><button type="button" class="rm" aria-label="이 스크린샷 빼기">×</button>'; d.querySelector("img").src = a.url; d.querySelector("img").onclick = () => scrBig(a.url); box.appendChild(d);
                    d.querySelector(".rm").onclick = () => { F.add = F.add.filter((x) => x !== a); URL.revokeObjectURL(a.url); scrShots(bd); }; });
            }
            async function scrShrink(file) {
                // 8MB 넘거나 2.5MB 넘는 큰 그림은 가로 2560px 안 webp 로 줄인다(경기 결과 화면 글씨는 그대로 읽힘)
                if (file.size <= 2.5e6 && /^image\/(png|jpeg|webp)$/.test(file.type)) return file;
                try {
                    const bm = await createImageBitmap(file), k = Math.min(1, 2560 / bm.width), c = document.createElement("canvas");
                    c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
                    const b = await new Promise((res) => c.toBlob(res, "image/webp", 0.88));
                    return b ? new File([b], "shot.webp", { type: "image/webp" }) : file;
                } catch (e) { return file; }
            }
            async function scrAddFiles(files) {
                const F = SCR.form; if (!F) return;
                const imgs = files.filter((f) => /^image\//.test(f.type));
                for (const f0 of imgs) {
                    if (F.shots.length + F.add.length >= 8) { scrToast("스크린샷은 한 세트에 8장까지"); break; }
                    const f = await scrShrink(f0);
                    if (f.size > 8 * 1048576) { scrToast("그림이 너무 큽니다(8MB)"); continue; }
                    const url = URL.createObjectURL(f); SCR.urls.push(url); F.add.push({ file: f, url });
                }
                const bd = scrR().querySelector(".bd"); scrShots(bd);
                if (imgs.length && !F.detail && !F.our_picks.some(Boolean) && !F.opp_picks.some(Boolean)) scrRead(bd);
            }
            function scrPaste(e) {
                if (SCR.tab !== "write" || !SCR.form) return;
                const items = [...((e.clipboardData && e.clipboardData.items) || [])].filter((i) => i.kind === "file" && /^image\//.test(i.type));
                if (!items.length) return;
                e.preventDefault(); e.stopPropagation();
                scrAddFiles(items.map((i) => i.getAsFile()).filter(Boolean));
            }
            // ── 점수판 스크린샷 읽기(12/18) — 서버 함수 scrim-read 가 읽고, 여기서는 칸만 채운다(저장은 사람이 확인한 뒤)
            const SCR_OBJ = { tower: "포탑", inhibitor: "억제기", baron: "바론", dragon: "드래곤", herald: "전령", grub: "유충", atakhan: "아타칸", other: "기타" };
            const scrB64 = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).replace(/^data:[^,]*,/, "")); fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); });
            function scrOurGuess(d) {
                // 지난 기록에서 우리 팀이던 선수 이름과 많이 겹치는 쪽 = 우리 · 없으면 스크린샷 찍은 사람(금색 이름) 팀 · 그것도 없으면 1번
                const ours = new Set((SCR.rows || []).flatMap((r) => { const x = r.detail; const t = x && (x.teams || []).find((t) => t.no === x.our_team); return t ? t.players.map((p) => String(p.name || "").toLowerCase()) : []; }).filter(Boolean));
                const hit = (no) => { const t = (d.teams || []).find((t) => t.no === no); return t ? t.players.filter((p) => ours.has(String(p.name || "").toLowerCase())).length : 0; };
                const a = hit(1), b = hit(2);
                return a > b ? 1 : b > a ? 2 : (d.owner_team === 1 || d.owner_team === 2) ? d.owner_team : 1;
            }
            function scrApplyDet(F) {
                const d = F.detail; if (!d) return;
                const ourNo = d.our_team, ours = (d.teams || []).find((t) => t.no === ourNo) || { players: [], bans: [] }, opp = (d.teams || []).find((t) => t.no !== ourNo) || { players: [], bans: [] };
                const five = (a) => Array.from({ length: 5 }, (_, i) => (a || [])[i] || "");
                F.side = ourNo === 1 ? "blue" : "red";
                if (d.header === "win" || d.header === "loss") { const owner = d.owner_team === 1 || d.owner_team === 2 ? d.owner_team : ourNo; const ownerWin = d.header === "win"; F.result = (owner === ourNo) === ownerWin ? "W" : "L"; }
                const m = /^(\d{1,2}):(\d\d)$/.exec(d.duration || ""); if (m) { const v = Math.round(+m[1] + +m[2] / 60); if (v >= 5 && v <= 90) F.dur_min = v; }
                if (/^\d{4}-\d\d-\d\d$/.test(d.date || "")) F.played_on = d.date;
                F.our_picks = five(ours.players.map((p) => p.champion)); F.opp_picks = five(opp.players.map((p) => p.champion));
                F.our_bans = five(ours.bans); F.opp_bans = five(opp.bans);
            }
            async function scrRead(bd) {
                const F = SCR.form; if (!F) return;
                const msg = bd.querySelector("[data-a=readmsg]"), btn = bd.querySelector("[data-a=read]");
                const a = F.add[F.add.length - 1];
                if (!a) { msg.className = "err"; msg.textContent = "먼저 점수판 스크린샷을 넣어 주세요(새로 넣은 그림만 읽습니다)."; return; }
                if (SCR.reading) return; SCR.reading = true;
                btn.disabled = true; msg.className = "mut"; msg.textContent = "점수판 읽는 중… (10~30초)";
                try {
                    const r = await api("/functions/v1/scrim-read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: await scrB64(a.file), media_type: a.file.type }) });
                    let j = null; try { j = await r.json(); } catch (e) {}
                    if (!r.ok || !j || !j.ok) throw new Error((j && j.error) || "읽기 실패(" + r.status + ")");
                    const d = j.data;
                    if (!d.is_scoreboard || !(d.teams || []).length) throw new Error("경기 결과 「점수판」 화면이 아닌 것 같습니다");
                    if (SCR.form !== F) return;   // 읽는 사이 다른 기록으로 바뀜
                    F.detail = { v: 1, src: "shot", our_team: 1, owner_team: d.owner_team, header: d.header, duration: d.duration, date: d.date, mode: d.mode, teams: d.teams };
                    F.detail.our_team = scrOurGuess(F.detail);
                    scrApplyDet(F);
                    logEvent("스크림 점수판 읽기", (d.date || "") + " " + (d.duration || ""));
                    const cur = scrR().querySelector(".bd"); scrWrite(cur); scrFixImgs(cur);
                    const m2 = cur.querySelector("[data-a=readmsg]"); if (m2) { m2.className = "ok"; m2.textContent = "읽은 값으로 채웠습니다 — 우리 팀 · 픽 · 밴 · 결과를 확인하고 상대 이름을 넣은 뒤 저장하세요. (오늘 " + j.used + "/" + j.daily + "장)"; }
                } catch (e) {
                    const cur = scrR().querySelector(".bd"), m2 = cur && cur.querySelector("[data-a=readmsg]");
                    if (m2) { m2.className = "err"; m2.textContent = "읽지 못했습니다: " + (e.message || e) + " — 칸은 직접 채울 수 있습니다."; }
                } finally {
                    SCR.reading = false; const b2 = scrR().querySelector("[data-a=read]"); if (b2) b2.disabled = false;
                }
            }
            function scrDetTable(d, ourNo, oppName) {
                const row = (p) => '<tr><td><span class="ics" style="vertical-align:middle;margin-right:6px">' + (p.champion ? scrImg(p.champion) : "") + "</span>" + esc(p.champion ? scrNm(p.champion) : "?") + "</td><td>" + esc(p.name || "") + '</td><td class="n">' + [p.kills, p.deaths, p.assists].map((x) => (x >= 0 ? x : "?")).join(" / ") + '</td><td class="n">' + (p.cs >= 0 ? p.cs : "?") + '</td><td class="n">' + (p.gold >= 0 ? p.gold.toLocaleString("ko-KR") : "?") + "</td></tr>";
                return (d.teams || []).slice().sort((a, b) => (a.no === ourNo ? -1 : b.no === ourNo ? 1 : 0)).map((t) => {
                    const ob = (t.objectives || []).filter((o) => o.count >= 0).map((o) => esc(SCR_OBJ[o.kind] || o.kind) + " " + o.count).join(" · ");
                    return '<div style="margin-top:10px"><div class="row" style="gap:8px;margin-bottom:4px"><b>' + (t.no === ourNo ? "우리" : esc(oppName || "상대")) + '</b><span class="side ' + (t.no === 1 ? "blue" : "red") + '">' + t.no + "번 팀 · " + (t.no === 1 ? "블루" : "레드") + "</span>"
                        + '<span class="mut">' + [t.kills, t.deaths, t.assists].map((x) => (x >= 0 ? x : "?")).join(" / ") + (t.gold >= 0 ? " · 골드 " + t.gold.toLocaleString("ko-KR") : "") + (ob ? " · " + ob : "") + "</span></div>"
                        + '<div style="overflow-x:auto"><table><thead><tr><th>챔피언</th><th>선수</th><th class="n">K / D / A</th><th class="n">CS</th><th class="n">골드</th></tr></thead><tbody>' + (t.players || []).map(row).join("") + "</tbody></table></div></div>";
                }).join("");
            }
            function scrReadBox(bd) {
                const F = SCR.form, box = bd.querySelector("[data-a=readbox]"); if (!box) return;
                const d = F.detail; if (!d) { box.innerHTML = ""; return; }
                box.innerHTML = '<div class="row" style="margin-top:12px;gap:10px"><span class="mut" style="font-weight:700">읽은 점수판 · 우리 팀</span><div class="seg" role="group" style="min-width:260px">'
                    + [1, 2].map((no) => '<button type="button" class="' + (no === 1 ? "blue" : "red") + '" data-our="' + no + '" aria-pressed="' + (d.our_team === no) + '">' + no + "번 팀 (" + (no === 1 ? "블루" : "레드") + ")</button>").join("")
                    + '</div><button type="button" class="btn" data-a="det-off" title="읽은 선수 기록을 저장하지 않음 (칸은 그대로)">읽은 기록 빼기</button></div>' + scrDetTable(d, d.our_team, F.opp);
                box.querySelectorAll("[data-our]").forEach((b) => b.addEventListener("click", () => { const no = +b.dataset.our; if (d.our_team === no) return; d.our_team = no; scrApplyDet(F); scrWrite(bd); scrFixImgs(bd); }));
                box.querySelector("[data-a=det-off]").addEventListener("click", () => { F.detail = null; scrReadBox(bd); });
                scrFixImgs(box);
            }
            // 한글을 낱자로 풀기(겹모음 · 겹받침도 풀어서 「고」→「과」, 「탈」→「타리」처럼 치는 도중에도 맞게)
            const SCR_CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", SCR_JUNG = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅗㅏ", "ㅗㅐ", "ㅗㅣ", "ㅛ", "ㅜ", "ㅜㅓ", "ㅜㅔ", "ㅜㅣ", "ㅠ", "ㅡ", "ㅡㅣ", "ㅣ"];
            const SCR_JONG = ["", "ㄱ", "ㄲ", "ㄱㅅ", "ㄴ", "ㄴㅈ", "ㄴㅎ", "ㄷ", "ㄹ", "ㄹㄱ", "ㄹㅁ", "ㄹㅂ", "ㄹㅅ", "ㄹㅌ", "ㄹㅍ", "ㄹㅎ", "ㅁ", "ㅂ", "ㅂㅅ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
            const SCR_LONE = { "ㄳ": "ㄱㅅ", "ㄵ": "ㄴㅈ", "ㄶ": "ㄴㅎ", "ㄺ": "ㄹㄱ", "ㄻ": "ㄹㅁ", "ㄼ": "ㄹㅂ", "ㄽ": "ㄹㅅ", "ㄾ": "ㄹㅌ", "ㄿ": "ㄹㅍ", "ㅀ": "ㄹㅎ", "ㅄ": "ㅂㅅ", "ㅘ": "ㅗㅏ", "ㅙ": "ㅗㅐ", "ㅚ": "ㅗㅣ", "ㅝ": "ㅜㅓ", "ㅞ": "ㅜㅔ", "ㅟ": "ㅜㅣ", "ㅢ": "ㅡㅣ" };
            const scrJamo = (s) => { let o = ""; for (const ch of s) { const c = ch.charCodeAt(0) - 0xac00; if (c >= 0 && c < 11172) o += SCR_CHO[Math.floor(c / 588)] + SCR_JUNG[Math.floor((c % 588) / 28)] + SCR_JONG[c % 28]; else o += SCR_LONE[ch] || ch; } return o; };
            const scrCho = (s) => { let o = ""; for (const ch of s) { const c = ch.charCodeAt(0) - 0xac00; o += (c >= 0 && c < 11172) ? SCR_CHO[Math.floor(c / 588)] : ch; } return o; };
            function scrPickOpen(btn) {
                scrPickClose();
                const ov = scrR(), pn = ov.querySelector(".pn"), F = SCR.form, k = btn.dataset.k, i = +btn.dataset.i;
                const used = new Set(["our_picks", "opp_picks", "our_bans", "opp_bans"].flatMap((x) => F[x].filter((c, j) => c && !(x === k && j === i))));
                const pk = document.createElement("div"); pk.className = "pk"; pk.setAttribute("role", "dialog"); pk.setAttribute("aria-label", "챔피언 고르기");
                pk.innerHTML = '<div class="row" style="flex-wrap:nowrap"><input type="search" placeholder="챔피언 이름 (한글 · 영어)" aria-label="챔피언 찾기"><button type="button" class="btn" data-a="clr">비우기</button></div><div class="gr" role="listbox"></div>';
                pn.appendChild(pk);
                const r = btn.getBoundingClientRect(), pr = pn.getBoundingClientRect();
                const w = pk.offsetWidth, hgt = pk.offsetHeight;
                let left = Math.min(Math.max(8, r.left - pr.left), pr.width - w - 8), top = r.bottom - pr.top + 6;
                if (top + hgt > pr.height - 8) top = Math.max(8, r.top - pr.top - hgt - 6);
                pk.style.left = left + "px"; pk.style.top = top + "px";
                const inp = pk.querySelector("input"), gr = pk.querySelector(".gr");
                const draw = () => {
                    const q = inp.value.trim().toLowerCase().replace(/\s/g, "");
                    // 12/18: 한글 자판에서 x 를 누르면 「ㅌ」 — 글자가 완성되기 전(ㅌ · 탐ㅋ)과 초성(ㅌㅋ)으로도 찾는다
                    const qj = scrJamo(q), qc = /^[ㄱ-ㅎ]+$/.test(q) ? q : "";
                    const nmOf = (c) => c.nm.replace(/\s/g, "").toLowerCase();
                    const hit = (c, how) => { const n = nmOf(c), id = c.id.toLowerCase(), j = scrJamo(n), ch = scrCho(n); return how === "eq" ? (n === q || id === q) : how === "sw" ? (n.startsWith(q) || id.startsWith(q) || (qj && j.startsWith(qj)) || (qc && ch.startsWith(qc))) : (n.includes(q) || id.includes(q) || (qj && j.includes(qj)) || (qc && ch.includes(qc))); };
                    const rank = (c) => hit(c, "eq") ? 0 : hit(c, "sw") ? 1 : 2;
                    const list = SCR.champs.filter((c) => !q || hit(c, "in")).sort((a, b) => q ? rank(a) - rank(b) : 0);
                    gr.innerHTML = list.map((c, j) => '<button type="button" role="option" data-c="' + esc(c.id) + '"' + (used.has(c.id) ? " disabled" : "") + (j === 0 ? ' class="hi"' : "") + ">" + scrImg(c.id) + esc(c.nm) + "</button>").join("") || '<div class="mut" style="grid-column:1/-1;padding:20px;text-align:center">없음</div>';
                    scrFixImgs(gr);
                };
                const set = (c) => { F[k][i] = c; scrPickClose(); const bd = ov.querySelector(".bd"); scrWrite(bd); scrFixImgs(bd); const nb = bd.querySelector('button.slot[data-k="' + k + '"][data-i="' + (c && i < 4 ? i + 1 : i) + '"]'); if (nb) { nb.focus(); if (c && i < 4 && !F[k][i + 1]) scrPickOpen(nb); } };
                inp.addEventListener("input", draw);
                inp.addEventListener("keydown", (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); const b = gr.querySelector("button:not([disabled])"); if (b) set(b.dataset.c); } });
                gr.addEventListener("click", (e) => { const b = e.target.closest("button[data-c]"); if (b && !b.disabled) set(b.dataset.c); });
                pk.querySelector("[data-a=clr]").addEventListener("click", () => set(""));
                SCR.pick = { el: pk, btn };
                setTimeout(() => document.addEventListener("pointerdown", SCR.pickOut = (e) => { const p = e.composedPath(); if (!p.includes(pk) && !p.includes(btn)) scrPickClose(); }, true), 0);
                draw(); inp.focus();
            }
            function scrPickClose(refocus) {
                if (!SCR.pick) return;
                const { el, btn } = SCR.pick; SCR.pick = null; el.remove();
                if (SCR.pickOut) { document.removeEventListener("pointerdown", SCR.pickOut, true); SCR.pickOut = null; }
                if (refocus && btn && btn.isConnected) btn.focus();
            }
            async function scrSave(bd) {
                const F = SCR.form, msg = bd.querySelector("[data-a=msg]"), btn = bd.querySelector("[data-a=save]");
                const need = [];
                if (!/^\d{4}-\d\d-\d\d$/.test(F.played_on)) need.push("날짜");
                if (!F.opp.trim()) need.push("상대");
                if (!F.result) need.push("결과(승 · 패)");
                if (F.patch && !/^\d{1,2}\.\d{1,2}$/.test(F.patch.trim())) need.push("패치 형식(예: 26.24)");
                if (need.length) { msg.className = "err"; msg.textContent = need.join(" · ") + "을(를) 확인하세요"; return; }
                btn.disabled = true; msg.className = "mut"; msg.textContent = "저장하는 중…";
                const up = [];
                try {
                    for (const a of F.add) {
                        const ext = a.file.type === "image/png" ? "png" : a.file.type === "image/jpeg" ? "jpg" : "webp";
                        const p = F.played_on + "/" + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)) + "." + ext;
                        msg.textContent = "스크린샷 올리는 중… " + (up.length + 1) + "/" + F.add.length;
                        const r = await api("/storage/v1/object/" + SCR_BUCKET + "/" + p, { method: "POST", headers: { "Content-Type": a.file.type, "cache-control": "max-age=3600" }, body: a.file });
                        if (!r.ok) throw new Error("스크린샷 올리기 실패(" + r.status + ")");
                        up.push(p);
                    }
                    const tidy = (a) => a.map((c) => c || null).reduceRight((acc, c) => (acc.length || c ? [c || "", ...acc] : acc), []);
                    const body = { played_on: F.played_on, opp: F.opp.trim(), set_no: F.set_no ? +F.set_no : null, patch: F.patch.trim() || null, side: F.side || null, result: F.result, dur_min: F.dur_min ? +F.dur_min : null,
                        our_picks: tidy(F.our_picks), opp_picks: tidy(F.opp_picks), our_bans: tidy(F.our_bans), opp_bans: tidy(F.opp_bans),
                        tags: F.tags.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12), note: F.note.trim() || null, shots: F.shots.concat(up), detail: F.detail || null };
                    msg.textContent = "저장하는 중…";
                    const res = F.id
                        ? await rest("scrim1_games?id=eq." + F.id, { method: "PATCH", headers: { "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify(body) })
                        : await rest("scrim1_games", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify(body) });
                    const row = res && res[0]; if (!row) throw new Error("저장 권한이 없습니다");
                    if (F.drop.length) api("/storage/v1/object/" + SCR_BUCKET, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: F.drop }) }).catch(() => {});
                    logEvent(F.id ? "스크림 기록 수정" : "스크림 기록", row.played_on + " " + row.opp + (row.set_no ? " " + row.set_no : "") + " " + row.result);
                    F.add.forEach((a) => URL.revokeObjectURL(a.url));
                    SCR.rows = null; await scrLoad(true);
                    window.dispatchEvent(new CustomEvent("hle-scrim-change"));
                    const wasEdit = !!F.id;
                    // 새 기록이면 같은 날 · 같은 상대 다음 세트를 바로 적을 수 있게 남긴다
                    SCR.form = wasEdit ? null : Object.assign(scrFormFrom(null), { played_on: row.played_on, opp: row.opp, patch: row.patch || "", set_no: row.set_no ? row.set_no + 1 : "", side: "" });
                    if (wasEdit) { SCR.view = row.id; await scrTab("list", true); }
                    else { scrWrite(bd); scrFixImgs(bd); const m2 = bd.querySelector("[data-a=msg]"); m2.className = "mut"; m2.innerHTML = '저장했습니다 — 같은 상대 다음 세트를 이어서 적을 수 있습니다. <button type="button" class="btn" data-a="see" style="padding:4px 10px">방금 기록 보기</button>'; m2.querySelector("[data-a=see]").onclick = () => { SCR.form = null; SCR.view = row.id; scrTab("list", true); }; }
                    scrToast("저장했습니다");
                } catch (e) {
                    if (up.length) api("/storage/v1/object/" + SCR_BUCKET, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: up }) }).catch(() => {});
                    btn.disabled = false; msg.className = "err"; msg.textContent = "저장하지 못했습니다: " + (e.message || e);
                }
            }
