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
                    + '<div class="card" style="margin-bottom:14px"><h4>스크린샷 (경기 결과 화면)</h4><div class="drop" tabindex="0" data-a="drop">여기에 끌어 놓거나 <b>Ctrl+V</b> 로 붙여 넣기 · <button type="button" class="btn" data-a="file" style="padding:4px 10px">파일 고르기</button><input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-a="fi"></div><div class="shots" data-a="shots"></div><div class="row" style="margin-top:10px"><button type="button" class="btn" data-a="read">스크린샷 읽기</button><span class="mut" data-a="readmsg" role="status">경기 결과 「점수판」 · 「통계」 화면을 넣으면 시간 · 픽 · 밴 · KDA · 피해량을 이 화면에서 바로 읽어 칸을 채웁니다. 저장 전에 꼭 확인하세요.</span></div><div data-a="readbox"></div></div>'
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
                if (imgs.length && (F.detail || F.statsHold || (!F.our_picks.some(Boolean) && !F.opp_picks.some(Boolean)))) scrRead(bd);   // 12/20: 읽은 기록이 이미 있으면(점수판 → 통계 차례로 넣는 중) 이어서 읽음 · 손으로 픽을 채워 둔 기록은 단추를 눌러야 읽음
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
            // ── 12/20(Cowork): 점수판 · 통계 스크린샷을 화면에서 바로 읽기 — 서버(scrim-read) · 바깥 요청 없이, 사이트의 챔피언 아이콘(/img/cs)과 숫자 글꼴 틀로 읽는다 ──
            //   SCRL.SR.read(그림, 숫자 틀) → {type:'score'|'stat'|null, …} · SCRL.SR.toDetail(r) → 기록하기가 쓰는 모양(선수 이름은 읽지 않음 · 빈칸)
            //   읽은 값은 칸에만 채운다 — 저장은 사람이 확인하고 누른다. 그림은 이 화면 밖으로 나가지 않는다.
            const SCRL = {};
            (function (root) {
              'use strict';
              const PS = 20, GW = 10, GH = 12;
              function mxArr(img) { const n = img.w * img.h, o = new Uint8Array(n), d = img.d; for (let i = 0, j = 0; i < n; i++, j += 4) { const r = d[j], g = d[j + 1], b = d[j + 2]; o[i] = r > g ? (r > b ? r : b) : (g > b ? g : b); } return o; }
              // 그림의 네모(x0,y0,size)를 PS×PS 로 줄여 벡터로(상자 평균) — kind 'c' = 원 안쪽 RGB · 's' = 네모 회색(빗금 둘레 뺌)
              const MASK = { c: [], s: [] };
              for (let y = 0; y < PS; y++) for (let x = 0; x < PS; x++) { if ((y - PS / 2 + .5) ** 2 + (x - PS / 2 + .5) ** 2 < (PS * 0.40) ** 2) MASK.c.push(y * PS + x); if (Math.abs(y - (PS - 1 - x)) > 3 && x > 0 && y > 0 && x < PS - 1 && y < PS - 1) MASK.s.push(y * PS + x); }
              function patch(img, x0, y0, size, kind) {
                const w = img.w, h = img.h, d = img.d, st = size / PS, acc = new Float32Array(PS * PS * 3);
                for (let j = 0; j < PS; j++) { const ya = Math.max(0, Math.floor(y0 + j * st)), yb = Math.min(h, Math.max(ya + 1, Math.ceil(y0 + (j + 1) * st)));
                  for (let i = 0; i < PS; i++) { const xa = Math.max(0, Math.floor(x0 + i * st)), xb = Math.min(w, Math.max(xa + 1, Math.ceil(x0 + (i + 1) * st))); let r = 0, g = 0, b = 0, n = 0;
                    for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const k = (y * w + x) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; }
                    const o = (j * PS + i) * 3; if (n) { acc[o] = r / n; acc[o + 1] = g / n; acc[o + 2] = b / n; } } }
                const m = MASK[kind]; let v;
                if (kind === 'c') { v = new Float32Array(m.length * 3); for (let k = 0; k < m.length; k++) { v[k * 3] = acc[m[k] * 3]; v[k * 3 + 1] = acc[m[k] * 3 + 1]; v[k * 3 + 2] = acc[m[k] * 3 + 2]; } }
                else { v = new Float32Array(m.length); for (let k = 0; k < m.length; k++) v[k] = 0.299 * acc[m[k] * 3] + 0.587 * acc[m[k] * 3 + 1] + 0.114 * acc[m[k] * 3 + 2]; }
                let s = 0; for (let k = 0; k < v.length; k++) s += v[k]; s /= v.length; let q = 0; for (let k = 0; k < v.length; k++) { v[k] -= s; q += v[k] * v[k]; } q = Math.sqrt(q) + 1e-6; for (let k = 0; k < v.length; k++) v[k] /= q; return v;
              }
              let T = null;   // {ids, c:[[v×3 확대]], s:[[v×3]]}
              function icons(list) { T = { ids: [], c: [], s: [] }; for (const it of list) { T.ids.push(it.id); const W = it.img.w, zc = [], zs = []; for (const z of [0, 0.06, 0.10]) { const c = W * z; zc.push(patch(it.img, c, c, W - 2 * c, 'c')); zs.push(patch(it.img, c, c, W - 2 * c, 's')); } T.c.push(zc); T.s.push(zs); } }
              function dot(a, b) { let s = 0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; return s; }
              function best(v, kind, zooms) { let bi = -1, bs = -2, s2 = -2; const TT = T[kind]; for (let i = 0; i < TT.length; i++) { let m = -2; for (const z of zooms) { const s = dot(v, TT[i][z]); if (s > m) m = s; } if (m > bs) { s2 = bs; bs = m; bi = i; } else if (m > s2) s2 = m; } return { id: T.ids[bi], sc: bs, second: s2 }; }
              // (cx,cy) 둘레에서 가장 잘 맞는 챔피언 — R = 네모 반쪽 크기 후보들
              function matchNear(img, cx, cy, Rs, kind, rad, step, zooms) { let B = null; for (const R of Rs) for (let dy = -rad; dy <= rad; dy += step) for (let dx = -rad; dx <= rad; dx += step) { const r = best(patch(img, cx + dx - R, cy + dy - R, 2 * R, kind), kind, zooms || [0, 1, 2]); if (!B || r.sc > B.sc) B = { id: r.id, sc: r.sc, second: r.second, x: cx + dx, y: cy + dy, R }; } return B; }

              // ── 글자(숫자) ──
              function glyphs(M, w, x0, x1, y0, y1, thr) {   // 세로 줄에 글자 점이 있는 구간 = 글자 하나
                const out = []; let run = -1; x0 = Math.max(0, x0 | 0); x1 = Math.min(w - 1, x1 | 0); y0 = Math.max(0, y0 | 0); y1 = y1 | 0;
                for (let x = x0; x <= x1 + 1; x++) { let any = false; if (x <= x1) for (let y = y0; y <= y1; y++) if (M[y * w + x] >= thr) { any = true; break; }
                  if (any && run < 0) run = x; if (!any && run >= 0) { let ya = y1, yb = y0; for (let xx = run; xx < x; xx++) for (let y = y0; y <= y1; y++) if (M[y * w + xx] >= thr) { if (y < ya) ya = y; if (y > yb) yb = y; } out.push({ x0: run, x1: x - 1, y0: ya, y1: yb }); run = -1; } }
                return out;
              }
              // 글자 나누기: 작은 티 버림 · 구역 가장자리에 걸린 것 버림 · 붙은 굵은 숫자는 폭으로 나눔(세로 합이 가장 옅은 줄에서)
              function segment(M, w, x0, x1, y0, y1, thr) {
                let gs = glyphs(M, w, x0, x1, y0, y1, thr).filter((g) => (g.x1 - g.x0 + 1) * (g.y1 - g.y0 + 1) >= 3 && g.x0 > (x0 | 0) && g.x1 < (x1 | 0)); if (!gs.length) return gs;
                const H = lineOf(gs).H, out = [];
                for (const g of gs) { const gw = g.x1 - g.x0 + 1, gh = g.y1 - g.y0 + 1; if (gh < 0.75 * H || gw <= 0.95 * H) { out.push(g); continue; }
                  const k = Math.max(2, Math.round(gw / (0.68 * H))), col = []; for (let x = g.x0; x <= g.x1; x++) { let c = 0; for (let y = g.y0; y <= g.y1; y++) c += M[y * w + x]; col.push(c); }
                  let a = g.x0; for (let i = 1; i <= k; i++) { let b; if (i === k) b = g.x1; else { const t = Math.round(i * gw / k); let bi = t, bv = 1e12; for (let d = -2; d <= 2; d++) { const q = t + d; if (q > 0 && q < gw - 1 && col[q] < bv) { bv = col[q]; bi = q; } } b = g.x0 + bi - 1; }
                    let ya = g.y1, yb = g.y0; for (let x = a; x <= b; x++) for (let y = g.y0; y <= g.y1; y++) if (M[y * w + x] >= thr) { if (y < ya) ya = y; if (y > yb) yb = y; } if (yb >= ya) out.push({ x0: a, x1: b, y0: ya, y1: yb }); a = b + 2; } }
                return out;
              }
              function feat(M, w, g) {   // 높이 GH 에 맞추고 가로는 비율대로(가운데) — 밝기 그대로
                const gw = g.x1 - g.x0 + 1, gh = g.y1 - g.y0 + 1, sc = GH / gh, tw = Math.max(1, Math.min(GW, Math.round(gw * sc))), off = (GW - tw) >> 1, v = new Float32Array(GW * GH);
                for (let j = 0; j < GH; j++) { const ya = g.y0 + Math.floor(j * gh / GH), yb = Math.max(ya + 1, g.y0 + Math.ceil((j + 1) * gh / GH));
                  for (let i = 0; i < tw; i++) { const xa = g.x0 + Math.floor(i * gw / tw), xb = Math.max(xa + 1, g.x0 + Math.ceil((i + 1) * gw / tw)); let s = 0, n = 0; for (let y = ya; y < yb && y <= g.y1; y++) for (let x = xa; x < xb && x <= g.x1; x++) { s += M[y * w + x]; n++; } v[j * GW + off + i] = n ? s / n : 0; } }
                let s = 0; for (let k = 0; k < v.length; k++) s += v[k]; s /= v.length; let q = 0; for (let k = 0; k < v.length; k++) { v[k] -= s; q += v[k] * v[k]; } q = Math.sqrt(q) + 1e-6; for (let k = 0; k < v.length; k++) v[k] /= q; return v;
              }
              function lineOf(gs) { let ya = 1e9, yb = -1, H = 0; for (const g of gs) { const h = g.y1 - g.y0 + 1; if (h > H) H = h; } for (const g of gs) if (g.y1 - g.y0 + 1 >= 0.75 * H) { if (g.y0 < ya) ya = g.y0; if (g.y1 > yb) yb = g.y1; } return { ya, yb, H }; }
              function small(M, w, g, L, thr) {   // 작은 글자는 모양으로: 쉼표 · 쌍점
                const h = g.y1 - g.y0 + 1;
                if (h >= 4 && h < 0.9 * L.H && g.x1 - g.x0 + 1 <= 0.45 * L.H) { let gap = 0; for (let y = g.y0; y <= g.y1; y++) { let any = false; for (let x = g.x0; x <= g.x1; x++) if (M[y * w + x] >= thr) { any = true; break; } if (!any) gap++; } if (gap >= 1) return ':'; }
                if (h < 0.5 * L.H) return g.y1 >= L.yb - 1 ? ',' : (g.y0 > L.ya + 0.25 * L.H ? '.' : "'");
                return null;
              }
              function classify(M, w, g, D) { const v = feat(M, w, g), ar = (g.x1 - g.x0 + 1) / (g.y1 - g.y0 + 1); let bc = '?', bs = -2; for (const e of D) { const s = dot(v, e.v) - 0.6 * Math.abs(ar - e.ar); if (s > bs) { bs = s; bc = e.c; } } return { c: bs >= 0.55 ? bc : '?', sc: bs }; }
              // 구역 안의 글자를 읽어 낱말들로(틈이 넓으면 다른 낱말) → [{s, x0, x1, cx, min}]
              function words(M, w, x0, x1, y0, y1, D, thr) {
                thr = thr || 110; const gs = segment(M, w, x0, x1, y0, y1, thr); if (!gs.length) return [];
                const L = lineOf(gs), out = []; let cur = null;
                for (const g of gs) { const sm = small(M, w, g, L, thr); let c, sc = 1; if (sm) c = sm; else { const r = classify(M, w, g, D); c = r.c; sc = r.sc; }
                  if (cur && g.x0 - cur.x1 - 1 > Math.max(4, 0.8 * L.H)) { out.push(cur); cur = null; }
                  if (!cur) cur = { s: '', x0: g.x0, x1: g.x1, min: 9, g: [] }; cur.s += c; cur.x1 = g.x1; if (sc < cur.min) cur.min = sc; cur.g.push(g); }
                if (cur) out.push(cur); for (const t of out) t.cx = (t.x0 + t.x1) / 2; out.L = L; return out;
              }
              let TITLE = [];   // [{c:'win'|'loss', v}] — 제목 글자 틀(24×12)
              function titles(list) { TITLE = list.map((t) => ({ c: t.c, v: Float32Array.from(t.v) })); }
              function titleVec(M, w, x0, y0, x1, y1) { const TW = 24, TH = 12, v = new Float32Array(TW * TH), bw = x1 - x0 + 1, bh = y1 - y0 + 1; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const xa = x0 + Math.floor(i * bw / TW), xb = Math.max(xa + 1, x0 + Math.ceil((i + 1) * bw / TW)), ya = y0 + Math.floor(j * bh / TH), yb = Math.max(ya + 1, y0 + Math.ceil((j + 1) * bh / TH)); let sm = 0, n = 0; for (let y = ya; y < yb && y <= y1; y++) for (let x = xa; x < xb && x <= x1; x++) { sm += M[y * w + x] >= 150 ? 1 : 0; n++; } v[j * TW + i] = n ? sm / n : 0; } let m = 0; for (let k = 0; k < v.length; k++) m += v[k]; m /= v.length; let q = 0; for (let k = 0; k < v.length; k++) { v[k] -= m; q += v[k] * v[k]; } q = Math.sqrt(q) + 1e-6; for (let k = 0; k < v.length; k++) v[k] /= q; return v; }
              const num = (s) => { s = String(s).replace(/[,.']/g, ''); return /^\d+$/.test(s) ? +s : null; };

              // ── 점수판 ──
              function rowsScore(img) {   // 색이 짙은 점(아이콘 줄)이 많은 가로줄 묶음 = 선수 줄
                const w = img.w, h = img.h, d = img.d, P = new Int32Array(h);
                for (let y = 0; y < h; y++) { let c = 0; for (let x = 0, k = y * w * 4; x < w; x++, k += 4) { const r = d[k], g = d[k + 1], b = d[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn >= 55 && mx >= 90) c++; } P[y] = c; }
                const runs = []; let a = -1; const th = Math.max(40, w * 0.07); for (let y = 0; y <= h; y++) { const on = y < h && P[y] >= th; if (on && a < 0) a = y; if (!on && a >= 0) { if (y - a >= 14 && y - a <= 70) runs.push([a, y - 1]); a = -1; } }
                return { runs, P };
              }
              function readScore(img, D) {
                const M = mxArr(img), w = img.w, rr = rowsScore(img).runs; if (rr.length < 10) return null;
                // 같은 간격으로 놓인 5줄 + 5줄 고르기
                const cs = rr.map((r) => (r[0] + r[1]) / 2); let pick = null;
                for (let i = 0; i + 4 < cs.length && !pick; i++) { const S = (cs[i + 4] - cs[i]) / 4; if (S < 18) continue; let ok = true; for (let k = 1; k < 5; k++) if (Math.abs(cs[i + k] - cs[i] - k * S) > 0.15 * S) ok = false; if (!ok) continue;
                  for (let j = i + 5; j + 4 < cs.length; j++) { const S2 = (cs[j + 4] - cs[j]) / 4; if (Math.abs(S2 - S) > 0.08 * S) continue; let ok2 = true; for (let k = 1; k < 5; k++) if (Math.abs(cs[j + k] - cs[j] - k * S2) > 0.15 * S) ok2 = false; if (ok2) { pick = { S: (S + S2) / 2, y: [0, 1, 2, 3, 4].map((k) => cs[i] + k * S).concat([0, 1, 2, 3, 4].map((k) => cs[j] + k * S2)) }; break; } } }
                if (!pick) return null; const S = pick.S, ys = pick.y, Rs = [0.37 * S, 0.40 * S, 0.43 * S];
                // 첫 줄에서 초상화 x 찾기(거칠게 → 다듬기)
                let B = null; for (let x = Math.round(0.4 * S); x < 0.4 * w; x += 2) for (const dy of [-2, 0, 2]) for (const R of [0.40 * S]) { const r = best(patch(img, x - R, ys[0] + dy - R, 2 * R, 'c'), 'c', [1]); if (!B || r.sc > B.sc) B = { x, sc: r.sc }; }
                if (!B || B.sc < 0.6) return null; const px0 = B.x;
                const out = { type: 'score', S, px: 0, ys, teams: [{ no: 1, players: [], bans: [] }, { no: 2, players: [], bans: [] }], warn: [] }; let px = px0;
                for (let i = 0; i < 10; i++) { const m = matchNear(img, px, ys[i], Rs, 'c', 3, 1); if (i === 0) { px = m.x; out.px = px; } ys[i] = m.y;
                  const yb = [m.y - 0.36 * S, m.y + 0.36 * S];
                  const lv = words(M, w, px - 1.3 * S, px - 0.58 * S, yb[0], yb[1], D).map((t) => t.s).join('');
                  const tx = words(M, w, px + 11.2 * S, px + 19.9 * S, yb[0], yb[1], D).map((t) => t.s).join(' ');
                  const mm = tx.replace(/\s*\/\s*/g, '/').match(/(\d+)\/(\d+)\/(\d+)\s+([\d,]+)\s+([\d,]+)/);
                  const p = { champion: m.id, sc: +m.sc.toFixed(3), level: num(lv), raw: tx }; if (mm) { p.kills = +mm[1]; p.deaths = +mm[2]; p.assists = +mm[3]; p.cs = num(mm[4]); p.gold = num(mm[5]); } else out.warn.push('줄 ' + (i + 1) + ' 숫자 못 읽음');
                  { let gd = 0, tt = 0; const d = img.d; for (let y = Math.round(yb[0]); y <= yb[1]; y++) for (let x = Math.round(px + 11.2 * S); x < px + 19.9 * S && x < w; x++) { const k = (y * w + x) * 4, r = d[k], g = d[k + 1], b = d[k + 2]; if (r >= 170 || g >= 170 || b >= 170) { tt++; if (b < 0.55 * r && g > 0.5 * r) gd++; } } p.gold_txt = tt ? +(gd / tt).toFixed(2) : 0; }
                  if (m.sc < 0.8) out.warn.push('줄 ' + (i + 1) + ' 챔피언 흐림'); out.teams[i < 5 ? 0 : 1].players.push(p); }
                for (let t = 0; t < 2; t++) { const y1 = ys[t * 5], T0 = out.teams[t];
                  const hd = words(M, w, px + 0.5 * S, px + 11 * S, y1 - 1.09 * S - 0.34 * S, y1 - 1.09 * S + 0.34 * S, D).map((x) => x.s).join(' ').replace(/\s*\/\s*/g, '/'); T0.rawHead = hd;
                  const k = hd.match(/(\d+)\/(\d+)\/(\d+)/); if (k) { T0.kills = +k[1]; T0.deaths = +k[2]; T0.assists = +k[3]; } const g = hd.match(/(\d{1,3},\d{3})/); if (g) T0.gold = num(g[1]);
                  const ob = words(M, w, px + 21 * S, w - 1, y1 + 3.06 * S - 0.3 * S, y1 + 3.06 * S + 0.3 * S, D).map((x) => num(x.s)).filter((x) => x !== null); T0.objectives = ob;
                  for (const [dx, dy] of [[21.6, 0.09], [23.46, 0.09], [25.26, 0.09], [21.6, 1.06], [23.46, 1.06]]) { const b = matchNear(img, px + dx * S, y1 + dy * S, [0.31 * S, 0.34 * S, 0.37 * S, 0.40 * S], 's', Math.round(0.18 * S), 1); if (b.sc >= 0.75) T0.bans.push(b.id); else T0.bans.push(null); }
                  // 맞춰 보기: 선수 합 = 팀 합
                  const sum = (f) => T0.players.reduce((a, p) => a + (p[f] || 0), 0); if (T0.kills != null && sum('kills') !== T0.kills) out.warn.push((t + 1) + '번 팀 킬 합이 다름'); if (T0.gold != null && Math.abs(sum('gold') - T0.gold) > 5) out.warn.push((t + 1) + '번 팀 골드 합이 다름'); }
                // 머리: 경기 시간 · 날짜
                const top = Math.round(ys[0] - 1.09 * S - 1.2 * S); let hdTxt = '';
                for (const [a, b] of linesIn(M, w, top, Math.round(0.07 * w), Math.round(0.72 * w), 80)) hdTxt += ' ' + words(M, w, Math.round(0.07 * w), Math.round(0.72 * w), a, b, D, 80).map((x) => x.s).join(' ');
                out.rawHeadLine = hdTxt;
                { const ow = []; out.teams.forEach((T0) => T0.players.forEach((p) => { if (p.gold_txt >= 0.6) ow.push(T0.no); })); out.owner_team = ow.length === 1 ? ow[0] : null; }
                // 제목(승리 / 패배): 머리의 큰 글자 줄을 틀과 견줌 — 틀이 없는 글자(패배 예시가 아직 없음)는 null
                out.header = null; { let a = -1, best = null; for (let y = 0; y <= top; y++) { let any = false; if (y < top) for (let x = Math.round(0.07 * w); x < 0.4 * w; x++) if (M[y * w + x] >= 150) { any = true; break; } if (any && a < 0) a = y; if (!any && a >= 0) { if (y - a >= 0.5 * S && y - a <= 1.1 * S && !best) best = [a, y - 1]; a = -1; } }
                  if (best && TITLE.length) { let x0 = 1e9, x1 = -1; for (let y = best[0]; y <= best[1]; y++) for (let x = Math.round(0.07 * w); x < 0.4 * w; x++) if (M[y * w + x] >= 150) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
                    const v = titleVec(M, w, x0, best[0], x1, best[1]); out.titleVec = Array.from(v, (q) => +q.toFixed(3)); let bs = -2, bc = null; for (const t of TITLE) { const sc = dot(v, t.v); if (sc > bs) { bs = sc; bc = t.c; } } out.titleScore = +bs.toFixed(3); if (bs >= 0.8) out.header = bc; }
                  else if (best) { let x0 = 1e9, x1 = -1; for (let y = best[0]; y <= best[1]; y++) for (let x = Math.round(0.07 * w); x < 0.4 * w; x++) if (M[y * w + x] >= 150) { if (x < x0) x0 = x; if (x > x1) x1 = x; } out.titleVec = Array.from(titleVec(M, w, x0, best[0], x1, best[1]), (q) => +q.toFixed(3)); } }
                const du = hdTxt.match(/(?:^|\s)(\d{1,2})[:.](\d\d)(?=\s|$)/), da = hdTxt.match(/(20\d\d)\/(\d\d)\/(\d\d)/); if (du) out.duration = du[1] + ':' + du[2]; if (da) out.date = da[1] + '-' + da[2] + '-' + da[3];
                return out;
              }

              // ── 통계 ──
              const STAT_KEYS = ['kda', 'spree', 'multi', 'cc', 'dmg_champ', 'dmg_champ_phys', 'dmg_champ_magic', 'dmg_champ_true', 'dmg_all', 'dmg_all_phys', 'dmg_all_magic', 'dmg_all_true'];
              function linesIn(M, w, h, x0, x1, thr) { const out = []; let a = -1, emp = 0; for (let y = 0; y <= h; y++) { let any = false; if (y < h) for (let x = x0; x <= x1; x++) if (M[y * w + x] >= thr) { any = true; break; } if (any) { if (a < 0) a = y; emp = 0; } else if (a >= 0) { emp++; if (emp >= 2 || y === h) { const b = y - emp; if (b - a + 1 >= 5 && b - a + 1 <= 22) out.push([a, b]); a = -1; emp = 0; } } } return out; }
              function readStat(img, D) {
                const M = mxArr(img), w = img.w, h = img.h, x0 = Math.round(0.22 * w), rows = [];
                for (const [a, b] of linesIn(M, w, h, x0, w - 1, 90)) { const ws = words(M, w, x0, w - 1, a, b, D, 90); if (ws.length === 10) rows.push({ y: (a + b) / 2, ws }); }
                if (rows.length < 6) return null;
                const cx = []; for (let c = 0; c < 10; c++) { const v = rows.map((r) => r.ws[c].cx).sort((p, q) => p - q); cx.push(v[v.length >> 1]); } const sp = (cx[9] - cx[0]) / 9;
                const out = { type: 'stat', champs: [], rows: {}, warn: [] };
                // 챔피언 줄: 열 자리마다 색 짙은 점이 몰린 가로 띠(초상화 줄)를 찾고 → 첫 칸에서 자리 · 크기를 맞춘 뒤 나머지는 그 둘레
                const d = img.d, C = new Int32Array(h), hw = Math.round(0.19 * sp), yTop = Math.round(rows[0].y - 0.2 * sp);
                for (let y = 0; y < yTop; y++) { let n = 0; for (let c = 0; c < 10; c++) for (let x = Math.round(cx[c]) - hw; x <= Math.round(cx[c]) + hw; x++) { const k = (y * w + x) * 4, r = d[k], g = d[k + 1], b = d[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn >= 45 && mx >= 80) n++; } C[y] = n; }
                let yc = -1, bestSum = 0; const win = Math.round(0.38 * sp); for (let y = 0; y + win < yTop; y++) { let sm = 0; for (let k = 0; k < win; k++) sm += C[y + k]; if (sm > bestSum) { bestSum = sm; yc = y + win / 2; } }
                const Rs = [0.175 * sp, 0.19 * sp, 0.205 * sp]; const m0 = matchNear(img, Math.round(cx[0]), Math.round(yc), Rs, 'c', 5, 1), B = { y: m0.y };
                for (let c = 0; c < 10; c++) { const m = matchNear(img, Math.round(cx[c]), B.y, [m0.R], 'c', 3, 1); out.champs.push(m.id); if (m.sc < 0.8) out.warn.push((c + 1) + '번째 칸 챔피언 흐림(' + m.sc.toFixed(2) + ')'); }
                // 줄 나누기: 숫자 줄 · 선취점 줄(작은 동그라미)
                const numRows = [], dotOf = (t) => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const g of t.g) { x0 = Math.min(x0, g.x0); x1 = Math.max(x1, g.x1); y0 = Math.min(y0, g.y0); y1 = Math.max(y1, g.y1); } const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (Math.abs(bw - bh) > 2 || bw < 4 || bw > 0.2 * sp) return null; let same = 0, tot = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { tot++; if ((M[y * w + x] >= 80) === (M[y * w + (x1 - (x - x0))] >= 80)) same++; } const cxx = (x0 + x1) >> 1, cyy = (y0 + y1) >> 1; return same / tot >= 0.88 ? { mid: (M[cyy * w + cxx] + M[cyy * w + cxx + 1] + M[(cyy + 1) * w + cxx] + M[(cyy + 1) * w + cxx + 1]) / 4 } : null; };
                for (const r of rows) { const ds = r.ws.map(dotOf); if (ds.filter(Boolean).length >= 8) { let k = -1, mv = 0; ds.forEach((q, i) => { if (q && q.mid > mv) { mv = q.mid; k = i; } }); const lo = ds.filter(Boolean).map((q) => q.mid).sort((p, q) => p - q)[4]; if (k >= 0 && mv >= 150 && mv > lo + 60) out.rows.first_blood = k; continue; } numRows.push(r); }
                const ki = numRows.findIndex((r) => r.ws.filter((t) => /^\d+\/\d+\/\d+$/.test(t.s)).length >= 8); if (ki < 0) { out.warn.push('KDA 줄을 못 찾음 — 통계 화면 맨 위에서 캡처했는지 확인'); return out; }
                const use = numRows.slice(ki, ki + STAT_KEYS.length); if (use.length < STAT_KEYS.length) out.warn.push('줄이 모자람(' + use.length + '/' + STAT_KEYS.length + ') — 화면이 잘렸는지 확인');
                use.forEach((r, i) => { const k = STAT_KEYS[i]; out.rows[k] = r.ws.map((t) => k === 'kda' ? (/^\d+\/\d+\/\d+$/.test(t.s) ? t.s : null) : num(t.s)); if (out.rows[k].some((v) => v === null)) out.warn.push(k + ' 줄에 못 읽은 칸'); });
                for (const g of ['dmg_champ', 'dmg_all']) if (out.rows[g + '_true']) for (let c = 0; c < 10; c++) { const a = out.rows[g][c], s = out.rows[g + '_phys'][c] + out.rows[g + '_magic'][c] + out.rows[g + '_true'][c]; if (a != null && Math.abs(a - s) > 3) out.warn.push(g + ' ' + (c + 1) + '번째 칸: 합이 안 맞음(' + a + ' ≠ ' + s + ')'); }
                return out;
              }
              const OBJ_KINDS = ['tower', 'inhibitor', 'baron', 'dragon', 'herald', 'grub'];
              function toDetail(r) {   // 점수판 읽은 값 → 기록하기 화면이 쓰는 모양(서버가 돌려주던 것과 같은 칸 · 선수 이름은 읽지 않아 빈칸)
                if (!r || r.type !== 'score') return null; const nn = (x) => (typeof x === 'number' && x >= 0 ? x : -1);
                return { is_scoreboard: true, owner_team: r.owner_team || null, header: r.header || null, duration: r.duration || null, date: r.date || null, mode: null, warn: r.warn || [],
                  teams: r.teams.map((T0) => ({ no: T0.no, kills: nn(T0.kills), deaths: nn(T0.deaths), assists: nn(T0.assists), gold: nn(T0.gold), bans: (T0.bans || []).filter(Boolean),
                    objectives: (T0.objectives || []).length === OBJ_KINDS.length ? T0.objectives.map((c, i) => ({ kind: OBJ_KINDS[i], count: c })) : [],
                    players: T0.players.map((p) => ({ name: '', champion: p.champion, level: nn(p.level), kills: nn(p.kills), deaths: nn(p.deaths), assists: nn(p.assists), cs: nn(p.cs), gold: nn(p.gold) })) })) };
              }
              function read(img, D) { let r = null; try { r = readScore(img, D); } catch (e) { r = null; } if (r) return r; try { r = readStat(img, D); } catch (e) { r = null; } return r || { type: null }; }
              root.SR = { icons, titles, toDetail, read, readScore, readStat, _: { mxArr, glyphs, segment, feat, lineOf, words, linesIn, rowsScore, patch, best, matchNear, small, GW, GH, STAT_KEYS } };
            })(SCRL);
            const SCRL_DIG = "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", SCRL_CLS = "2/13/2215/95868/6709907415309374673161/5/92586176/70088631754940433870352", SCRL_AR = "556,417,333,667,417,667,667,444,556,417,778,667,778,778,667,333,667,556,778,667,667,667,667,667,444,556,667,667,667,556,667,778,667,556,778,364,615,455,429,583,500,667,727,583,727,615,417,583,692,467,667,750,667,667,750,692,667,417,667,667,692,750,615,750,538,667,583,750,643,714,643,571,692", SCRL_TTL = "paWlpaU2fxKlpaWlpaXuEhISEhLcpTZ/paWlpclPfzalpaWlpaU2f39/f38SpTZ/paW+7ltmZn8S1aWlpaXV7u7uHn8SpTZ/yR5Pf1vu7jZ/ZjbupaWlpaWlBn8SpTZ/yR4e7smlpaXuHh7JpaUGNjY2Zn8SpTZ/NjY2NjY2NjY2NjY2paU2f+7u7u7JpTZ/EjY2Nlt/f382NjY2paU2f6WlpaWlpTZ/pb4GNlt/f382Hr6lpaU2fzY2NjY2NmZ/pQZ/W+7u7u42Zh6lpaUGNjY2NjY2NmZ/pR5/NqWlpaXuTzalpaWlpaWlpaWlpTZ/pdVPfzY2NjZ/Zu6lpaWlpaWlpaWlpTZ/paXJEkl/f38S7qWlpaWlpaWlpaWlpe4S", SCRL_TCLS = "win";
            function scrLocalUnpack(b64, n) { const bin = atob(b64), per = bin.length / n, out = []; for (let k = 0; k < n; k++) { const v = new Float32Array(per); let q = 0; for (let i = 0; i < per; i++) { let c = bin.charCodeAt(k * per + i); if (c > 127) c -= 256; v[i] = c; q += c * c; } q = Math.sqrt(q) || 1; for (let i = 0; i < per; i++) v[i] /= q; out.push(v); } return out; }
            function scrLocalInit() {
                if (SCRL.ready) return SCRL.ready;
                SCRL.ready = (async () => {
                    await scrChamps(); if (!SCR.champs.length) throw new Error("챔피언 목록을 불러오지 못했습니다");
                    const load = (c) => new Promise((res) => { const im = new Image(); im.onload = () => { try { const cv = document.createElement("canvas"); cv.width = 96; cv.height = 96; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, 96, 96); res({ id: c.id, img: { w: 96, h: 96, d: g.getImageData(0, 0, 96, 96).data } }); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = "/img/cs/" + encodeURIComponent(c.id) + ".webp"; });
                    const list = (await Promise.all(SCR.champs.map(load))).filter(Boolean);
                    if (list.length < 150) throw new Error("챔피언 그림을 불러오지 못했습니다(" + list.length + ")");
                    SCRL.SR.icons(list);
                    const ar = SCRL_AR.split(","), vs = scrLocalUnpack(SCRL_DIG, SCRL_CLS.length); SCRL.D = vs.map((v, k) => ({ c: SCRL_CLS[k], ar: +ar[k] / 1000, v }));
                    const tc = SCRL_TCLS.split(","); SCRL.SR.titles(scrLocalUnpack(SCRL_TTL, tc.length).map((v, k) => ({ c: tc[k], v })));
                })().catch((e) => { SCRL.ready = null; throw e; });
                return SCRL.ready;
            }
            async function scrFileData(file) { const bm = await createImageBitmap(file); const cv = document.createElement("canvas"); cv.width = bm.width; cv.height = bm.height; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(bm, 0, 0); const d = g.getImageData(0, 0, bm.width, bm.height).data; if (bm.close) bm.close(); return { w: cv.width, h: cv.height, d }; }
            async function scrLocalRead(file) { await scrLocalInit(); return SCRL.SR.read(await scrFileData(file), SCRL.D); }
            async function scrRead(bd) {
                const F = SCR.form; if (!F) return;
                const msg = bd.querySelector("[data-a=readmsg]"), btn = bd.querySelector("[data-a=read]");
                const todo = F.add.filter((a) => !a.read);
                if (!todo.length) { msg.className = "err"; msg.textContent = "먼저 점수판 · 통계 스크린샷을 넣어 주세요(새로 넣은 그림만 읽습니다)."; return; }
                if (SCR.reading) return; SCR.reading = true;
                btn.disabled = true; msg.className = "mut"; msg.textContent = "스크린샷 읽는 중… (몇 초)";
                try {
                    const got = [], warn = [];
                    for (const a of todo) {
                        const r = await scrLocalRead(a.file);
                        if (SCR.form !== F) return;   // 읽는 사이 다른 기록으로 바뀜
                        a.read = r.type || "none";
                        if (r.type === "score") {
                            const d = SCRL.SR.toDetail(r), st = (F.detail && F.detail.stats) || F.statsHold || null;
                            F.detail = { v: 1, src: "shot", our_team: 1, owner_team: d.owner_team, header: d.header, duration: d.duration, date: d.date, mode: d.mode, teams: d.teams };
                            if (st) { F.detail.stats = st; F.statsHold = null; }
                            F.detail.our_team = scrOurGuess(F.detail);
                            scrApplyDet(F); got.push("점수판"); warn.push(...d.warn);
                        } else if (r.type === "stat") {
                            const st = { champs: r.champs, rows: r.rows };
                            if (F.detail) F.detail.stats = st; else F.statsHold = st;   // 점수판보다 먼저 넣은 통계는 점수판을 읽을 때 함께 붙임
                            got.push("통계"); warn.push(...r.warn);
                        }
                    }
                    if (!got.length) throw new Error("경기 결과 「점수판」 · 「통계」 화면이 아닌 것 같습니다");
                    logEvent("스크림 스크린샷 읽기", got.join(" · ") + (F.detail ? " " + (F.detail.date || "") + " " + (F.detail.duration || "") : ""));
                    const cur = scrR().querySelector(".bd"); scrWrite(cur); scrFixImgs(cur);
                    const m2 = cur.querySelector("[data-a=readmsg]");
                    if (m2) { m2.className = warn.length ? "err" : "ok"; m2.textContent = got.join(" · ") + " 화면을 읽어 채웠습니다 — 우리 팀 · 픽 · 밴 · 결과를 확인하고 상대 이름을 넣은 뒤 저장하세요."
                        + (F.detail && !F.detail.header ? " (승패는 읽지 못했습니다 — 직접 골라 주세요.)" : "") + (!F.detail && F.statsHold ? " (통계는 점수판을 읽으면 함께 저장됩니다.)" : "") + (warn.length ? " 확인 필요: " + warn.slice(0, 4).join(" · ") : ""); }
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
                    + '</div><button type="button" class="btn" data-a="det-off" title="읽은 선수 기록을 저장하지 않음 (칸은 그대로)">읽은 기록 빼기</button></div>' + scrDetTable(d, d.our_team, F.opp)
                    + (d.stats ? '<div class="mut" style="margin-top:8px">통계 화면도 읽었습니다 — 챔피언에게 가한 피해량 ' + (d.stats.champs || []).map((c, i) => esc(scrNm(c)) + " " + (((d.stats.rows || {}).dmg_champ || [])[i] >= 0 ? ((d.stats.rows || {}).dmg_champ || [])[i].toLocaleString("ko-KR") : "?")).join(" · ") + "</div>" : "");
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
