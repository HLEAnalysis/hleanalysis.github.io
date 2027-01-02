// 1군 스크림 기록 — encrypt.mjs 가 출입문(gate-template.html)의 스크림 자리표에 이 파일을 그대로 끼워 넣는다(12/18 분리).
// 고치는 담당: 화면·동작 = Cowork · 빌드·배포·서버 = Code. 약속과 금지 사항은 HLE허브_툴킷/회신_Code_스크림_이관.md.
// 이 파일은 출입문 스크립트 한가운데 들어가므로 import/export 없이 출입문의 ST · S · rest · api · logEvent · esc · GI · OPENED 를 그대로 쓴다.
            /* ── 1군 스크림 기록(12/17~ · 12/11 사용자 결정) ──
               출입문이 1군 허브 위에 띄우는 겹창(#hle-scrim). 허브는 단추(#hubscr)만 두고 window.HLEGATE.scrim.open() 을 부른다.
               기록은 서버(scrim1_games · 스크린샷 비공개 보관함 scrim1-shots)에만 둔다 — 허브 파일 · localStorage 에 넣지 않는다.
               보기 = 1군 권한 전원(hub_can_view_team1) · 쓰기 = 관리자 또는 「스크림 기록」 켠 1군 계정(hub_can_scrim1 · ST.scrim1). 막는 것은 서버 규칙.
               허브 단축키는 html.hle-scrim-open 이거나 대상이 #hle-scrim 안이면 반응하지 않는다(허브 __hleScrimBusy).
               챔피언 이름 = ddragon ko_KR(출입문이 직접) · 그림 = 사이트 /img/cs(없으면 ddragon). */
            const SCR = { rows: null, champs: null, byId: {}, ddv: "", tab: "list", view: null, form: null, prev: null, pick: null, filt: { patch: "", days: 0, q: "" }, urls: [] };
            const SCR_POS = ["탑", "정글", "미드", "원딜", "서포터"];
            const SCR_BUCKET = "scrim1-shots";
            GI.scr = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';
            const scrCanWrite = () => !!(ST && (ST.tier === "admin" || ST.scrim1));
            const scrMine = (r) => !!(ST && (ST.tier === "admin" || (scrCanWrite() && r.entered_by === S.email)));
            const scrToday = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10);
            const SCR_CSS = ":host{all:initial}:host([hidden]){display:none!important}.ov{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-family:Pretendard,system-ui,-apple-system,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo',sans-serif;font-size:13.5px;line-height:1.5;color:#ece9e1;word-break:keep-all;-webkit-font-smoothing:antialiased}"
                + ".ov *{box-sizing:border-box}.ov b{font-weight:800}"
                + ".ov .sb{position:absolute;inset:0;background:rgba(6,6,7,.86)}"
                + ".ov .pn{position:relative;display:flex;flex-direction:column;width:min(1300px,calc(100vw - 32px));height:min(900px,calc(100vh - 32px));background:#141414;border:1px solid rgba(255,255,255,.12);border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}"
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
                + ".ov .gcard{margin-top:12px;background:#141413}.ov .gpk{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:10px}.ov .warn{margin-top:8px;padding:7px 11px;border-radius:9px;background:rgba(233,189,108,.1);color:#e9bd6c;font-size:12.5px}.ov input[type=checkbox]{width:18px;height:18px;min-height:0;accent-color:#f37321;flex:none}"
                + ".ov details>summary{cursor:pointer;font-weight:800;color:#f5c7a6;list-style-position:inside}.ov .cmp{display:grid;grid-template-columns:minmax(64px,auto) 1fr 1fr;gap:6px 14px;max-width:460px;font-variant-numeric:tabular-nums}.ov .cmp span{color:#9a968c}.ov .cmp b{color:#bdb9ae}.ov .cmp b.hi{color:#fff}"
                + ".ov .ord{display:flex;flex-wrap:wrap;gap:6px}.ov .od{width:62px;padding:5px 3px;border-radius:10px;text-align:center;border:1px solid rgba(255,255,255,.1);background:#141413}.ov .od.us{border-color:rgba(243,115,33,.6)}.ov .od img{display:block;width:36px;height:36px;border-radius:9px;margin:3px auto;object-fit:cover}.ov .od.bn img{filter:grayscale(1);opacity:.6}.ov .od small{font-size:11.5px;color:#bdb9ae}.ov .od em{display:block;font-style:normal;font-size:11.5px;color:#9a968c;overflow-wrap:anywhere}"
                + ".ov .gt td,.ov .gt th{white-space:nowrap;padding:6px 8px}.ov .its{flex-wrap:nowrap;align-items:center;vertical-align:middle}.ov .itx{display:inline-block;padding:1px 6px;border-radius:6px;background:rgba(255,255,255,.07);font-size:11.5px;color:#bdb9ae;white-space:nowrap}.ov .gg{display:block;width:100%;height:auto}.ov .gg text{fill:#9a968c;font-size:11.5px}.ov .th2 td{background:rgba(255,255,255,.04)}"
                + ".ov b.us,.ov span.us:not(.kd):not(.pd){color:#f5a06b}.ov .tm{color:#9a968c;font-variant-numeric:tabular-nums;white-space:nowrap}.ov .nt{font-size:12px;margin-top:8px}.ov h5{margin:16px 0 7px;font-size:13px;font-weight:800;color:#fff}.ov h5 small{font-size:12px;font-weight:600;color:#9a968c;margin-left:4px}.ov .v2 h5:first-child,.ov .secb>h5:first-child{margin-top:0}"
                + ".ov .gh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:2px 0 8px}.ov .gh .vs{font-size:23px;font-weight:800;color:#fff;overflow-wrap:anywhere}.ov .gh small{font-size:14px;color:#9a968c;font-weight:600}.ov .res{padding:3px 12px;border-radius:999px;font-size:14px}.ov .res.w{background:rgba(95,208,104,.16)}.ov .res.l{background:rgba(239,107,107,.16)}"
                + ".ov .serb{gap:6px;margin-top:10px}.ov .sg{min-width:30px;height:28px;border-radius:8px;font-weight:800;border:1px solid transparent}.ov .sg.W{background:rgba(95,208,104,.18);color:#8fe09a}.ov .sg.L{background:rgba(239,107,107,.18);color:#ff9b9b}.ov .sg[aria-current]{border-color:#f37321}"
                + ".ov .pills{display:flex;flex-wrap:wrap;gap:6px}.ov .pills button{padding:5px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.13);font-weight:700;font-size:12.5px;color:#d8d4ca;background:#1b1b1a}.ov .pills button:hover{border-color:#f37321}.ov .pills button[aria-pressed=true]{background:rgba(243,115,33,.18);border-color:#f37321;color:#fff}.ov .pills button[disabled]{opacity:.4;cursor:default}"
                + ".ov .snav{position:sticky;top:-18px;z-index:2;background:#141414;padding:10px 0;margin-top:8px;border-bottom:1px solid rgba(255,255,255,.08)}.ov .sec{margin-top:12px;overflow:visible}.ov .sec>summary{font-size:15px;color:#fff}.ov .sec>summary::marker{color:#f37321}.ov .secb{margin-top:12px;min-width:0}"
                + ".ov .v2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 26px}.ov .v2 ul{margin:0;padding-left:17px}.ov .v2 li{margin:4px 0;overflow-wrap:anywhere}.ov .kt{display:inline-block;padding:0 7px;border-radius:6px;font-size:11.5px;font-weight:800;color:#f5a06b;border:1px solid rgba(243,115,33,.45)}"
                + ".ov .pc{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;white-space:nowrap}.ov .pc img{width:20px;height:20px;border-radius:6px;object-fit:cover}.ov .olds{display:grid;gap:6px}.ov .old{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;padding:7px 10px;border-radius:10px;background:#141413;border:1px solid rgba(255,255,255,.07);text-align:left}.ov .old:hover{border-color:#f37321}"
                + ".ov .tbh{display:flex;justify-content:space-between;margin-bottom:6px}.ov .tb{display:grid;grid-template-columns:62px 1fr 74px 1fr 62px;gap:8px;align-items:center;padding:3px 0;font-variant-numeric:tabular-nums}.ov .tb span{text-align:center;color:#9a968c;font-size:12px}.ov .tb b{color:#a5a197;white-space:nowrap}.ov .tb b.hi{color:#fff}.ov .tb b:last-child{text-align:right}.ov .tb i{height:7px;border-radius:4px;background:rgba(255,255,255,.06);overflow:hidden;display:flex}.ov .tb i.a{justify-content:flex-end}.ov .tb u{display:block;height:100%;background:#8c96a5}.ov .tb i.a u{background:#f37321}"
                + ".ov .km>div{display:grid;grid-template-columns:44px 92px 1fr;gap:8px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05);align-items:center}"
                + ".ov .dr2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;max-width:820px}.ov .dp{grid-column:1/-1;color:#9a968c;font-size:12px;font-weight:700;border-bottom:1px solid rgba(255,255,255,.07);padding:6px 0 3px}.ov .dc{display:flex;align-items:center;gap:8px;padding:5px 9px;margin:4px 0;border-radius:10px;background:#141413;border:1px solid rgba(255,255,255,.08);min-width:0}.ov .dc small{min-width:16px;color:#9a968c;font-size:12px;text-align:center}.ov .dc img{width:34px;height:34px;border-radius:9px;object-fit:cover;flex:none}.ov .dc span{min-width:0}.ov .dc b{display:block;color:#fff;overflow-wrap:anywhere}.ov .dc em{display:block;font-style:normal;font-size:12px;color:#9a968c;overflow-wrap:anywhere}.ov .dc.bn img{width:26px;height:26px;filter:grayscale(1);opacity:.65}.ov .dc.bn b{color:#bdb9ae;font-weight:600}.ov .dc.pp.us{border-color:rgba(243,115,33,.6)}"
                + ".ov .tll{margin-top:10px}.ov .tl{display:grid;grid-template-columns:44px 58px 60px minmax(0,1fr);gap:8px;align-items:center;padding:4px 8px;border-left:3px solid #59616c;border-bottom:1px solid rgba(255,255,255,.04)}.ov .tl.us{border-left-color:#f37321}.ov .tl .ty{font-size:12px;font-weight:700;color:#bdb9ae}.ov .tl .who{font-weight:700;color:#bdb9ae;overflow-wrap:anywhere}.ov .tl.us .who{color:#f5a06b}.ov .tl .tx{overflow-wrap:anywhere}.ov .fg2{margin:8px 0 4px;padding:6px 10px;border-radius:9px;background:rgba(243,115,33,.09)}.ov .its .sold{opacity:.4;display:inline-flex}"
                + ".ov .bl{display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)}.ov .bs{display:flex;flex-wrap:wrap;gap:6px 10px}.ov .b1 small{display:block;color:#9a968c;font-size:11.5px}.ov .b1 .its{flex-wrap:wrap}.ov .gx{display:inline-flex}.ov .gx img{outline:1.5px dashed #e9bd6c;outline-offset:-1px}.ov .itx.gx{border:1px dashed rgba(233,189,108,.7);color:#e9bd6c;align-items:center}"
                + ".ov .wd{position:absolute;width:16px;height:20.5px;transform:translate(-50%,-94%);transform-origin:50% 94%;z-index:2;transition:opacity .22s,visibility .22s;--w:#ffd75e}.ov .map.all .wd{width:12px;height:15.5px}.ov .wd.c{--w:#ff3b30}.ov .wd.b{--w:#5cb8ff}.ov .wd svg{display:block;width:100%;height:100%;overflow:visible}.ov .wd .so{stroke:#120c08;stroke-width:4;stroke-linecap:round}.ov .wd .st{stroke:var(--w);stroke-width:2;stroke-linecap:round}.ov .wd .ho{fill:none;stroke:#120c08;stroke-width:3.2;stroke-linejoin:round}.ov .wd .hd{fill:var(--w);stroke:var(--w);stroke-width:1.2;stroke-linejoin:round}.ov .wd.op .hd{fill:#120c08;stroke-width:1.7}.ov .wd.off{opacity:0;visibility:hidden}.ov .wd:hover{z-index:4}.ov .wd:hover svg{transform:scale(1.35);transform-origin:50% 94%}"
                + ".ov .wd.fr::before,.ov .wd.nw::after{content:\"\";position:absolute;left:50%;top:94%;border-radius:50%;border:2px solid var(--w);transform:translate(-50%,-50%);pointer-events:none}.ov .wd.fr::before{width:16px;height:16px;opacity:.75}.ov .wd.nw::after{width:46px;height:46px;animation:scrwr .9s ease-out both}.ov .wd.nw svg{animation:scrwd .45s cubic-bezier(.2,.9,.3,1.25) both}@keyframes scrwd{0%{transform:translateY(-22px) scale(1.7);opacity:0}100%{transform:none;opacity:1}}@keyframes scrwr{0%{transform:translate(-50%,-50%) scale(.15);opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}@media (prefers-reduced-motion:reduce){.ov .wd.nw svg,.ov .wd.nw::after{animation-duration:.01s}}"
                + ".ov .wdc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.ov .wdc select{width:auto;max-width:100%}.ov .wdl{display:flex;flex-wrap:wrap;gap:4px 14px}.ov .wdl span{display:inline-flex;align-items:center;gap:6px}.ov .wdl .wd{position:static;transform:none;flex:none;width:12px;height:15.5px}"
                + ".ov .mapw.tmw{grid-template-columns:minmax(0,clamp(340px,calc(min(100vh,932px) - 420px),580px)) minmax(260px,1fr)}.ov .mapw{isolation:isolate}.ov .mapw.tmw .map>img{will-change:transform}.ov .mapw.tmw .pd{left:0;top:0;will-change:transform}"
                + ".ov .tml{grid-column:1/-1;min-width:0;padding:12px 16px 10px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:#161615;user-select:none;-webkit-user-select:none}.ov .tml .nt{margin-top:6px}"
                + ".ov .tmh{display:flex;align-items:center;gap:10px;min-height:42px;margin-bottom:18px}.ov .tmp{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#f37321;transition:background .15s,transform .15s}.ov .tmp:hover{background:#ff8a3d}.ov .tmp:active{transform:scale(.94)}.ov .tmp svg{width:22px;height:22px;fill:#160c05}.ov .tmp .b,.ov .tmp[aria-pressed=true] .a{display:none}.ov .tmp[aria-pressed=true] .b{display:inline}"
                + ".ov .tmh .mpt{margin:0 0 0 4px;min-width:66px;font-size:26px;line-height:1}.ov .tmd{color:#9a968c;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.ov .tmg{flex:none;min-width:96px;padding-left:12px;border-left:1px solid rgba(255,255,255,.14);color:#c3c8d0;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}.ov .tmg:empty{display:none}.ov .tmg.us{color:#f5a06b}.ov .tev{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#c3c8d0;font-size:13px}.ov .tev b{color:#9a968c;font-weight:600;font-variant-numeric:tabular-nums}.ov .tev.us{color:#f5a06b}"
                + ".ov .tmr{display:flex;gap:8px;margin-left:auto}.ov .tsg{display:flex;border:1px solid rgba(255,255,255,.13);border-radius:10px;overflow:hidden}.ov .tsg button{min-width:42px;height:34px;padding:0 9px;color:#c9c5bb;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}.ov .tsg button+button{border-left:1px solid rgba(255,255,255,.1)}.ov .tsg button:hover{background:rgba(255,255,255,.07);color:#fff}.ov .tsg button[aria-pressed=true]{background:rgba(243,115,33,.2);color:#ffb387}"
                + ".ov .tmt{position:relative;height:104px;cursor:pointer;touch-action:pan-y;border-radius:8px}.ov .tmt:focus-visible{outline:2px solid #f5a06b;outline-offset:5px}.ov .tmt.dg{cursor:grabbing}.ov .tbd{position:absolute;left:0;right:0;top:34px;height:36px;border-radius:7px;background:#2a2a28;overflow:hidden}.ov .tbd svg{position:absolute;inset:0;width:100%;height:100%;opacity:.85}.ov .tgl{position:absolute;top:0;bottom:0;width:1px;background:rgba(255,255,255,.09)}.ov .tmz{position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(255,255,255,.3)}.ov .tfl{position:absolute;inset:0;background:rgba(22,22,21,.66);transform-origin:100% 50%;will-change:transform}"
                + ".ov .tkl,.ov .tob{position:absolute;pointer-events:none;font-style:normal;transition:transform .12s}.ov .tkl{width:3px;height:13px;margin-left:-1.5px;border-radius:2px;background:#c3c8d0;bottom:20px}.ov .tkl.us{background:#f58a45;bottom:auto;top:20px}.ov .tob{width:18px;height:18px;transform:translateX(-50%);border-radius:50%;border:2px solid #aab2bd;background:#1b1b1a;color:#fff;font-size:10px;font-weight:800;line-height:14px;text-align:center;bottom:0}.ov .tob.us{border-color:#f37321;bottom:auto;top:0}.ov .tkl.hot{transform:scale(1.7,1.25)}.ov .tob.hot{transform:translateX(-50%) scale(1.25);z-index:2}"
                + ".ov .tph,.ov .thv{position:absolute;left:0;top:0;bottom:0;width:0;pointer-events:none}.ov .tph{will-change:transform;z-index:3}.ov .tph::before{content:\"\";position:absolute;left:-1px;top:20px;bottom:20px;width:2px;border-radius:2px;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.8)}.ov .tph::after{content:\"\";position:absolute;left:-9px;top:43px;width:18px;height:18px;box-sizing:border-box;border-radius:50%;background:#fff;border:5px solid #f37321;box-shadow:0 2px 8px rgba(0,0,0,.6);transition:transform .15s,box-shadow .15s}.ov .tmt:hover .tph::after{transform:scale(1.15)}.ov .tmt.dg .tph::after{transform:scale(1.25);box-shadow:0 0 0 7px rgba(243,115,33,.25)}.ov .thv::before{content:\"\";position:absolute;left:0;top:28px;bottom:28px;width:1px;background:rgba(255,255,255,.55)}.ov .tbb{position:absolute;left:0;bottom:calc(100% - 3px);z-index:4;padding:4px 9px;border-radius:8px;background:#2b2b29;border:1px solid rgba(255,255,255,.16);color:#fff;font-size:12.5px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.5)}.ov .tbb span{margin-left:6px;color:#d8d4ca;font-weight:600}.ov .thv,.ov .tbb{opacity:0;transition:opacity .12s}.ov .tmt.hv .thv,.ov .tmt.hv .tbb{opacity:1}.ov .tmt.dg .thv{opacity:0}"
                + ".ov .tax{position:relative;height:18px;margin-top:4px;color:#8f8b82;font-size:11.5px;font-variant-numeric:tabular-nums}.ov .tax span{position:absolute;transform:translateX(-50%)}"
                + "@media (max-width:760px){.ov .mapw.tmw{grid-template-columns:minmax(0,1fr)}.ov .mapw.tmw .tml{order:1;padding:10px 12px}.ov .mapw.tmw .mapc{order:2}.ov .tmh{flex-wrap:wrap;gap:8px 10px}.ov .tev{order:5;flex:1 0 100%}.ov .tmr{order:4;width:100%;margin:0}.ov .tsg{flex:1}.ov .tsg button{flex:1;min-width:0;padding:0}.ov .tob{width:16px;height:16px;line-height:12px;font-size:9px}}"
                + ".ov .mapw{display:grid;grid-template-columns:minmax(0,580px) minmax(260px,1fr);gap:18px}.ov .map{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#0d0d0d}.ov .map>img{width:100%;height:100%;display:block;opacity:.75}.ov .kd,.ov .pd{position:absolute;transform:translate(-50%,-50%)}.ov .kd{padding:0 5px;border-radius:8px;font-size:11.5px;font-weight:800;color:#160c05;background:#f58a45;box-shadow:0 0 0 1px rgba(0,0,0,.5)}.ov .kd.op{background:#c3c8d0}.ov .kl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.ov .kl path{stroke-width:1.3;opacity:.8;fill:none}.ov .kl circle{stroke:#160c05;stroke-width:1}.ov .kd:hover{z-index:2}.ov .pd img{display:block;width:26px;height:26px;border-radius:50%;object-fit:cover;border:2px solid #aab2bd}.ov .pd.us img{border-color:#f37321}.ov input[type=range]{accent-color:#f37321;padding:0;border:0;background:none}.ov .pd{transition-property:left,top;transition-timing-function:linear}.ov .pd.dead{opacity:.35;filter:grayscale(1)}.ov .mpt{margin-top:14px;font-size:26px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.ov .mapc input[type=range]{width:100%;min-height:32px}.ov .mpb{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ov .mpb .btn[aria-pressed=true]{border-color:#f37321;color:#f5a06b}.ov .mgp{min-height:18px;color:#e9bd6c}"
                + ".ov .db{display:grid;grid-template-columns:112px minmax(0,1fr) 104px;gap:10px;align-items:center;padding:4px 0}.ov .dbn{min-width:0}.ov .dbb{display:flex;height:14px;border-radius:4px;background:rgba(255,255,255,.05);overflow:hidden}.ov .dbb i{display:block;height:100%}.ov .d0{background:#e8793a}.ov .d1{background:#6f8ff5}.ov .d2{background:#e6e3da}.ov .dbv{white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}.ov .lg{display:flex;gap:14px;margin-top:8px;font-size:12px;color:#9a968c}.ov .lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}.ov .allst{margin-top:14px}.ov .allst .br{border-left:1px solid rgba(255,255,255,.14)}.ov .allst th img{width:22px;height:22px;border-radius:6px}.ov .rul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 26px}.ov .ruo{display:grid;grid-template-columns:112px auto minmax(0,1fr);gap:10px;align-items:center;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05)}.ov .rur{flex-wrap:wrap}.ov .ics img.ru{background:#0f0f0f;border-radius:50%}.ov .rp{align-items:center}.ov .pfs .btn{justify-content:center}.ov .pfs{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;align-items:end;margin-bottom:14px}.ov .pst th button{font-weight:700;color:inherit}.ov .pst th button:hover,.ov .pst th[aria-sort=descending] button,.ov .pst th[aria-sort=ascending] button{color:#f5a06b}.ov .pst tr.on td{background:rgba(243,115,33,.12)}.ov .pone{margin-top:14px}.ov .pt{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.ov .pt div{background:#141413;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:7px 11px}.ov .pt span{display:block;font-size:12px;color:#9a968c}.ov .pt div>b{color:#fff;font-variant-numeric:tabular-nums}.ov .pt div>b span{display:inline;font-size:inherit;color:inherit}.ov .pt .w{color:#5fd068}.ov .pt .l{color:#ef6b6b}"
                + ".ov .mq{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:end;margin-bottom:12px;max-width:760px}.ov .mq.q4{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto minmax(0,1fr) minmax(0,1fr);max-width:1080px}.ov .mv{color:#f5a06b;padding-bottom:9px;font-size:12.5px}.ov .mbx{position:relative;display:block}.ov .mbx>img{position:absolute;left:6px;top:6px;width:24px;height:24px;border-radius:6px;object-fit:cover}.ov .mbx>img+input{padding-left:37px}.ov .mbx input{padding-right:30px;color:#fff}.ov .mx{position:absolute;right:2px;top:2px;width:30px;height:32px;font-size:17px;color:#9a968c}.ov .mx:hover{color:#fff}.ov .mac{position:absolute;z-index:6;left:0;right:0;top:calc(100% + 4px);min-width:170px;max-height:300px;overflow:auto;padding:4px;border-radius:11px;background:#1f1f1e;border:1px solid rgba(255,255,255,.18);box-shadow:0 16px 40px rgba(0,0,0,.6)}.ov .mac button{display:flex;align-items:center;gap:8px;width:100%;padding:5px 8px;border-radius:8px;text-align:left;color:#ece9e1;font-weight:600;font-size:13px}.ov .mac button.hi,.ov .mac button:hover{background:rgba(243,115,33,.2)}.ov .mac img{width:24px;height:24px;border-radius:6px;object-fit:cover}"
                + ".ov h4 .ch{vertical-align:middle}.ov .mcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;margin-bottom:14px}.ov .bd>.card+.card{margin-top:14px}.ov .msc{font-size:19px;margin:0 8px}.ov .mbar{display:inline-block;width:46px;height:6px;border-radius:3px;background:rgba(239,107,107,.35);overflow:hidden;margin-left:6px;vertical-align:2px}.ov .mbar i{display:block;height:100%;background:#5fd068}.ov .mch{display:inline-flex;gap:4px 10px;align-items:center}.ov .mch small{margin-left:-6px}.ov .mgs{display:flex;flex-wrap:wrap;gap:6px}"
                + "@media (max-width:760px){.ov .pn{width:100vw;height:100vh;height:100dvh;border-radius:0;border:0}.ov .hd{flex-wrap:wrap;gap:8px;padding:10px 12px}.ov .tabs{order:3;width:100%;margin:0}.ov .bd{padding:14px 12px 24px}"
                + ".ov .teams{grid-template-columns:1fr}.ov .grid{grid-template-columns:1fr}.ov .hide-s{display:none}.ov .v2,.ov .mapw,.ov .rul{grid-template-columns:minmax(0,1fr)}.ov .mq.q4{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ov .q4 .mv{grid-column:1/-1;padding:0;text-align:center}.ov .pfs.m3{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ov .m3 select{padding:7px 5px}.ov .m3 .btn{padding:8px 4px;justify-content:center}.ov .db{grid-template-columns:104px minmax(0,1fr) 92px;gap:7px}.ov .ruo{grid-template-columns:104px auto minmax(0,1fr);gap:7px}.ov .snav{top:-14px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.ov .snav button{flex:none}.ov .gh .vs{font-size:20px}.ov .tl{grid-template-columns:40px 48px minmax(0,1fr);gap:6px}.ov .tl .who{display:none}.ov .bl{grid-template-columns:minmax(0,1fr);gap:5px}.ov .tb{grid-template-columns:52px 1fr 66px 1fr 52px;gap:6px}.ov .dc{padding:5px 6px;gap:6px}.ov .km>div{grid-template-columns:40px 84px 1fr}.ov input,.ov select,.ov textarea{font-size:16px}}";

            /* 밴픽 시뮬레이터(허브 자료실) 저장 통로 — 표 plan1_docs 하나만, 정해진 네 동작만. 내용은 이 파일이 읽거나 남기지 않는다.
               save(doc, rev): rev 0 = 새로 · 그 밖 = 그 판일 때만 고침 → 고친 줄, 그새 바뀌었거나 이미 있으면 null */
            function planBridge(rest, me) {
                const T = "plan1_docs", ok = (id) => /^[A-Za-z0-9-]{1,40}$/.test(String(id)), J = { "Content-Type": "application/json" };
                const pick = (d) => ({ parent: d.parent || null, ord: +d.ord || 0, data: d.data, deleted: !!d.deleted });
                return Object.freeze({ me: me || "",
                    list: async (since) => { const out = [], q = since ? "&updated_at=gte." + encodeURIComponent(since) : ""; for (let o = 0; o < 20000; o += 500) { const r = (await rest(T + "?select=*&order=updated_at.asc,id.asc&limit=500&offset=" + o + q)) || []; out.push(...r); if (r.length < 500) break; } return out; },
                    names: () => rest("rpc/plan1_names", { method: "POST", headers: J, body: "{}" }),   // 22호: 밴픽을 고친 사람의 명단 이름 [{email, name}] — 서버 창구가 없으면 오류(화면은 아이디 그대로)
                    get: async (id) => { if (!ok(id)) return null; const r = await rest(T + "?select=*&id=eq." + id); return (r && r[0]) || null; },
                    save: async (d, rev) => {
                        if (!d || !ok(d.id)) throw new Error("이름표가 맞지 않습니다");
                        const r = rev > 0 ? await rest(T + "?id=eq." + d.id + "&rev=eq." + (+rev), { method: "PATCH", headers: Object.assign({ Prefer: "return=representation" }, J), body: JSON.stringify(pick(d)) })
                            : await rest(T + "?on_conflict=id", { method: "POST", headers: Object.assign({ Prefer: "resolution=ignore-duplicates,return=representation" }, J), body: JSON.stringify(Object.assign({ id: d.id, kind: d.kind }, pick(d))) });
                        return (r && r[0]) || null;
                    } });
            }
            function scrimInit() {
                if (!(ST && (ST.tier === "team1" || ST.tier === "both" || ST.tier === "admin"))) return;
                if (/^\/2026(\/|$)/.test(location.pathname)) return;   // 2026 보관판에는 통로를 두지 않는다
                window.HLEGATE = { scrim: { open: (o) => { scrOpen(o); }, canWrite: () => scrCanWrite() }, plan: planBridge(rest, S.email || "") };
                const fire = () => { try { window.dispatchEvent(new CustomEvent("hle-scrim-ready")); } catch (e) {} };
                fire(); window.addEventListener("load", fire, { once: true });
            }
            async function scrChamps() {
                if (SCR.champs) return SCR.champs;
                try {
                    const vs = await (await fetch("https://ddragon.leagueoflegends.com/api/versions.json")).json();
                    SCR.ddv = vs[0];
                    const d = (await (await fetch("https://ddragon.leagueoflegends.com/cdn/" + SCR.ddv + "/data/ko_KR/champion.json")).json()).data;
                    SCR.champs = Object.values(d).map((c) => ({ id: c.id, nm: c.name, key: c.key })).sort((a, b) => a.nm.localeCompare(b.nm, "ko"));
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
                if (SCR.rows && !force) return SCR.rows; SCR.ps = null;
                const ord = "&order=played_on.desc,set_no.desc.nullslast,id.desc&limit=3000";   // 12/28: 자세한 기록(detail)은 상세 화면에서만 받는다
                try { SCR.rows = (await rest("scrim1_games?select=" + encodeURIComponent("id,played_on,opp,set_no,patch,side,result,dur_min,our_picks,opp_picks,our_bans,opp_bans,tags,shots,note,entered_by,updated_at,gid:detail->grid->>id,st:detail->grid->>start,sum:detail->sum") + ord)) || []; }
                catch (e) { SCR.rows = (await rest("scrim1_games?select=*" + ord)) || []; SCR.rows.forEach((r) => { const d = r.detail || {}; r.gid = d.grid && d.grid.id; r.st = d.grid && d.grid.start; r.sum = d.sum; }); }
                return scrSetSort(SCR.rows);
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
                    + '<div class="tabs" role="tablist"><button role="tab" data-t="list">전체 기록</button><button role="tab" data-t="mu">매치업</button><button role="tab" data-t="stat">선수 지표</button>' + (scrCanWrite() ? '<button role="tab" data-t="write">기록하기</button>' : "") + "</div>"
                    + '<button class="x" aria-label="닫기" title="닫기 (Esc)">×</button></div><div class="bd"></div></div>';
                R.appendChild(ov); document.body.appendChild(host);
                ov.querySelector(".sb").addEventListener("click", scrClose);
                ov.querySelector(".x").addEventListener("click", scrClose);
                ov.querySelector(".tabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-t]"); if (b) scrTab(b.dataset.t); });
                host.addEventListener("keydown", scrKey);
                ["pointerdown", "keydown", "input"].forEach((n) => host.addEventListener(n, () => { SCR_LV.act = Date.now(); }, true));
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
                let t = (opt && opt.tab) || "list"; if (t === "summary" || (t === "write" && !scrCanWrite())) t = "list";
                if (t === "write") SCR.form = null;
                scrLiveOn(true);
                await scrTab(t);
            }
            function scrClose() {
                const ov = $scr(); if (!ov || ov.hidden) return;
                scrPickClose();
                ov.hidden = true; scrLiveOn(false); document.documentElement.classList.remove("hle-scrim-open");
                SCR.urls.forEach((u) => URL.revokeObjectURL(u)); SCR.urls = [];
                const p = SCR.prev; SCR.prev = null;
                try { if (p && p.isConnected && p.focus) p.focus(); } catch (e) {}
            }
            async function scrTab(t, keepView) {
                const ov = scrR(); SCR.tab = t; if (!keepView) { SCR.view = null; SCR.from = null; }
                ov.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t ? "true" : "false"));
                const bd = ov.querySelector(".bd"); bd.innerHTML = '<div class="empty">불러오는 중…</div>';
                try { await Promise.all([scrChamps(), scrLoad()]); }
                catch (e) { bd.innerHTML = '<div class="empty"><b class="err">기록을 불러오지 못했습니다.</b>' + esc(e.message || e) + '<br><br><button class="btn" data-a="retry">다시 시도</button></div>'; bd.querySelector("[data-a=retry]").onclick = () => { SCR.rows = null; scrTab(t); }; return; }
                if (t === "stat") await scrStat(bd);
                else if (t === "mu") await scrMu(bd);
                else if (t === "list") { if (SCR.view) scrDetail(bd, SCR.view); else scrList(bd); }
                else scrWrite(bd);
                scrFixImgs(bd);
                bd.scrollTop = 0;
                const first = t === "write" ? bd.querySelector("input,select,textarea") : ov.querySelector(".hd");
                try { (first || ov.querySelector(".hd")).focus({ preventScroll: true }); } catch (e) {}
            }

            /* 전체 기록 */
            function scrList(bd) {
                const q = SCR.filt.q.trim().toLowerCase();
                let rows = SCR.rows;
                // 12/18(Cowork): 전체 기록 찾기도 낱자 · 초성으로 — 글자가 완성되기 전(탐ㅋ)에도 찾고, 초성(ㅌㅋ)은 상대 · 태그 · 챔피언 이름에서만 찾는다(메모는 글자 · 낱자만)
                const qn = q.replace(/\s/g, ""), qj = qn ? scrJamo(qn) : "", qc = /^[ㄱ-ㅎ]+$/.test(qn) ? qn : "";
                const hitV = (v, cho) => { if (!v) return false; const s = String(v).toLowerCase(); if (s.includes(q)) return true; const n = s.replace(/\s/g, ""); return !!qn && (n.includes(qn) || scrJamo(n).includes(qj) || (!!cho && !!qc && scrCho(n).includes(qc))); };
                if (q) rows = rows.filter((r) => [r.patch, r.note].some((v) => hitV(v, false)) || [r.opp, ...(r.tags || []), ...[].concat(r.our_picks, r.opp_picks).filter(Boolean).flatMap((c) => [c, scrNm(c)])].some((v) => hitV(v, true)));
                let h = '<div class="row" style="margin-bottom:12px"><input type="search" data-a="q" placeholder="" aria-label="기록 찾기" value="' + esc(SCR.filt.q) + '" style="max-width:360px"><span class="mut">' + rows.length + "세트</span>"
                    + (scrCanWrite() ? '<button class="btn pri" data-a="new" style="margin-left:auto">＋ 기록하기</button>' : "") + "</div>";
                if (!SCR.rows.length) h += '<div class="empty"><b>아직 기록이 없습니다.</b></div>';
                else h += '<div class="card" style="padding:4px 6px;overflow-x:auto"><table><thead><tr><th>날짜</th><th>상대</th><th class="n">세트</th><th class="hide-s">패치</th><th>진영</th><th>결과</th><th class="n hide-s">시간</th><th>HLE 픽</th><th class="hide-s">상대 픽</th><th class="hide-s">태그</th><th class="n hide-s">사진</th></tr></thead><tbody>'
                    + rows.map((r) => '<tr class="go" tabindex="0" data-id="' + r.id + '"><td style="white-space:nowrap">' + esc(r.played_on.slice(5).replace("-", "/")) + "</td><td>" + esc(r.opp) + '</td><td class="n">' + (r.set_no || "") + '</td><td class="hide-s">' + esc(r.patch || "") + "</td><td>" + (r.side ? '<span class="side ' + r.side + '">' + (r.side === "blue" ? "블루" : "레드") + "</span>" : "") + "</td>"
                        + '<td class="' + (r.result === "W" ? "w" : "l") + '">' + (r.result === "W" ? "승" : "패") + '</td><td class="n hide-s">' + (r.sum && r.sum.dur ? scrMS(r.sum.dur) : r.dur_min ? r.dur_min + "분" : "") + '</td><td><span class="ics">' + (r.our_picks || []).map((c) => scrImg(c)).join("") + '</span></td><td class="hide-s"><span class="ics">' + (r.opp_picks || []).map((c) => scrImg(c)).join("") + "</span></td>"
                        + '<td class="hide-s">' + (r.tags || []).map((t) => '<span class="tag">' + esc(t) + "</span>").join("") + '</td><td class="n hide-s mut">' + ((r.shots || []).length || "") + "</td></tr>").join("") + "</tbody></table></div>";
                bd.innerHTML = h;
                const qi = bd.querySelector("[data-a=q]");
                qi.addEventListener("input", () => { SCR.filt.q = qi.value; const pos = qi.selectionStart; scrList(bd); scrFixImgs(bd); const n = bd.querySelector("[data-a=q]"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
                const nb = bd.querySelector("[data-a=new]"); if (nb) nb.onclick = () => { SCR.form = null; scrTab("write"); };
                const go = (tr) => { SCR.view = +tr.dataset.id; SCR.mapm = null; SCR.from = null; scrDetail(bd, SCR.view); scrFixImgs(bd); bd.scrollTop = 0; };
                bd.querySelectorAll("tr.go").forEach((tr) => { tr.addEventListener("click", () => go(tr)); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") go(tr); }); });
            }
            async function scrShotUrl(path) {
                const r = await api("/storage/v1/object/authenticated/" + SCR_BUCKET + "/" + path.split("/").map(encodeURIComponent).join("/"));
                if (!r.ok) throw new Error("HTTP " + r.status);
                const u = URL.createObjectURL(await r.blob()); SCR.urls.push(u); return u;
            }
            function scrBig(src) { const ov = scrR(), b = document.createElement("div"); b.className = "big"; b.innerHTML = '<img alt="스크린샷 크게 보기">'; b.querySelector("img").src = src; b.addEventListener("click", () => b.remove()); ov.querySelector(".pn").appendChild(b); }
            async function scrFull(r) {   // 상세 · 고치기에 쓸 자세한 기록
                if (r.detail === undefined) { const x = await rest("scrim1_games?select=detail&id=eq." + r.id); r.detail = (x && x[0] && x[0].detail) || null; }
                return r;
            }
            async function scrDetail(bd, id) {
                const r = SCR.rows.find((x) => x.id === id); if (!r) { SCR.view = null; scrList(bd); return; }
                let g = null, bad = "";
                bd.innerHTML = '<div class="empty">불러오는 중…</div>';
                try { await Promise.all([scrFull(r), scrItems(), scrRunes()]); if (r.detail && r.detail.src === "grid" && r.detail.z) g = await scrUnz(r.detail.z); }
                catch (e) { if (r.detail === undefined) { bd.innerHTML = '<div class="empty"><b class="err">자세한 기록을 불러오지 못했습니다.</b>' + esc(e.message || e) + '<br><br><button class="btn" data-a="back">← 목록</button></div>'; bd.querySelector("[data-a=back]").onclick = () => { SCR.view = null; scrList(bd); scrFixImgs(bd); }; return; } bad = "자세한 기록을 펼치지 못했습니다(" + (e.message || e) + ")"; }
                if (SCR.view !== id || SCR.tab !== "list") return;
                const sm = (r.detail && r.detail.sum) || {}, C = g ? Object.assign(scrCtx(g, r), { w: bd.clientWidth - 40 }) : null;
                const team = (title, picks, bans, side) => '<div class="card"><h4>' + title + (side ? ' <span class="side ' + side + '">' + (side === "blue" ? "블루" : "레드") + "</span>" : "") + "</h4>"
                    + '<div class="slots">' + SCR_POS.map((p, i) => '<div class="slot' + (picks[i] ? " on" : "") + '">' + (picks[i] ? scrImg(picks[i]) + esc(scrNm(picks[i])) : "") + '<span class="mut">' + p + "</span></div>").join("") + "</div>"
                    + '<div style="margin-top:10px" class="mut">밴 <span class="ics">' + (bans || []).map((c) => scrImg(c)).join("") + "</span>" + ((bans || []).length ? "" : " 없음") + "</div></div>";
                const other = r.side === "blue" ? "red" : r.side === "red" ? "blue" : "", ser = SCR.rows.filter((x) => x.played_on === r.played_on && x.opp === r.opp).sort((a, b) => (a.set_no || 99) - (b.set_no || 99) || a.id - b.id);
                const chip = [r.side ? '<span class="side ' + r.side + '">HLE ' + (r.side === "blue" ? "블루" : "레드") + "</span>" : "", sm.fp === true ? "선픽" : sm.fp === false ? "후픽" : "", g ? scrMS(g.wd || g.dur) : r.dur_min ? r.dur_min + "분" : "", r.patch ? "패치 " + esc(r.patch) : "", sm.t ? sm.t + " 시작" : ""].filter(Boolean).map((x) => (x[0] === "<" ? x : '<span class="tag">' + x + "</span>")).join("");
                let h = '<div class="row" style="margin-bottom:10px"><button class="btn" data-a="back">← ' + (SCR.from ? (SCR.from[0] === "mu" ? "매치업" : "선수 지표") : "목록") + '</button>' + (scrMine(r) ? '<span style="margin-left:auto" class="row"><button class="btn" data-a="edit">수정</button><button class="btn del" data-a="del">삭제</button></span>' : "") + "</div>"
                    + '<div class="mut">' + esc(r.played_on) + (r.set_no ? " · " + r.set_no + "세트" : "") + '</div><div class="gh"><b class="vs">HLE <small>vs</small> ' + esc(r.opp) + '</b><span class="res ' + (r.result === "W" ? "w" : "l") + '">' + (r.result === "W" ? "승리" : "패배") + "</span>" + (g ? '<span class="mut">킬 ' + C.A.k + " : " + C.B.k + " · 골드 " + scrK(C.A.gold) + " : " + scrK(C.B.gold) + "</span>" : "") + '</div><div class="row" style="gap:6px">' + chip + "</div>";
                if (ser.length > 1) h += '<div class="row serb"><span class="mut">같은 날 ' + ser.filter((x) => x.result === "W").length + " : " + ser.filter((x) => x.result !== "W").length + "</span>" + ser.map((x, i) => '<button type="button" class="sg ' + (x.result === "W" ? "W" : "L") + '" data-see="' + x.id + '"' + (x.id === r.id ? ' aria-current="true"' : "") + ">" + (x.set_no || i + 1) + "</button>").join("") + "</div>";
                if (bad) h += '<div class="warn">' + esc(bad) + "</div>";
                const old = r.detail && !g && (r.detail.teams || []).length, S = g ? SCR_SEC.map(([k, n, f]) => [k, n, f(C)]) : [["pk", "픽 · 밴", '<div class="teams" style="margin:0">' + team("HLE", r.our_picks || [], r.our_bans, r.side) + team(esc(r.opp), r.opp_picks || [], r.opp_bans, other) + "</div>"]].concat(old ? [["sb", "점수판 기록", scrDetTable(r.detail, r.detail.our_team, r.opp)]] : []);
                if ((r.shots || []).length) S.push(["sh", "스크린샷 " + r.shots.length + "장", '<div class="shots">' + r.shots.map((p, i) => '<div class="shot" data-i="' + i + '"><div class="mut" style="padding:40px 0;text-align:center">불러오는 중…</div></div>').join("") + "</div>"]);
                if ((r.tags || []).length || r.note) S.push(["memo", "메모", (r.tags || []).map((t) => '<span class="tag">' + esc(t) + "</span>").join("") + (r.note ? '<div style="white-space:pre-wrap;margin-top:6px">' + esc(r.note) + "</div>" : "")]);
                h += scrNav(S) + S.map((x) => scrSec(...x)).join("");
                if (g && (g.warn || []).length) h += g.warn.map((w) => '<div class="warn">' + esc(w) + "</div>").join("");
                h += '<div class="mut" style="margin-top:12px;font-size:12px">기록 ' + esc(idOf(r.entered_by)) + " · " + esc(new Date(r.updated_at).toLocaleString("ko-KR")) + "</div>";
                bd.innerHTML = h; scrImgs(bd); scrSecBind(bd, C, r);
                bd.querySelector("[data-a=back]").onclick = async () => { const f = SCR.from; SCR.view = null; if (f) { await scrTab(f[0]); bd.scrollTop = f[1]; return; } scrList(bd); scrFixImgs(bd); };
                const eb = bd.querySelector("[data-a=edit]"); if (eb) eb.onclick = () => { SCR.form = scrFormFrom(r); scrTab("write"); };
                const db = bd.querySelector("[data-a=del]"); if (db) db.onclick = () => scrDelete(r);
                (r.shots || []).forEach((p, i) => scrShotUrl(p).then((u) => { const el = bd.querySelector('.shot[data-i="' + i + '"]'); if (!el) return; el.innerHTML = '<img alt="스크린샷 ' + (i + 1) + '">'; el.querySelector("img").src = u; el.querySelector("img").onclick = () => scrBig(u); },
                    () => { const el = bd.querySelector('.shot[data-i="' + i + '"]'); if (el) el.innerHTML = '<div class="err" style="padding:40px 8px;text-align:center">못 불러옴</div>'; }));
                try { bd.querySelector("[data-a=back]").focus({ preventScroll: true }); } catch (e) {}
            }
            async function scrDelete(r) {
                if (!confirm(r.played_on + " " + r.opp + (r.set_no ? " " + r.set_no + "세트" : "") + " 기록을 삭제할까요?\n되돌릴 수 없습니다.")) return;
                try {
                    const del = await rest("scrim1_games?id=eq." + r.id, { method: "DELETE", headers: { Prefer: "return=representation" } });
                    if (!del || !del.length) throw new Error("삭제 권한이 없습니다");
                    if ((r.shots || []).length) await api("/storage/v1/object/" + SCR_BUCKET, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: r.shots }) }).catch(() => {});
                    logEvent("스크림 기록 삭제", r.played_on + " " + r.opp + (r.set_no ? " " + r.set_no : ""));
                    SCR.rows = SCR.rows.filter((x) => x.id !== r.id); if (SCR.ps) SCR.ps = SCR.ps.filter((p) => p.game_id !== r.id); SCR.view = null;
                    window.dispatchEvent(new CustomEvent("hle-scrim-change"));
                    await scrTab("list"); scrToast("삭제했습니다");
                } catch (e) { alert("삭제하지 못했습니다: " + (e.message || e)); }
            }

            /* 기록하기 */
            function scrFormFrom(r) {
                const five = (a) => Array.from({ length: 5 }, (_, i) => (a || [])[i] || "");
                return { id: r ? r.id : null, played_on: r ? r.played_on : scrToday(), opp: r ? r.opp : "", set_no: r ? r.set_no || "" : 1, patch: r ? r.patch || "" : scrPatchGuess(), side: r ? r.side || "" : "", result: r ? r.result : "", dur_min: r ? r.dur_min || "" : "",
                    our_picks: five(r && r.our_picks), opp_picks: five(r && r.opp_picks), our_bans: five(r && r.our_bans), opp_bans: five(r && r.opp_bans),
                    tags: r ? (r.tags || []).join(", ") : "", note: r ? r.note || "" : "", shots: r ? (r.shots || []).slice() : [], detail: r && r.detail ? JSON.parse(JSON.stringify(r.detail)) : null };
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
                const gridCard = F.id ? "" : '<div class="card" style="margin-bottom:14px"><h4>GRID 파일로 기록</h4><div class="drop" tabindex="0" data-a="drop">경기마다 <b>events_…_grid.jsonl.zip</b> 과 <b>end_state_summary_riot_….json</b> 두 파일을 여기에 끌어 놓으세요 · 와드 자리는 <b>end_state_details_riot_….json</b> 도 함께 · 여러 경기를 한꺼번에 넣어도 됩니다<div style="margin-top:10px"><button type="button" class="btn pri" data-a="file">파일 고르기</button></div><input type="file" accept=".zip,.jsonl,.json" multiple hidden data-a="fi"></div><div data-a="gridbox"></div></div>';
                let h = gridCard + (F.id ? "" : '<details class="card gman"' + (SCR.man ? " open" : "") + '><summary>파일이 없는 경기 직접 적기</summary><div style="margin-top:14px">') + (F.id ? '<div class="row" style="margin-bottom:12px"><b style="color:#f5c7a6">기록 수정 중</b><span class="mut">' + esc(F.played_on) + " · " + esc(F.opp) + "</span></div>" : "")
                    + '<div class="fg"><label class="f">날짜<input type="date" data-k="played_on" value="' + esc(F.played_on) + '" required></label>'
                    + '<label class="f">상대<input data-k="opp" list="hle-scrim-opps" value="' + esc(F.opp) + '" maxlength="40" placeholder="팀 이름" required></label>'
                    + '<label class="f">세트<input type="number" data-k="set_no" min="1" max="9" value="' + esc(F.set_no) + '"></label>'
                    + '<label class="f">패치<input data-k="patch" value="' + esc(F.patch) + '" placeholder="26.24" maxlength="5"></label>'
                    + '<label class="f">시간(분)<input type="number" data-k="dur_min" min="5" max="90" value="' + esc(F.dur_min) + '"></label></div>'
                    + '<datalist id="hle-scrim-opps">' + opps.map((o) => '<option value="' + esc(o) + '">').join("") + "</datalist>"
                    + '<div class="fg"><div class="f" style="display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#9a968c">HLE 진영' + seg("side", [["blue", "블루"], ["red", "레드"]]) + "</div>"
                    + '<div style="display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#9a968c">결과' + seg("result", [["W", "승"], ["L", "패"]]) + "</div></div>"
                    + '<div class="teams"><div class="card"><h4>HLE 픽</h4>' + slots("our_picks") + '<h4 style="margin-top:12px">HLE 밴</h4>' + slots("our_bans", 1) + "</div>"
                    + '<div class="card"><h4>상대 픽</h4>' + slots("opp_picks") + '<h4 style="margin-top:12px">상대 밴</h4>' + slots("opp_bans", 1) + "</div></div>"
                    + '<div class="fg" style="grid-template-columns:1fr"><label class="f">태그 (쉼표로 나눔)<input data-k="tags" value="' + esc(F.tags) + '" placeholder="예: 초반 교전, 바텀 다이브, 시험 조합"></label>'
                    + (tagsAll.length ? '<div class="row" style="gap:4px">' + tagsAll.map((t) => '<button type="button" class="tag" data-tag="' + esc(t) + '">+ ' + esc(t) + "</button>").join("") + "</div>" : "")
                    + '<label class="f">메모<textarea data-k="note" maxlength="4000" placeholder="잘된 점 · 고칠 점 · 상대 특징">' + esc(F.note) + "</textarea></label></div>"
                    + '<div class="row" style="margin-top:6px"><button type="button" class="btn pri" data-a="save">' + (F.id ? "수정 저장" : "저장") + '</button>' + (F.id ? '<button type="button" class="btn" data-a="cancel">수정 그만두기</button>' : '<button type="button" class="btn" data-a="reset">비우기</button>') + '<span class="mut" data-a="msg"></span></div>' + (F.id ? "" : "</div></details>");
                bd.innerHTML = h;
                bd.querySelectorAll("[data-k]").forEach((el) => { if (el.tagName === "BUTTON") return; el.addEventListener("input", () => { F[el.dataset.k] = el.value; }); });
                bd.querySelectorAll("[data-seg]").forEach((b) => b.addEventListener("click", () => { F[b.dataset.seg] = F[b.dataset.seg] === b.dataset.v ? "" : b.dataset.v; bd.querySelectorAll('[data-seg="' + b.dataset.seg + '"]').forEach((x) => x.setAttribute("aria-pressed", String(F[x.dataset.seg] === x.dataset.v))); }));
                bd.querySelectorAll("button.slot").forEach((b) => b.addEventListener("click", () => scrPickOpen(b)));
                bd.querySelectorAll("[data-tag]").forEach((b) => b.addEventListener("click", () => { const cur = F.tags.split(",").map((s) => s.trim()).filter(Boolean); if (!cur.includes(b.dataset.tag)) cur.push(b.dataset.tag); F.tags = cur.join(", "); bd.querySelector('[data-k="tags"]').value = F.tags; }));
                const fi = bd.querySelector("[data-a=fi]");
                if (fi) {
                    bd.querySelector("[data-a=file]").addEventListener("click", (e) => { e.stopPropagation(); fi.click(); });
                    fi.addEventListener("change", () => { const l = [...fi.files]; fi.value = ""; if (l.length) scrGridFiles(l); });
                    const dz = bd.querySelector("[data-a=drop]");
                    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("on"); });
                    dz.addEventListener("dragleave", () => dz.classList.remove("on"));
                    dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("on"); const l = [...(e.dataTransfer.files || [])]; if (l.length) scrGridFiles(l); });
                    bd.querySelector("details.gman").addEventListener("toggle", (e) => { SCR.man = e.target.open; });
                    scrGridDraw();
                }
                bd.querySelector("[data-a=save]").addEventListener("click", () => scrSave(bd));
                const rs = bd.querySelector("[data-a=reset]"); if (rs) rs.addEventListener("click", () => { if (confirm("입력한 내용을 비울까요?")) { SCR.form = null; scrWrite(bd); scrFixImgs(bd); } });
                const cc = bd.querySelector("[data-a=cancel]"); if (cc) cc.addEventListener("click", () => { const id = F.id; SCR.form = null; SCR.view = id; scrTab("list", true); });
            }
            const SCR_OBJ = { tower: "포탑", inhibitor: "억제기", baron: "바론", dragon: "드래곤", herald: "전령", grub: "유충", atakhan: "아타칸", other: "기타" };
            const scrB64 = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).replace(/^data:[^,]*,/, "")); fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); });
            function scrDetTable(d, ourNo, oppName) {
                const row = (p) => '<tr><td><span class="ics" style="vertical-align:middle;margin-right:6px">' + (p.champion ? scrImg(p.champion) : "") + "</span>" + esc(p.champion ? scrNm(p.champion) : "?") + "</td><td>" + esc(p.name || "") + '</td><td class="n">' + [p.kills, p.deaths, p.assists].map((x) => (x >= 0 ? x : "?")).join(" / ") + '</td><td class="n">' + (p.cs >= 0 ? p.cs : "?") + '</td><td class="n">' + (p.gold >= 0 ? p.gold.toLocaleString("ko-KR") : "?") + "</td></tr>";
                return (d.teams || []).slice().sort((a, b) => (a.no === ourNo ? -1 : b.no === ourNo ? 1 : 0)).map((t) => {
                    const ob = (t.objectives || []).filter((o) => o.count >= 0).map((o) => esc(SCR_OBJ[o.kind] || o.kind) + " " + o.count).join(" · ");
                    return '<div style="margin-top:10px"><div class="row" style="gap:8px;margin-bottom:4px"><b>' + (t.no === ourNo ? "HLE" : esc(oppName || "상대")) + '</b><span class="side ' + (t.no === 1 ? "blue" : "red") + '">' + t.no + "번 팀 · " + (t.no === 1 ? "블루" : "레드") + "</span>"
                        + '<span class="mut">' + [t.kills, t.deaths, t.assists].map((x) => (x >= 0 ? x : "?")).join(" / ") + (t.gold >= 0 ? " · 골드 " + t.gold.toLocaleString("ko-KR") : "") + (ob ? " · " + ob : "") + "</span></div>"
                        + '<div style="overflow-x:auto"><table><thead><tr><th>챔피언</th><th>선수</th><th class="n">K / D / A</th><th class="n">CS</th><th class="n">골드</th></tr></thead><tbody>' + (t.players || []).map(row).join("") + "</tbody></table></div></div>";
                }).join("");
            }
            /* ── 세트 번호 = 시작 시각 순서(16호 · 12/30 사용자 「업로드 순서가 아니라 시작 시간 순서로 — 세트 기록이 한 번씩 늦게 올라올 때가 있음」) ──
               같은 날 · 같은 상대의 파일 경기를 시작 시각으로 세우고, 그 경기들이 가진 번호를 작은 것부터 다시 나눈다(손으로 2 · 3 으로 적어 둔 날은 2 · 3 그대로).
               시각을 모르는 손 기록은 적힌 번호를 지킨다. */
            function scrSetSort(rows) {
                const M = {}; rows.forEach((r) => { if (r.set0 === undefined) r.set0 = r.set_no; const k = r.played_on + "|" + r.opp; (M[k] = M[k] || []).push(r); });
                Object.values(M).forEach((G) => {
                    const T = G.filter((r) => r.st && Date.parse(r.st)).sort((a, b) => Date.parse(a.st) - Date.parse(b.st) || a.id - b.id); if (!T.length) return;
                    const own = new Set(G.filter((r) => !T.includes(r)).map((r) => r.set_no).filter(Boolean)), N = T.map((r) => r.set_no).filter(Boolean).sort((a, b) => a - b); let p = 0;
                    T.forEach((r, i) => { let n = Math.max(N[i] || 0, p + 1); while (own.has(n)) n++; p = n; r.set_no = n <= 9 ? n : null; });
                });
                return rows.sort((a, b) => (b.played_on || "").localeCompare(a.played_on || "") || (b.set_no || 0) - (a.set_no || 0) || b.id - a.id);
            }
            /* 서버에 적힌 번호도 맞춤: 기록을 고칠 수 있는 계정이 열었을 때, 번호가 달라진 경기만 · 그 사이 누가 고쳤으면 건드리지 않음 */
            const SCR_SH = { on: false, seen: new Set() };
            async function scrSetHeal() {
                if (SCR_SH.on || !SCR.rows || SCR.saving || SCR_LH.on) return; const L = SCR.rows.filter((r) => r.set_no !== r.set0 && r.set0 !== undefined && scrMine(r) && !SCR_SH.seen.has(r.id + ":" + r.set_no + ":" + r.updated_at)); if (!L.length) return; SCR_SH.on = true;
                try { for (const r of L) { if (SCR.saving) break; SCR_SH.seen.add(r.id + ":" + r.set_no + ":" + r.updated_at);
                    try { const x = await rest("scrim1_games?id=eq." + r.id + "&updated_at=eq." + encodeURIComponent(r.updated_at), { method: "PATCH", headers: { "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify({ set_no: r.set_no }) }); if (x && x[0]) { r.set0 = x[0].set_no; r.updated_at = x[0].updated_at; } } catch (e) { if (e.status === 401 || e.status === 403) break; } } }
                finally { SCR_SH.on = false; }
            }
            /* ── 라인 정하기(15호 · 12/29 사용자 「플레이어 포지션이 이상하게 나와」) ──
               전에는 초반 자리만 보고 정해서, 바텀 둘이 탑으로 가는 판(라인 바꾸기)에서 탑과 원딜이 뒤집혔다.
               ① Riot 요약에 적힌 배정 라인 → ② HLE 선수 이름 → ③ 라인 임무 보상 → ④ 초반 자리 + 서포터와 붙어 다닌 사람 */
            const SCR_HL = { kiin: 0, canyon: 1, zeka: 2, gumayusi: 3, career: 4 }, SCR_RL = { TOP: 0, JUNGLE: 1, MIDDLE: 2, BOTTOM: 3, UTILITY: 4 }, SCR_QL = { 1200: 0, 1220: 0, 1221: 0, 1222: 0, 1204: 1, 1205: 1, 1209: 1, 1210: 1, 1211: 1, 1201: 2, 1206: 2, 1202: 3, 1207: 3, 1203: 4, 1208: 4 };
            const scrPerm = (v) => v.length === 5 && v.slice().sort().join("") === "01234";
            function scrLaneOf(g, off) {   // 한 팀 다섯 명의 라인
                const P = g.players.slice(off, off + 5), nm = P.map((p) => SCR_HL[String(p.n || "").trim().split(/\s+/).pop().toLowerCase()]), ln = scrPerm(nm) ? nm : P.map((p) => p.l);
                if (ln !== nm) {   // 탑으로 놓인 사람이 원딜로 놓인 사람보다 서포터와 훨씬 자주 붙어 있었으면 둘을 바꾼다(진짜 탑은 0~5% · 원딜은 16% 이상이었다)
                    const at = (l) => ln.indexOf(l), near = (i) => { let n = 0, k = 0; (g.pt || []).forEach((t, j) => { if (t < 100 || t > 420) return; const r = g.pos[j], a = r && r[off + i], b = r && r[off + at(4)]; if (!a || !b) return; n++; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 50) k++; }); return n > 15 ? k / n : 0; };
                    const nt = near(at(0)), nb = near(at(3)); if (nt - nb > 0.1 && nt > nb * 3) { const t = at(0), b = at(3); ln[t] = 3; ln[b] = 0; }
                }
                const qs = P.map((p) => { const m = /^(?:.*\()?(Top|Mid|Bot|Jungle|Support)\w*(?: Lane)? Quest Reward/.exec(p.q || ""); if (m) return { Top: 0, Jungle: 1, Mid: 2, Bot: 3, Support: 4 }[m[1]]; return (p.it || []).map((v) => SCR_QL[v]).find((v) => v !== undefined); }), got = qs.filter((v) => v !== undefined);
                if (new Set(got).size === got.length) qs.forEach((l, i) => { if (l === undefined || ln[i] === l) return; ln[ln.indexOf(l)] = ln[i]; ln[i] = l; });
                return ln;
            }
            function scrRelane(g, ln) {   // 선수 열 명의 라인을 바꾸고, 선수 차례에 매인 모든 칸을 함께 옮긴다
                if (!scrPerm(ln.slice(0, 5)) || !scrPerm(ln.slice(5))) return false; const to = ln.map((l, i) => (i < 5 ? 0 : 5) + l); g.players.forEach((p, i) => { p.l = ln[i]; }); if (to.every((v, i) => v === i)) return false;
                const A = (v) => { if (!Array.isArray(v) || v.length !== 10) return v; const r = Array(10); v.forEach((x, i) => { r[to[i]] = x; }); return r; }, I = (v) => (typeof v === "number" && v >= 0 && v < 10 ? to[v] : v), C = (L, ...k) => (L || []).forEach((x) => k.forEach((i) => { x[i] = I(x[i]); }));
                g.players = A(g.players); Object.values(g.at || {}).forEach((x) => { x.g = A(x.g); }); ["pg", "pos"].forEach((k) => { if (g[k]) g[k] = g[k].map(A); }); (g.snap || []).forEach((x) => { x[1] = A(x[1]); });
                C(g.obj, 3); C(g.kills, 2, 3); (g.kills || []).forEach((x) => { x[4] = (x[4] || []).map(I); }); const l = g.log || {}; C(l.it, 1); C(l.lv, 1); C(l.ab, 1); C(l.mk, 1); C(l.ef, 1); C(l.pl, 2); C(l.sc, 2); if (g.vw) for (let i = 1; i < g.vw.length; i += 7) g.vw[i] = I(g.vw[i]);
                if (g.rt) { ["st", "ch"].forEach((a) => Object.keys(g.rt[a] || {}).forEach((k) => { g.rt[a][k] = A(g.rt[a][k]); })); g.rt.ru = A(g.rt.ru); g.rt.sp = A(g.rt.sp); g.rt.fb = I(g.rt.fb); g.rt.ft = I(g.rt.ft); g.rt.fa = (g.rt.fa || []).map(I); }
                return true;
            }
            function scrLaneFix(g) {   // 파일을 읽은 뒤 · 저장된 기록을 펼친 뒤: 라인이 어긋났으면 바로잡고 true
                if (!g || g.lr || !g.players || g.players.length !== 10) return false; const o = g.players.map((p) => p.s + p.c).join(), w = (g.warn || []).length; if (w) g.warn = g.warn.filter((x) => !/선수의 라인이 확실하지/.test(x));
                try { scrRelane(g, scrLaneOf(g, 0).concat(scrLaneOf(g, 5))); } catch (e) {} return g.players.map((p) => p.s + p.c).join() !== o;
            }
            /* 이미 저장된 경기: 기록을 고칠 수 있는 계정이 열면 한 번씩 펼쳐 보고, 라인이 어긋난 것만 바로잡아 다시 저장(선수 지표도 함께) */
            const SCR_LH = { on: false, seen: new Set() };
            async function scrLaneHeal() {
                if (SCR_LH.on || !SCR.rows || SCR.saving) return; const L = SCR.rows.filter((r) => r.gid && !(r.sum && r.sum.ln) && scrMine(r) && !SCR_LH.seen.has(r.id)); if (!L.length) return; SCR_LH.on = true; let n = 0;
                try {
                    await scrItems();
                    for (const r0 of L) {
                        if (SCR.saving || SCR.tab === "write") break; SCR_LH.seen.add(r0.id);
                        try {
                            const x = await rest("scrim1_games?select=*&id=eq." + r0.id), r = x && x[0], d = r && r.detail; if (!d || d.src !== "grid" || !d.z) continue; const g = await scrUnz(d.z); if (!g.lfix) continue; delete g.lfix;
                            const b = scrGridRow(g, d.our), nd = Object.assign({}, d, { sum: Object.assign({}, d.sum, b.detail.sum) }), body = { detail: nd }, same = (p, q) => (p || []).slice().sort().join() === q.slice().sort().join(); delete nd.z; await scrPack(nd, g);
                            if (same(r.our_picks, b.our_picks)) body.our_picks = b.our_picks; if (same(r.opp_picks, b.opp_picks)) body.opp_picks = b.opp_picks;   // 손으로 고친 픽은 그대로 둔다
                            const res = await rest("scrim1_games?id=eq." + r.id + "&updated_at=eq." + encodeURIComponent(r.updated_at), { method: "PATCH", headers: { "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify(body) });   // 그 사이 누가 고쳤으면 건드리지 않는다
                            if (!res || !res[0]) continue; n++; try { await scrPsave(res[0], g); } catch (e) {}
                        } catch (e) { if (e.status === 401 || e.status === 403) break; }
                    }
                    if (n) { const had = SCR.ps; await scrLoad(true); if (had) await scrPload(true); if (SCR.view && SCR.tab === "list") await scrTab("list", true); else { SCR_LV.late = true; scrLiveDraw(); } scrToast("라인이 바뀌어 있던 " + n + "경기를 바로잡았습니다"); }
                } finally { SCR_LH.on = false; }
            }
            /* ── GRID 파일 읽기(12/28 · Cowork · 사용자 「스크림은 내가 GRID 에서 받은 파일로 기록」) ──
               events_<번호>_grid.jsonl(.zip) 하나로 한 경기(또는 여러 세트)를 읽는다. 화면 안에서만 · 서버로 원본을 보내지 않음.
               골드는 거의 모든 사건에 실리지만 CS · 경험치는 용 · 바론을 잡은 때와 끝에만 실린다(시간대별 비교는 골드만). 레벨업 사건은 빠진 것이 있어 쓰지 않는다. 라인 칸(roles)은 비어 있어 정글 몹 · 미니언 수와 초반 위치로 가른다.
               damageDealt 는 미니언 · 정글까지 더한 전체 피해다(챔피언에게 준 피해가 아님). */
            const scrNorm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
            const SCR_ALIAS = { wukong: "MonkeyKing", nunuwillump: "Nunu", renataglasc: "Renata" };
            const SCR_OPP = [[/hanwha/i, "HLE"], [/^kt\b/i, "KT"], [/kiwoom|\bdrx\b/i, "DRX"], [/^gen\.?g/i, "젠지"], [/^t1\b/i, "T1"], [/dplus/i, "DK"], [/fearx/i, "BNK"], [/nongshim/i, "농심"], [/dn\s*(soopers|freecs)/i, "DN"], [/brion/i, "브리온"]];
            const scrOppNm = (n) => { const m = /academy|challengers|youth/i.test(n) ? null : SCR_OPP.find(([re]) => re.test(n)); return m ? m[1] : String(n || "").slice(0, 40); };
            async function scrUnzip(buf) {   // 파일 하나 또는 여럿이 든 zip → [이름, 바이트] (deflate · 저장)
                const dv = new DataView(buf), u8 = new Uint8Array(buf); let e = buf.byteLength - 22;
                while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
                if (e < 0) throw new Error("압축 파일을 열 수 없습니다");
                const n = dv.getUint16(e + 10, true), out = []; let p = dv.getUint32(e + 16, true);
                for (let i = 0; i < n; i++) {
                    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("압축 파일이 깨졌습니다");
                    const how = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), us = dv.getUint32(p + 24, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
                    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
                    if (us > 200e6) throw new Error("파일이 너무 큽니다");
                    const s = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = u8.subarray(s, s + cs);
                    if (how === 0) out.push([name, raw]);
                    else if (how === 8) out.push([name, new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer())]);
                }
                return out;
            }
            /* 글(jsonl) → { games: [...] } · champ(영문 이름) → 챔피언 id · item(영문 이름) → 아이템 번호 또는 이름 */
            function scrGridParse(text, champ, item, fix) {   // fix[경기 번호] = 끊긴 시계를 몇 초 당길지
                const T = (s) => Date.parse(s) / 1000, ev = [];
                text.split("\n").forEach((l) => { l = l.trim(); if (!l) return; let m; try { m = JSON.parse(l); } catch (e) { throw new Error("GRID 사건 파일(events_…_grid)이 아닙니다"); } (m.events || []).forEach((x) => ev.push({ t: T(m.occurredAt), sid: m.seriesId, type: x.type, a: x.actor || {}, g: x.target || {}, st: x.seriesState, d: x.seriesStateDelta })); });
                if (!ev.length || !ev.some((x) => x.st)) throw new Error("GRID 사건 파일(events_…_grid)이 아닙니다");
                const by = new Map();
                ev.forEach((x) => { const gs = x.st && x.st.games; if (!gs || !gs.length) return; const g = gs[gs.length - 1]; if (!by.has(g.id)) by.set(g.id, []); by.get(g.id).push(Object.assign(x, { G: g })); });
                return [...by.values()].map((L) => scrGridGame(L, champ, item, fix || {})).filter(Boolean);
            }
            function scrGridGame(L, champ, item, fix) {
                const gid = ((L[0].st && L[0].st.id) || L[0].sid) + "-" + (L[0].G.sequenceNumber || 1);
                const isFull = (g) => g.teams && g.teams.length === 2 && g.teams.every((t) => (t.players || []).length === 5 && t.players.every((p) => p.unitKills && p.character));
                const full = L.filter((x) => isFull(x.G)); if (!full.length) return null;
                const last = full[full.length - 1], G = last.G, warn = [];
                const start = (L.find((x) => x.type === "series-started-game") || {}).t || Date.parse(G.startedAt) / 1000;
                const endE = L.find((x) => x.type === "team-won-game") || L.find((x) => x.type === "series-ended-game"), end = endE ? endE.t : last.t;
                const won = G.teams.find((t) => t.won), sid = (L[0].st && L[0].st.id) || L[0].sid;
                L = L.filter((x) => x.t <= end + 1);   // 끝난 뒤 시각으로 적힌 사건(효과가 사라질 예정 시각)은 뺀다
                /* 시계: 벽시계 → 경기 시각. 일시정지를 빼고, 재개가 안 적힌 일시정지는 첫 용 · 유충이 나온 시각(정해진 때)으로 길이를 되짚는다 */
                const ps = []; let op = null;
                L.forEach((x) => { if (x.t < start) return; if (x.type === "series-paused-game" && op === null) op = x.t; else if (x.type === "series-resumed-game" && op !== null) { ps.push([op, x.t]); op = null; } });
                let est = false;
                if (op !== null && end - op > 3) {
                    const closed = ps.reduce((s, [a, b]) => s + b - a, 0), init = {}, clk = {}, an = [];
                    L.forEach((x) => { const c = x.g.stateDelta || {}; if (x.type === "game-set-npcRespawnClock" && x.t <= start + 1 && c.currentSeconds > 0) init[x.g.id] = c.currentSeconds; });
                    full.forEach((x) => (x.G.nonPlayerCharacters || []).forEach((n) => { if (n.respawnClock && !(n.id in clk)) clk[n.id] = n.respawnClock.id; }));
                    const seen = {}; L.forEach((x) => { if (!/^game-respawned-ATierNPC$/.test(x.type) || x.t < op) return; const c = clk[x.g.id]; if (!c || !init[c] || seen[c] || !/Drake|voidGrub/i.test(x.g.id)) return; seen[c] = 1; an.push(x.t - start - init[c] - closed); });
                    an.sort((a, b) => a - b); const u = an.length ? an[an.length >> 1] : null;
                    if (u !== null && u >= 0 && u < end - op) { ps.push([op, op + Math.max(0, u + (fix[gid] || 0))]); est = true; }
                    else est = true;
                }
                const gt = (t) => { let s = t - start; ps.forEach(([a, b]) => { if (t > a) s -= Math.min(t, b) - a; }); return Math.max(0, s); };
                const dur = Math.round(gt(end));
                /* 라인 */
                const uk = (p, n) => { const u = (p.unitKills || []).find((x) => x.unitName === n); return u ? u.count : 0; }, cs = (p) => uk(p, "minion") + uk(p, "neutralMinion");
                const pos = {}; L.forEach((x) => { const g = gt(x.t); if (g < 100 || g > 540) return; (x.G.teams || []).forEach((t) => (t.players || []).forEach((p) => { if (p.position && p.alive !== false) { const q = pos[p.id] = pos[p.id] || [0, 0]; q[0] += p.position.y - p.position.x; q[1]++; } })); });
                const lane = {};
                G.teams.forEach((t) => {
                    const P = t.players.slice(), jg = P.slice().sort((a, b) => uk(b, "neutralMinion") - uk(a, "neutralMinion"))[0], R = P.filter((p) => p !== jg), sp = R.slice().sort((a, b) => uk(a, "minion") - uk(b, "minion"))[0], M = R.filter((p) => p !== sp);
                    const v = (p) => (pos[p.id] && pos[p.id][1] ? pos[p.id][0] / pos[p.id][1] : 0); M.sort((a, b) => v(b) - v(a));
                    lane[jg.id] = 1; lane[sp.id] = 4; M.forEach((p, i) => { lane[p.id] = [0, 2, 3][i]; });
                });
                const cid = (n) => { const id = champ(n); if (!id) warn.push("모르는 챔피언 이름: " + n); return id || ""; };
                const sideOf = {}; G.teams.forEach((t) => { sideOf[t.id] = t.side; });
                const teams = {}, players = [], idx = {};
                ["blue", "red"].forEach((s) => {
                    const t = G.teams.find((x) => x.side === s); if (!t) return;
                    const ob = {}; (t.objectives || []).forEach((o) => { ob[o.type] = o.completionCount; });
                    teams[s] = { name: t.name, k: t.kills, d: t.deaths, a: t.killAssistsGiven, gold: t.totalMoneyEarned, dmg: t.damageDealt, tower: ob.destroyTower || 0, inh: ob.destroyFortifier || 0, dragon: ob.slayDragon || 0, grub: ob.slayVoidGrub || 0, herald: ob.slayRiftHerald || 0, baron: ob.slayBaron || 0,
                        plate: (t.objectives || []).reduce((n, o) => n + (/^destroyTurretPlate/.test(o.type) ? o.completionCount : 0), 0), scut: (ob.slayRiftScuttlerTop || 0) + (ob.slayRiftScuttlerBot || 0), wd: uk(t, "ward"), cs: cs(t), xp: t.experiencePoints || 0, tk: t.damageTaken || 0, vs: Math.round(t.visionScore || 0), nw: t.netWorth || 0,
                        pp: (t.baronPowerPlays || []).map((b) => b.value), first: (t.firstKill ? ["kill"] : []).concat((t.objectives || []).filter((o) => o.completedFirst).map((o) => o.type)) };
                    t.players.slice().sort((a, b) => lane[a.id] - lane[b.id]).forEach((p) => {
                        idx[p.id] = players.length;
                        players.push({ s: s === "blue" ? "b" : "r", l: lane[p.id], n: p.name, c: cid(p.character.name), k: p.kills, d: p.deaths, a: p.killAssistsGiven, cs: cs(p), g: p.totalMoneyEarned, dmg: p.damageDealt, tk: p.damageTaken, vs: Math.round(p.visionScore || 0), xp: p.experiencePoints, mn: uk(p, "minion"), jg: uk(p, "neutralMinion"), wd: uk(p, "ward"), nw: p.netWorth || 0, sd: p.structuresDestroyed || 0, fk: p.firstKill ? 1 : 0, mk: (p.multikills || []).map((m) => [m.numberOfKills, m.count]), ob: (p.objectives || []).map((o) => [o.type, o.completionCount]),
                            q: ((p.inventory || {}).items || []).filter((i) => /Quest Reward/.test(i.name)).map((i) => i.name)[0] || "",
                            it: ((p.inventory || {}).items || []).filter((i) => !/Quest Reward/.test(i.name)).flatMap((i) => Array(/Potion|Ward|Elixir|Biscuit/.test(i.name) ? 1 : Math.min(6, i.quantity || 1)).fill(item(i.name))) });
                    });
                });
                /* 밴픽 순서 */
                let order = (G.draftActions || []).slice().sort((a, b) => a.sequenceNumber - b.sequenceNumber).map((d) => [d.type === "ban" ? "b" : "p", sideOf[d.drafter.id] === "blue" ? "b" : "r", cid(d.draftable.name)]);
                const dp = order.filter((o) => o[0] === "p").map((o) => o[1] + o[2]).sort().join(), pp = players.map((p) => p.s + p.c).sort().join();
                if (order.length && dp !== pp) warn.push("밴픽 기록의 픽과 실제 경기 챔피언이 다릅니다 — 다시 만든 방일 수 있습니다");
                const fp0 = (order.find((o) => o[0] === "p") || [])[1] || ""; order = scrOrder(order, fp0);
                const wm = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(G.duration || ""), wd = wm ? Math.floor((+wm[1] || 0) * 3600 + (+wm[2] || 0) * 60 + (+wm[3] || 0)) : 0;   // 파일에 적힌 경기 시간
                /* 시간대별: 골드는 앞뒤 사건 사이를 곧은 선으로 잇는다 */
                const ser = (list, get) => list.map((x) => { const r = Array(10).fill(null); (x.G.teams || []).forEach((t) => (t.players || []).forEach((p) => { const v = get(p); if (p.id in idx && v !== undefined && v !== null) r[idx[p.id]] = v; })); return [gt(x.t), r]; }).filter(([t, r]) => r.every((v) => v !== null));
                const on = L.filter((x) => x.t >= start), gS = ser(on, (p) => p.totalMoneyEarned);
                const at = (S, s, gap) => { let i = 0; while (i < S.length && S[i][0] < s) i++; if (i >= S.length || !i) return null; const [t0, a] = S[i - 1], [t1, b] = S[i]; if (t1 - t0 > gap) return null; const f = t1 > t0 ? (s - t0) / (t1 - t0) : 0; return a.map((v, k) => Math.round(v + (b[k] - v) * f)); };
                const gold = []; for (let m = 0; m * 60 <= dur; m++) { const r = m ? at(gS, m * 60, 90) : (gS[0] || [0, null])[1]; gold.push(r ? [r.slice(0, 5).reduce((a, b) => a + b, 0), r.slice(5).reduce((a, b) => a + b, 0)] : null); }
                const marks = {}; [10, 15, 20].forEach((m) => { if (m * 60 >= dur) return; const g = at(gS, m * 60, 90); if (g) marks[m] = { g }; });
                /* 오브젝트 · 킬 */
                const obj = [], kills = [], DK = { Ocean: "바다", Chemtech: "화학공학", Hextech: "마법공학", Infernal: "화염", Mountain: "대지", Cloud: "바람", Elder: "장로" };
                on.forEach((x) => {
                    const t = Math.round(gt(x.t)), w = x.a.id in idx ? idx[x.a.id] : -1, s = w >= 0 ? players[w].s : sideOf[x.a.id] === "blue" ? "b" : sideOf[x.a.id] === "red" ? "r" : ""; let m;
                    if ((m = /-completed-slay(\w+?)Dra(?:ke|gon)$/.exec(x.type)) && m[1]) obj.push([t, s, "dragon", w, DK[m[1]] || m[1]]);
                    else if ((m = /-completed-slay(VoidGrub|RiftHerald|Baron|Atakhan)$/.exec(x.type))) obj.push([t, s, { VoidGrub: "grub", RiftHerald: "herald", Baron: "baron", Atakhan: "atakhan" }[m[1]], w, ""]);
                    else if (x.type === "player-destroyed-tower" || x.type === "team-destroyed-tower") { const q = /turret-(top|mid|bot|base)-(\d)/.exec(x.g.id || "") || []; obj.push([t, s, "tower", w, q[1] === "base" ? "쌍둥이" : q[1] ? { top: "탑", mid: "미드", bot: "바텀" }[q[1]] + " " + q[2] + "차" : ""]); }
                    else if (x.type === "player-destroyed-fortifier" || x.type === "team-destroyed-fortifier") { const q = /inhibitor-(top|mid|bot)/.exec(x.g.id || ""); obj.push([t, s, "inhibitor", w, q ? { top: "탑", mid: "미드", bot: "바텀" }[q[1]] : ""]); }
                    else if (x.type === "player-killed-player" && x.g.id in idx) {
                        const as = []; ((x.d && x.d.games) || []).forEach((g) => (g.teams || []).forEach((tm) => (tm.players || []).forEach((p) => { if (p.id === x.a.id) (p.killAssistsReceivedFromPlayer || []).forEach((r) => { if (r.playerId in idx) as.push(idx[r.playerId]); }); })));
                        const xy = (p) => { const q = ((p.state || {}).game || {}).position; return q ? [Math.round(q.x / 50), Math.round(q.y / 50)] : [null, null]; };
                        kills.push([t, s, w, idx[x.g.id], as, ...xy(x.g), ...xy(x.a), (((x.g.stateDelta || {}).game || {}).respawnClock || {}).currentSeconds || 0]);
                    }
                });
                /* 그 밖에 파일에 적힌 것 모두: 아이템 사고팔기 · 레벨업 · 궁극기 · 포탑 방패 · 바위게 · 연속 처치 · 몬스터 나온 때 · 효과 · 일시정지 · 중간 기록 · 분마다 선수별 골드 · 선수 자리 */
                const nm = {}, log = { it: [], lv: [], ab: [], pl: [], sc: [], mk: [], sp: [], ef: [], rs: [] }, IK = { purchased: "+", sold: "-", "!purchased": "u", lost: "l", acquired: "g", pickedUp: "g" };
                L.forEach((x) => { const gs = x.g.state || {}; if (x.g.type === "item" && gs.name) nm[x.g.id] = gs.name; }); full.forEach((x) => x.G.teams.forEach((tm) => tm.players.forEach((p) => ((p.inventory || {}).items || []).forEach((i) => { if (i.name) nm[i.id] = i.name; }))));
                L.forEach((x) => {
                    const t = Math.round(gt(x.t)), w = x.a.id in idx ? idx[x.a.id] : -1, gs = x.g.state || {}; let m;
                    if ((m = /^player-(!?\w+)-item$/.exec(x.type)) && IK[m[1]]) { if (gs.name) nm[x.g.id] = gs.name; if (w >= 0) log.it.push([t, w, IK[m[1]], nm[x.g.id] ? item(nm[x.g.id]) : ""]); }
                    else if (x.type === "player-completed-increaseLevel") { if (w >= 0) log.lv.push([t, w]); }
                    else if (x.type === "player-used-ability") { if (w >= 0) log.ab.push([t, w, String(x.g.id || "").slice(-1).toUpperCase()]); }
                    else if ((m = /^player-completed-destroyTurretPlate(Top|Mid|Bot)(\d)$/.exec(x.type))) log.pl.push([t, w >= 0 ? players[w].s : "", w, { Top: "탑", Mid: "미드", Bot: "바텀" }[m[1]] + " " + m[2] + "차"]);
                    else if ((m = /^player-completed-slayRiftScuttler(Top|Bot)$/.exec(x.type))) log.sc.push([t, w >= 0 ? players[w].s : "", w, m[1] === "Top" ? "위" : "아래"]);
                    else if (x.type === "player-multikilled-player") { const k = ((((x.a.stateDelta || {}).game || {}).multikills || [])[0] || {}).numberOfKills; if (w >= 0) log.mk.push([t, w, k || 2]); }
                    else if ((m = /^game-respawned-[ABS]TierNPC$/.exec(x.type))) log.sp.push([t, x.g.id]);
                    else if (x.type === "game-respawned-tower" || x.type === "game-respawned-fortifier") log.rs.push([t, x.g.id]);
                    else if (x.type === "player-acquired-statusEffect") { if (w >= 0) log.ef.push([t, w, gs.name || "", ((gs.clock || {}).currentSeconds) || 0]); }
                });
                scrBuyFill(L.filter((x) => x.t >= start - 60), idx, gt, item, nm, log);
                const pz = ps.map(([a, b]) => [Math.round(gt(a)), Math.round(b - a)]);
                const pg = []; for (let m = 0; m * 60 <= dur; m++) { const g = m ? at(gS, m * 60, 90) : (gS[0] || [0, null])[1]; pg.push(g ? g.slice() : null); }
                /* 선수 자리: 파일에 자리가 적힌 순간마다(보통 2~3초에 한 번 · 1초보다 잘게는 적히지 않는다) */
                const pt = [], pos1 = []; let pl = null; L.forEach((x) => { if (x.t < start) return; const Q = (x.G.teams || []).flatMap((t) => t.players || []); if (Q.length < 10 || !Q.every((p) => p.position)) return; const t = Math.round(gt(x.t)), r = Array(10).fill(null); if (pt.length && t < pt[pt.length - 1]) return; Q.forEach((p) => { if (p.id in idx) r[idx[p.id]] = [Math.round(p.position.x / 50), Math.round(p.position.y / 50)]; }); const k = r.join(); if (t === pt[pt.length - 1]) { pos1[pos1.length - 1] = r; pl = k; return; } if (k === pl) return; pl = k; pt.push(t); pos1.push(r); });
                const snap = []; full.forEach((x) => { if (x.t < start || x.t > end + 1) return; const t = Math.round(gt(x.t)), r = Array(10); x.G.teams.forEach((tm) => tm.players.forEach((p) => { r[idx[p.id]] = [p.totalMoneyEarned, cs(p), p.experiencePoints || 0, p.kills, p.deaths, p.killAssistsGiven, p.damageDealt, p.damageTaken, Math.round(p.visionScore || 0)]; })); if (r.filter(Boolean).length < 10) return; const o = snap[snap.length - 1]; if (o && t - o[0] < 20) o[1] = r; else snap.push([t, r]); });
                const out = { id: gid, start: new Date(start * 1000).toISOString(), ver: (G.titleVersion || {}).name || "", done: !!won, win: won ? won.side : "", dur, wd, est, valid: G.valid !== false, order, fp: (order.find((o) => o[0] === "p") || [])[1] || "", teams, players, gold, at: marks, obj, kills, log, pz, pg, pt, pos: pos1, snap, warn: [...new Set(warn)] }; scrLaneFix(out); return out;
            }
            /* ── 빠진 구매 되짚기(12/28 · 사용자 「아이템 구매가 이상한 것도 있고 비어 있는 것도 많네」) ──
               GRID 파일은 구매 사건이 군데군데 빠진다. 그러나 사건마다 선수별 「번 골드 − 가진 골드 = 쓴 골드」가 정확히 적히고, 중간중간 가진 아이템 목록(10명)이 통째로 적힌다.
               쓴 골드가 늘었는데 구매 사건이 없으면 빠진 구매다. 값 · 조합식 · 다음 목록에 모두 맞는 답이 하나로 모일 때만 이름을 적고, 아니면 쓴 골드만 적는다. */
            function scrItDb(en) {   // ddragon item.json(data) → { 번호: { c 값, s 판매 값, f 재료, u 소모품 · 장신구, m 뿌리 } }
                const db = {}; Object.keys(en).map(Number).forEach((id) => { const x = en[id], g = x.gold || {}, t = x.tags || []; if (x.maps && !x.maps["11"]) return;
                    db[id] = { n: x.name, c: g.total || 0, s: g.sell || 0, f: (x.from || []).map(Number), u: t.includes("Trinket") || t.includes("Consumable") && id !== 2031 || /^(1101|1102|1103|1105|1106|1107|3865|2010)$/.test(id) ? 1 : 0, b: g.base, p: g.purchasable !== false && x.inStore !== false }; });
                Object.keys(db).map(Number).forEach((id) => { const x = db[id], r = en[id].specialRecipe; if (r && db[r]) x.m = r; else if (x.b === 0 && x.f.length === 1 && db[x.f[0]]) x.m = x.f[0]; });   // 저절로 바뀌는 것(무라마나 → 마나무네 · 임무 신발 → 산 신발)
                [3866, 3867, 3869, 3870, 3871, 3876, 3877].forEach((i) => { if (db[i] && db[3865]) db[i].m = 3865; }); if (db[2422] && db[1001]) { db[2422].m = 1001; db[2422].free = 1; }
                return db;
            }
            function scrBuySolve(ops, db) {   // ops = 한 선수의 일 차례: ["V",쓴 골드,[["+"|"-",번호]…]] 한 번 들른 것 · ["l"|"g",번호] 잃음 · 얻음 · ["S",[번호…]] 가진 목록 → { 차례: { L 되짚은 것, all 다 찾았나 } }
                const root = (v) => { let k = 0; while (db[v] && db[v].m && k++ < 6) v = db[v].m; return v; }, TOL = 6, CAP = 300, LIM = 600, ans = {}, big = (v) => db[v] && !db[v].u;
                const cost = (v, inv) => { const own = inv.slice(), go = (id) => { let s = db[id].c; db[id].f.forEach((c) => { if (!db[c]) return; const i = own.indexOf(c); if (i >= 0) { own.splice(i, 1); s -= db[c].c; } else s -= db[c].c - go(c); }); return s; }; return [go(v), own]; };
                const run = (seq, inv) => { let c = 0, miss = 0; seq.forEach(([k, v]) => { if (!db[v]) return; if (k === "+") { const [x, own] = cost(v, inv); c += x; inv = big(v) ? own.concat(v) : own; } else { c -= db[v].s; if (big(v)) { const i = inv.indexOf(v); if (i >= 0) { inv = inv.slice(); inv.splice(i, 1); } else miss++; } } }); return [c, inv, miss]; };
                const keep = (L, inv, seq, fin) => { const z = fin.slice(), out = (v) => { const i = z.indexOf(v); if (i >= 0) z.splice(i, 1); return i >= 0; }; seq.forEach(([k, v]) => k === "+" && out(v)); inv.forEach(out); return L.filter((v) => !big(v) || out(v)); };   // 같은 때 합쳐져 없어진 재료는 적지 않는다(값이 같아 가릴 수 없다)
                const parts = (v, set) => { if (!db[v] || set.has(v)) return; set.add(v); db[v].f.forEach((c) => parts(c, set)); };
                let ST = [], from = 0;
                for (let e = 0; e <= ops.length; e++) {
                    if (e < ops.length && ops[e][0] !== "S") continue;
                    const seg = ops.slice(from, e), S = e < ops.length ? ops[e][1].map(root).filter(big) : null, pool = new Set(); let over = false;
                    (S || []).forEach((v) => parts(v, pool)); for (let i = from; i < ops.length; i++) { const o = ops[i]; if (o[0] === "V") o[2].forEach((x) => parts(x[1], pool)); if (o[0] === "S" && i > e) { o[1].forEach((v) => parts(root(v), pool)); break; } }
                    const P = [...pool].filter((v) => db[v].c > 0 && big(v)), small0 = [2003, 2055, 2031, 2138, 2139, 2140], raw = S ? ops[e][1].filter((v) => db[v] && db[v].u && db[v].c >= 30 && !small0.includes(v) && v !== 2010) : [], had = from ? ops[from - 1][1] : [], C2 = [[2003, 5], [2055, 2], [2031, 1], [2138, 1], [2139, 1], [2140, 1]].concat([...new Set(raw)].filter((v) => !had.includes(v)).map((v) => [v, 1])).filter(([v]) => db[v]);
                    const fill = (inv, pay, seq) => {   // 값이 딱 맞는 묶음 모두(뒤이어 산 것까지 합쳐서)
                        const out = [], seen = new Set(); let n = 0;
                        const small = (inv2, left, L) => { const [c0] = run(seq, inv2), l0 = left - c0, go = (i, l, K) => { if (Math.abs(l) <= TOL) out.push(L.concat(K)); if (l < 30 || out.length > LIM) return; for (let j = i; j < C2.length; j++) for (let k = 1; k <= C2[j][1]; k++) { const r = l - k * db[C2[j][0]].c; if (r < -TOL) break; go(j + 1, r, K.concat(Array(k).fill(C2[j][0]))); } }; if (l0 >= -TOL) go(0, l0, []); };
                        const rec = (inv2, left, L, d) => { const key = inv2.slice().sort().join() + "|" + left; if (seen.has(key)) return; seen.add(key); if (++n > 4000 || out.length > LIM) { over = true; return; } small(inv2, left, L); if (d < 5) P.forEach((v) => { const [c, own] = cost(v, inv2); if (c > 0 && c <= left + TOL + 400) rec(own.concat(v), left - c, L.concat(v), d + 1); }); };
                        rec(inv, pay, [], 0); return out;
                    };
                    let cur = ST.length ? ST : [{ inv: [], u: {}, pen: 0 }]; cur = cur.map((s) => ({ inv: s.inv, u: {}, pen: 0 })); const base = cur[0].inv;
                    seg.forEach((o, j) => { const at = from + j, nx = [], F = new Map();
                        cur.forEach((s) => {
                            if (o[0] === "V") { const [c, inv, miss] = run(o[2], s.inv), R = o[1] - c;
                                if (R < 30) { nx.push({ inv, u: s.u, pen: s.pen + miss + (R < -30 ? 2 : 0) }); return; }
                                const k = s.inv.join(); if (!F.has(k)) F.set(k, fill(s.inv, o[1], o[2])); F.get(k).forEach((L) => { const a = run(L.filter(big).map((v) => ["+", v]).concat(o[2]), s.inv); nx.push({ inv: a[1], u: Object.assign({}, s.u, { [at]: keep(L, s.inv, o[2], a[1]) }), pen: s.pen + a[2] }); });
                                nx.push({ inv, u: Object.assign({}, s.u, { [at]: null }), pen: s.pen + miss + 3 }); }
                            else if (!big(root(o[1]))) nx.push(s);
                            else if (o[0] === "g") nx.push({ inv: s.inv.concat(root(o[1])), u: s.u, pen: s.pen });
                            else { const i = s.inv.indexOf(root(o[1])), n = s.inv.slice(); if (i >= 0) n.splice(i, 1); nx.push({ inv: n, u: s.u, pen: s.pen + (i < 0 ? 1 : 0) }); } });
                        const m = new Map(); nx.forEach((s) => { const k = s.inv.slice().sort((a, b) => a - b).join() + "|" + Object.keys(s.u).map((i) => i + ":" + (s.u[i] ? s.u[i].slice().sort((a, b) => a - b) : "x")).join(";"); const q = m.get(k); if (!q || q.pen > s.pen) m.set(k, s); });
                        cur = [...m.values()].sort((a, b) => a.pen - b.pen); if (cur.length > CAP) { over = true; cur = cur.slice(0, CAP); } });
                    const diff = (a, b) => { b = b.slice(); const x = []; a.forEach((v) => { const i = b.indexOf(v); if (i >= 0) b.splice(i, 1); else x.push(v); }); return [x, b]; };
                    if (S) cur.forEach((s) => { const [x, y] = diff(s.inv, S); s.pen += x.length + y.reduce((q, v) => q + (v === 1001 ? 0.5 : 1), 0); });   // 장화는 룬으로 그냥 생기기도 한다
                    const mn = Math.min(...cur.map((s) => s.pen)), best = cur.filter((s) => s.pen === mn), un = [];
                    seg.forEach((o, j) => { const at = from + j; if (!best.some((s) => at in s.u)) return; const A = best.map((s) => s.u[at] || (at in s.u ? null : []));
                        const few = (L) => L.filter((v) => v === 2003 || v === 2055).length <= 2, B = A.filter((L) => L && few(L));
                        if (A.some((x) => x === null) || mn >= 1 || over || !S || !B.length) { ans[at] = { L: [], all: false }; un.push(at); return; }
                        let c = null; B.forEach((L) => { const n = {}; L.forEach((v) => { n[v] = (n[v] || 0) + 1; }); if (!c) c = n; else Object.keys(c).forEach((v) => { c[v] = Math.min(c[v], n[v] || 0); }); }); const k = (L) => L.slice().sort().join();
                        ans[at] = { L: Object.keys(c).flatMap((v) => Array(c[v]).fill(+v)), all: B.every((L) => k(L) === k(B[0])) }; if (!ans[at].L.some(big)) un.push(at); });
                    if (S && un.length === 1 && !ans[un[0]].all) { let inv = base; seg.forEach((o, j) => { const at = from + j; if (o[0] === "V") inv = run((ans[at] ? ans[at].L.filter(big).map((v) => ["+", v]) : []).concat(o[2]), inv)[1]; else if (o[0] === "g" && big(root(o[1]))) inv = inv.concat(root(o[1])); }); const got = diff(S, inv)[0].filter((v) => v !== 1001); if (got.length && got.length <= 3) ans[un[0]].L = got; }
                    { let inv = base; seg.forEach((o, j) => { const at = from + j, a = ans[at]; if (o[0] === "V") { const [c, n] = run((a ? a.L.map((v) => ["+", v]) : []).concat(o[2]), inv); inv = n; if (a) { a.r = o[1] - c; const x = [[50, [2003]], [75, [2055]], [125, [2003, 2055]]].find((z) => Math.abs(z[0] - a.r) <= 5); if (!a.all && x && a.L.length) { a.L = a.L.concat(x[1]); a.r = 0; } } } else if (o[0] === "g" && big(root(o[1]))) inv = inv.concat(root(o[1])); }); }   // r = 되짚고도 남은 골드   // 값은 다 못 맞췄지만 그 사이에 새로 생긴 것 = 이때 산 것(이름 모를 지출이 한 번뿐일 때만)
                    ST = S ? [{ inv: S, u: {}, pen: 0 }] : best.slice(0, 1); from = e + 1;
                }
                return ans;
            }
            function scrBuyFill(L, idx, gt, item, nm, log) {   // 원본 사건 → 빠진 구매를 log.it 에 더한다: [초, 선수, "~", 번호, 이르면] 되짚은 구매 · [초, 선수, "$", 골드, 이르면] 이름을 모르는 지출
                const db = SCR.itd; if (!db) return; const ten = (f) => Array.from({ length: 10 }, f), ops = ten(() => []), T = ten(() => []), prev = Array(10).fill(null), ls = Array(10).fill(null), pt = Array(10).fill(0), K = { purchased: "+", sold: "-", "!purchased": "u", lost: "l", acquired: "g", pickedUp: "g" };
                const id = (n) => { const v = n && !/Quest Reward/.test(n) ? item(n) : 0; return typeof v === "number" ? v : 0; }, last = (i) => ops[i][ops[i].length - 1]; let top = -1e9;
                const visit = (i, t, t0) => { const o = last(i), q = T[i][T[i].length - 1]; if (o && o[0] === "V" && t - q[1] <= 3) { q[1] = t; return o; } const v = ["V", 0, []]; ops[i].push(v); T[i].push([t0, t]); return v; };
                L.forEach((x) => {
                    const Q = (x.G.teams || []).flatMap((t) => t.players || []); if (Q.length < 10 || x.t < top - 1) return; top = Math.max(top, x.t); const m = /^player-(!?\w+)-item$/.exec(x.type), w = m && K[m[1]] && x.a.id in idx ? idx[x.a.id] : -1, t = Math.round(gt(x.t)), all = Q.every((p) => p.inventory);
                    Q.forEach((p) => { const i = idx[p.id]; if (i === undefined || typeof p.money !== "number" || typeof p.totalMoneyEarned !== "number") return; const s = p.totalMoneyEarned - p.money, d = prev[i] === null ? 0 : s - prev[i], t0 = pt[i]; prev[i] = s; pt[i] = t;
                        const k = i === w ? K[m[1]] : "", v = k ? id(nm[x.g.id]) : 0;
                        if (k === "+" || k === "-") { const o = visit(i, t, t0); o[1] += d; if (v) o[2].push([k, v]); }
                        else if (k === "u") { const V = ops[i].filter((o) => o[0] === "V").slice(-4).reverse(), o = V.find((o) => o[2].some((z) => z[0] === "+" && z[1] === v)); if (o) { o[1] += d; o[2].splice(o[2].map((z) => z[0] + z[1]).lastIndexOf("+" + v), 1); } else { const n = visit(i, t, t0); n[1] += d; n[2].push(["-", v]); } }
                        else { if (Math.abs(d) >= 30) { const z = d < 0 ? ops[i].filter((o) => o[0] === "V").slice(-3).find((o) => !o[2].some((y) => !db[y[1]] || !db[y[1]].u) && Math.abs(o[1] + d) <= 6) : null; if (z) z[1] = 0; else visit(i, t, t0)[1] += d; }   /* 물린 구매 */ if (k && v) { ops[i].push([k, v]); T[i].push([t, t]); } }
                        if (all) { const inv = (p.inventory.items || []).flatMap((z) => { const v = id(z.name || nm[z.id]); return v ? Array(Math.min(9, z.quantity || 1)).fill(v) : []; }), key = inv.join(); if (key !== ls[i] || last(i) && last(i)[0] !== "S") { ls[i] = key; ops[i].push(["S", inv]); T[i].push([t, t]); } } });
                });
                ops.forEach((O, i) => { const A = scrBuySolve(O.map((o) => (o[0] === "V" ? ["V", o[1], o[2]] : o)), db); Object.keys(A).forEach((k) => { const [t0, t] = T[i][k], e = t - t0 > 15 ? [t0] : [], a = A[k]; a.L.forEach((v) => log.it.push([t, i, "~", v].concat(e))); if (!a.all && a.r >= 100) log.it.push([t, i, "$", a.r].concat(e)); }); });
                log.it = log.it.map((x, i) => [x, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map((x) => x[0]);
            }
            /* ── Riot 경기 끝 요약(end_state_summary_riot_….json) 합치기(12/28 · 사용자가 GRID 에서 함께 받음) ──
               GRID 사건 파일은 중간에 사건이 빠질 때가 있어(킬 수가 실제보다 적음) 마지막 수치 · 밴 · 경기 시간은 이 파일 값을 쓴다. 계정 번호(puuid · summonerId)는 담지 않는다. */
            const SCR_RX = /^(puuid|summoner(Id|Level|Name)|profileIcon|participantId|teamId|championId|championName|item\d|roleBoundItem|spell[12]Id|summoner[12]Id|win|placement|eligible|gameEnded|riotId|playerAugment|PlayerScore|playerSubteam|subteam|team(Early|IGNB)|was|causedGame|positionAssigned|selectedRole|perks|timePlayed)/;
            function scrRiotIn(o, champ) {
                if (!o || !Array.isArray(o.participants) || o.participants.length !== 10 || !Array.isArray(o.teams) || !o.gameDuration) return null;
                const P = o.participants.map((p) => ({ s: p.teamId === 100 ? "b" : "r", c: champ(p.championName), p })), byKey = {}; (SCR.champs || []).forEach((c) => { byKey[c.key] = c.id; });
                const bans = []; o.teams.forEach((t) => (t.bans || []).forEach((b) => bans.push([b.pickTurn, t.teamId === 100 ? "b" : "r", b.championId > 0 ? byKey[b.championId] || "" : ""]))); bans.sort((a, b) => a[0] - b[0]);
                return { t: o.gameStartTimestamp || o.gameCreation, dur: Math.floor(o.gameDuration), P, bans, teams: o.teams, set: P.map((x) => x.s + x.c).sort().join() };
            }
            const scrRiotFit = (g, R) => g.players.map((p) => p.s + p.c).sort().join() === R.set && Math.abs(Date.parse(g.start) - R.t) < 18e5;
            /* 사건 파일의 시계가 끊긴 경기: Riot 이 적은 첫 용 · 첫 포탑 · 첫 바론 시각과 견줘 몇 초 어긋났는지 */
            function scrRiotOff(g, R) {
                const v = (k) => [...new Set(R.P.map((x) => Math.round(((x.p.challenges || {})[k] || 0) * 10) / 10).filter(Boolean))], of = (k) => g.obj.filter((x) => x[2] === k).map((x) => x[0]), d = [];
                [["earliestDragonTakedown", "dragon", 0], ["firstTurretKilledTime", "tower", 1], ["earliestBaron", "baron", 1]].forEach(([k, n, one]) => { const l = one ? of(n).slice(0, 1) : of(n); v(k).forEach((t) => { const c = l.map((x) => x - t).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; if (c !== undefined && Math.abs(c) < 90) d.push(c); }); });
                d.sort((a, b) => a - b); return d.length ? d[d.length >> 1] : g.dur - R.dur;
            }
            function scrRiotMerge(g, R) {
                { const w = g.players.map((p) => SCR_RL[(R.P.find((x) => x.s === p.s && x.c === p.c) || { p: {} }).p.positionAssignedByMatchmaking]); if (scrPerm(w.slice(0, 5)) && scrPerm(w.slice(5))) { scrRelane(g, w); g.lr = 1; } }   // 15호: Riot 이 적은 배정 라인
                const at = g.players.map((p) => R.P.find((x) => x.s === p.s && x.c === p.c).p), N = (v) => (typeof v === "boolean" ? +v : v), keep = (v) => v.every((x) => typeof N(x) === "number") && v.some((x) => N(x)), st = {}, ch = {};
                Object.keys(at[0]).forEach((k) => { if (SCR_RX.test(k)) return; const v = at.map((p) => p[k]); if (keep(v)) st[k] = v.map(N); });
                const ck = new Set(); at.forEach((p) => Object.keys(p.challenges || {}).forEach((k) => ck.add(k))); ck.forEach((k) => { if (/^SWARM/.test(k)) return; const v = at.map((p) => (p.challenges || {})[k] || 0); if (keep(v)) ch[k] = v.map((x) => Math.round(N(x) * 100) / 100); });
                const ru = at.map((p) => { const y = ((p.perks || {}).styles) || []; return { s: y.map((x) => x.style), r: y.flatMap((x) => (x.selections || []).map((z) => z.perk)), t: Object.values((p.perks || {}).statPerks || {}) }; });
                g.rt = { st, ch, ru, sp: at.map((p) => [p.summoner1Id || p.spell1Id, p.summoner1Casts || 0, p.summoner2Id || p.spell2Id, p.summoner2Casts || 0]), fb: at.findIndex((p) => p.firstBloodKill), fa: at.map((p, i) => (p.firstBloodAssist ? i : -1)).filter((i) => i >= 0), ft: at.findIndex((p) => p.firstTowerKill) };
                g.players.forEach((q, i) => { const p = at[i]; Object.assign(q, { k: p.kills, d: p.deaths, a: p.assists, g: p.goldEarned, cs: p.totalMinionsKilled + p.neutralMinionsKilled, mn: p.totalMinionsKilled, jg: p.neutralMinionsKilled, xp: p.champExperience, dmg: p.totalDamageDealt, tk: p.totalDamageTaken, vs: Math.round(p.visionScore || 0), wd: p.wardsKilled, lv: p.champLevel, cd: p.totalDamageDealtToChampions, it: [0, 1, 2, 3, 4, 5, 6].map((n) => p["item" + n]).concat(p.roleBoundItem || 0).filter(Boolean) }); });
                R.teams.forEach((t) => {
                    const T = g.teams[t.teamId === 100 ? "blue" : "red"], O = t.objectives || {}, n = (k) => (O[k] ? O[k].kills : 0), l = g.players.filter((p) => p.s === (t.teamId === 100 ? "b" : "r")), S = (k) => l.reduce((s, p) => s + p[k], 0);
                    Object.assign(T, { k: S("k"), d: S("d"), a: S("a"), gold: S("g"), cs: S("cs"), xp: S("xp"), dmg: S("dmg"), tk: S("tk"), vs: S("vs"), wd: S("wd"), cd: S("cd"), tower: n("tower"), inh: n("inhibitor"), dragon: n("dragon"), grub: n("horde"), herald: n("riftHerald"), baron: n("baron") });
                });
                if (R.bans.length === 10) g.order = scrOrder(g.order, g.fp, R.bans); g.dur = R.dur; g.est = false; delete g.wd;
                /* 14호: GRID 파일에 「경기 끝」 사건이 빠져도 Riot 요약에 승패가 있으면 끝난 경기로 받는다 */
                const wn = R.teams.filter((t) => t.win === true || t.win === "Win"); if (wn.length === 1) { g.win = wn[0].teamId === 100 ? "blue" : "red"; g.done = true; }
                const kt = g.teams.blue.d + g.teams.red.d, kn = g.kills.length; g.miss = Math.max(0, kt - kn);
                const om = [["용", "dragon"], ["공허 유충", "grub"], ["전령", "herald"], ["바론", "baron"], ["포탑", "tower"]].map(([n, k]) => [n, g.teams.blue[k] + g.teams.red[k] - g.obj.filter((x) => x[2] === k).length]).filter((x) => x[1] > 0);
                g.warn = g.warn.filter((w) => !/타임라인에|팀 밴이 \d|일시정지 하나/.test(w)); if (g.miss || om.length) g.warn.push("GRID 파일에 사건이 빠져 있어 타임라인에 없는 것: " + [g.miss ? "킬 " + g.miss + "개(전체 " + kt + "개)" : ""].concat(om.map(([n, c]) => n + " " + c + "개")).filter(Boolean).join(" · ") + ". 마지막 기록(킬 · 골드 · 피해 등)은 Riot 값이라 맞습니다.");
                return g;
            }
            /* 밴 10칸을 채운다: 적히지 않은 밴 = 노밴(사용자 확인 12/28). bans = Riot 이 적은 [차례, 진영, 챔피언] */
            function scrOrder(order, fp, bans) {
                const pk = order.filter((x) => x[0] === "p"); if (pk.length !== 10) return order;
                const a = fp || pk[0][1], b = a === "b" ? "r" : "b"; let B = bans;
                if (!B) {
                    const i = order.findIndex((x) => x[0] === "p"), one = order.slice(0, i), two = order.slice(i).filter((x) => x[0] === "b"), ps = (l, s, n) => { const v = l.filter((x) => x[1] === s).map((x) => x[2]); while (v.length < n) v.push(""); return v; };
                    const a1 = ps(one, a, 3), b1 = ps(one, b, 3), a2 = ps(two, a, 2), b2 = ps(two, b, 2); if (a1.length > 3 || b1.length > 3 || a2.length > 2 || b2.length > 2) return order;
                    B = [[1, a, a1[0]], [2, b, b1[0]], [3, a, a1[1]], [4, b, b1[1]], [5, a, a1[2]], [6, b, b1[2]], [7, b, b2[0]], [8, a, a2[0]], [9, b, b2[1]], [10, a, a2[1]]];
                }
                const f = (x) => ["b", x[1], x[2]]; return B.filter((x) => x[0] <= 6).map(f).concat(pk.slice(0, 6), B.filter((x) => x[0] > 6).map(f), pk.slice(6));
            }
            /* 룬 · 주문 이름과 그림(ddragon) — 아직 목록에 없는 새 룬은 이름만 */
            const SCR_RU0 = { 8359: "도벽", 8466: "타이탄의 화신" };
            async function scrRunes() {
                if (SCR.runes) return SCR.runes; const R = {}, S = {};
                try { const u = (f) => "https://ddragon.leagueoflegends.com/cdn/" + SCR.ddv + "/data/ko_KR/" + f + ".json", [r, s] = await Promise.all(["runesReforged", "summoner"].map(async (f) => (await fetch(u(f))).json())); r.forEach((y) => { R[y.id] = [y.name, y.icon]; y.slots.forEach((z) => z.runes.forEach((x) => { R[x.id] = [x.name, x.icon]; })); }); Object.values(s.data).forEach((x) => { S[x.key] = [x.name, x.image.full]; }); } catch (e) {}
                return (SCR.runes = { R, S });
            }
            const scrRuNm = (id) => ((SCR.runes && SCR.runes.R[id]) || [])[0] || SCR_RU0[id] || "룬 " + id;
            const SCR_RUI = { 8359: "/img/misc/rune_8359.png", 8466: "/img/misc/rune_8466.png" };   // ddragon 목록에 그림이 없는 룬(12/28 Code · 사용자가 준 그림)
            const scrRuImg = (id, t) => { const x = (SCR.runes && SCR.runes.R[id]) || (SCR_RUI[id] ? [scrRuNm(id), null] : null); t = esc(t || scrRuNm(id)); return x ? '<img class="ru" src="' + (x[1] ? "https://ddragon.leagueoflegends.com/cdn/img/" + x[1] : SCR_RUI[id]) + '" data-it="1" data-fb="' + esc(scrRuNm(id)) + '" alt="' + t + '" title="' + t + '" loading="lazy">' : '<span class="itx" title="' + t + '">' + esc(scrRuNm(id)) + "</span>"; };
            const scrSpImg = (id, n) => { const x = SCR.runes && SCR.runes.S[id]; return x ? '<img src="https://ddragon.leagueoflegends.com/cdn/' + SCR.ddv + "/img/spell/" + x[1] + '" data-it="1" alt="' + esc(x[0]) + '" title="' + esc(x[0]) + " · " + n + '번 씀" loading="lazy">' : ""; };
            /* 피해 */
            const SCR_ST = [["st", "champLevel", "레벨"], ["st", "largestKillingSpree", "최다 연속 킬"], ["st", "largestMultiKill", "최다 다중 킬"], ["ch", "soloKills", "솔로 킬"], ["st", "totalDamageDealtToChampions", "챔피언 피해"], ["st", "physicalDamageDealtToChampions", "챔피언 피해 · 물리"], ["st", "magicDamageDealtToChampions", "챔피언 피해 · 마법"], ["st", "trueDamageDealtToChampions", "챔피언 피해 · 고정"], ["st", "totalDamageDealt", "전체 피해(미니언 · 몹 포함)"], ["st", "damageDealtToTurrets", "포탑 피해"], ["st", "damageDealtToEpicMonsters", "용 · 바론 등 피해"], ["st", "damageDealtToObjectives", "오브젝트 피해"], ["st", "totalDamageTaken", "받은 피해"], ["st", "physicalDamageTaken", "받은 피해 · 물리"], ["st", "magicDamageTaken", "받은 피해 · 마법"], ["st", "trueDamageTaken", "받은 피해 · 고정"], ["st", "damageSelfMitigated", "줄인 피해"], ["st", "totalHeal", "회복"], ["st", "totalHealsOnTeammates", "아군 회복"], ["st", "totalDamageShieldedOnTeammates", "아군 보호막"], ["st", "timeCCingOthers", "군중 제어(초)"], ["st", "totalTimeSpentDead", "죽어 있던 시간(초)"], ["st", "longestTimeSpentLiving", "가장 오래 산 시간(초)"], ["st", "goldEarned", "번 골드"], ["st", "goldSpent", "쓴 골드"], ["ch", "bountyGold", "현상금 골드"], ["st", "totalMinionsKilled", "미니언"], ["st", "neutralMinionsKilled", "정글 몹"], ["ch", "laneMinionsFirst10Minutes", "10분 라인 CS"], ["ch", "jungleCsBefore10Minutes", "10분 정글 CS"], ["ch", "maxCsAdvantageOnLaneOpponent", "맞라인 최대 CS 앞섬"], ["ch", "maxLevelLeadLaneOpponent", "맞라인 최대 레벨 앞섬"], ["st", "totalAllyJungleMinionsKilled", "자기 정글 몹"], ["st", "totalEnemyJungleMinionsKilled", "뺏은 정글 몹"], ["ch", "scuttleCrabKills", "바위게"], ["ch", "turretPlatesTaken", "포탑 방패"], ["st", "turretTakedowns", "포탑 관여"], ["ch", "dragonTakedowns", "용 관여"], ["ch", "baronTakedowns", "바론 관여"], ["st", "visionScore", "시야 점수"], ["st", "wardsPlaced", "와드"], ["st", "wardsKilled", "제거"], ["st", "visionWardsBoughtInGame", "제어 와드 구매"], ["ch", "controlWardTimeCoverageInRiverOrEnemyHalf", "제어 와드 유지율(강 · 상대 쪽)"], ["ch", "skillshotsHit", "논타깃 적중"], ["ch", "skillshotsDodged", "논타깃 회피"], ["st", "spell1Casts", "Q 사용"], ["st", "spell2Casts", "W 사용"], ["st", "spell3Casts", "E 사용"], ["st", "spell4Casts", "R 사용"], ["ch", "pickKillWithAlly", "아군과 끊어 낸 킬"], ["ch", "outnumberedKills", "수적으로 밀릴 때 킬"], ["ch", "teleportTakedowns", "순간이동 뒤 킬 관여"]];
            const scrRt = (d, k) => (d.rt && (d.rt.st[k] || d.rt.ch[k])) || Array(10).fill(0);
            function scrVD(C) {
                const { d, off, oth } = C; if (!d.rt) return '<div class="mut">Riot 요약 파일(end_state_summary_riot_….json)을 함께 넣으면 챔피언 피해량 · 룬이 나옵니다.</div>';
                const T = scrRt(d, "totalDamageDealtToChampions"), K = ["physicalDamageDealtToChampions", "magicDamageDealtToChampions", "trueDamageDealtToChampions"].map((k) => scrRt(d, k)), mx = Math.max(...T, 1), sm = (f) => T.slice(f, f + 5).reduce((a, b) => a + b, 0), G = (i) => d.players[i].g, min = d.dur / 60;
                const col = (f) => '<div><h5><span class="' + (f === off ? "us" : "") + '">' + esc(f === off ? "HLE" : C.them) + '</span> <small>합 ' + scrNum(sm(f)) + "</small></h5>" + [0, 1, 2, 3, 4].map((j) => { const i = f + j; return '<div class="db"><div class="dbn">' + C.pc(i) + '</div><div class="dbb" title="물리 ' + scrNum(K[0][i]) + " · 마법 " + scrNum(K[1][i]) + " · 고정 " + scrNum(K[2][i]) + '">' + K.map((k, n) => '<i class="d' + n + '" style="width:' + (100 * k[i] / mx).toFixed(2) + '%"></i>').join("") + '</div><div class="dbv"><b>' + scrNum(T[i]) + "</b> <span class=\"mut\">" + Math.round(100 * T[i] / (sm(f) || 1)) + "%</span></div></div>"; }).join("") + "</div>";
                const rows = [["챔피언 피해 차", (i, e) => scrDG(T[i] - T[e])], ["분당 피해", (i, e) => Math.round(T[i] / min) + ' <span class="mut">vs ' + Math.round(T[e] / min) + "</span>"], ["골드당 피해", (i, e) => (T[i] / (G(i) || 1)).toFixed(2) + ' <span class="mut">vs ' + (T[e] / (G(e) || 1)).toFixed(2) + "</span>"], ["피해 비중", (i, e) => Math.round(100 * T[i] / (sm(off) || 1)) + '% <span class="mut">vs ' + Math.round(100 * T[e] / (sm(oth) || 1)) + "%</span>"]].concat([["포탑 피해", "damageDealtToTurrets"], ["받은 피해", "totalDamageTaken"], ["줄인 피해", "damageSelfMitigated"], ["군중 제어(초)", "timeCCingOthers"]].map(([n, k]) => { const v = scrRt(d, k); return [n, (i, e) => scrNum(v[i]) + ' <span class="mut">vs ' + scrNum(v[e]) + "</span>"]; }));
                let h = '<div class="v2">' + col(off) + col(oth) + '</div><div class="lg"><span><i class="d0"></i>물리</span><span><i class="d1"></i>마법</span><span><i class="d2"></i>고정</span></div><h5>맞라인 비교 <small>HLE vs 상대</small></h5><div style="overflow-x:auto"><table class="gt"><thead><tr><th>라인</th><th>맞상대</th>' + rows.map((r) => '<th class="n">' + r[0] + "</th>").join("") + "</tr></thead><tbody>" + [0, 1, 2, 3, 4].map((j) => "<tr><td>" + SCR_LK[j] + "</td><td>" + '<span class="ics">' + C.ic(off + j) + '</span> <span class="mut">vs</span> <span class="ics">' + C.ic(oth + j) + "</span>" + "</td>" + rows.map((r) => '<td class="n">' + r[1](off + j, oth + j) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
                const I = [0, 1, 2, 3, 4].map((j) => off + j).concat([0, 1, 2, 3, 4].map((j) => oth + j)), L = SCR_ST.filter(([a, k]) => d.rt[a] && d.rt[a][k]), fm = (v) => (Number.isInteger(v) ? scrNum(v) : v.toFixed(2));
                h += '<details class="allst"><summary>경기 끝 기록 모두 보기 <span class="mut">' + L.length + '가지</span></summary><div style="overflow-x:auto"><table class="gt"><thead><tr><th>기록</th>' + I.map((i, n) => '<th class="n' + (n === 5 ? " br" : "") + '">' + C.ic(i) + "<br>" + C.nm(i) + "</th>").join("") + "</tr></thead><tbody>" + L.map(([a, k, n]) => { const v = d.rt[a][k], m = Math.max(...v); return "<tr><td>" + n + "</td>" + I.map((i, x) => '<td class="n' + (x === 5 ? " br" : "") + '">' + (v[i] === m && m > 0 ? "<b>" + fm(v[i]) + "</b>" : fm(v[i])) + "</td>").join("") + "</tr>"; }).join("") + '</tbody></table></div><div class="mut nt">굵은 글씨 = 열 명 중 가장 높음</div></details>';
                h += '<h5>룬 · 주문</h5><div class="rul">' + [0, 1, 2, 3, 4].flatMap((j) => [off + j, oth + j]).map((i) => { const r = d.rt.ru[i], s = d.rt.sp[i]; return '<div class="ruo"><div>' + C.pc(i) + '</div><span class="ics">' + scrSpImg(s[0], s[1]) + scrSpImg(s[2], s[3]) + '</span><span class="ics its rur">' + r.r.map((x) => scrRuImg(x)).join("") + "</span></div>"; }).join("") + "</div>";
                return h;
            }
            /* ── GRID 기록 화면 ── */
            const SCR_LK = ["탑", "정글", "미드", "원딜", "서포터"], SCR_OK = { tower: "포탑", inhibitor: "억제기", dragon: "용", grub: "유충", herald: "전령", baron: "바론", atakhan: "아타칸" };
            const scrMS = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"), scrNum = (n) => (n || 0).toLocaleString("ko-KR"), scrSg = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toLocaleString("ko-KR");
            const scrDG = (d) => '<span class="' + (d > 0 ? "w" : d < 0 ? "l" : "mut") + '">' + scrSg(d) + "</span>";
            async function scrItems() {   // 아이템 영문 이름 → 번호 · 한글 이름(ddragon)
                if (SCR.items) return SCR.items;
                const by = {}, ko = {};
                try {
                    const u = (l) => "https://ddragon.leagueoflegends.com/cdn/" + SCR.ddv + "/data/" + l + "/item.json", [en, kr] = await Promise.all(["en_US", "ko_KR"].map(async (l) => (await (await fetch(u(l))).json()).data));
                    Object.keys(en).map(Number).sort((a, b) => a - b).forEach((id) => { const x = en[id], n = scrNorm(x.name); ko[id] = (kr[id] || x).name; if (n && !(n in by) && (!x.maps || x.maps["11"])) by[n] = id; });
                    SCR.itd = scrItDb(en);
                } catch (e) {}
                return (SCR.items = { by, ko });
            }
            const SCR_IT0 = { "Eye of the Herald": "전령의 눈" }, SCR_ITI = { "Eye of the Herald": 1, 3513: 1, 1104: 1 };   // 아이템 목록에 없는 전령의 눈 = 사용자가 준 그림(12/28)
            const scrItQ = (v) => typeof v === "number" && /퀘스트 보상/.test((SCR.items && SCR.items.ko[v]) || "");   // 라인 임무 보상 칸은 아이템 줄에서 뺀다
            const scrItImg = (v) => SCR_ITI[v] ? '<img src="/img/misc/item_3513.png" data-it="1" alt="전령의 눈" title="전령의 눈" loading="lazy">' : typeof v === "number" ? '<img src="https://ddragon.leagueoflegends.com/cdn/' + SCR.ddv + "/img/item/" + v + '.png" data-it="1" alt="' + esc((SCR.items && SCR.items.ko[v]) || v) + '" title="' + esc((SCR.items && SCR.items.ko[v]) || v) + '" loading="lazy">' : '<span class="itx" title="' + esc(SCR_IT0[v] || v) + '">' + esc(SCR_IT0[v] || v) + "</span>";
            /* 읽은 경기 → 표 한 줄 */
            function scrGridOur(g) {
                const h = ["blue", "red"].filter((s) => g.teams[s] && /hanwha/i.test(g.teams[s].name));
                return h.length === 1 ? h[0] : h.length === 2 ? (["blue", "red"].find((s) => !/academy|challengers|youth/i.test(g.teams[s].name)) || "blue") : "";
            }
            function scrGridRow(g, our) {
                const opp = our === "blue" ? "red" : "blue", o = our[0], pk = (s) => g.players.filter((p) => p.s === s[0]).map((p) => p.c), bn = (s) => g.order.filter((x) => x[0] === "b" && x[1] === s[0]).map((x) => x[2]).filter(Boolean);
                const d = new Date(Date.parse(g.start) + 324e5).toISOString(), v = /^(\d+)\.(\d+)/.exec(g.ver || ""), off = o === "b" ? 0 : 5, lead = (m) => g.at[m] ? [0, 1, 2, 3, 4].map((i) => g.at[m].g[off + i] - g.at[m].g[5 - off + i]) : null;
                const detail = { v: 3, src: "grid", grid: { id: g.id, start: g.start, ver: g.ver }, our,
                    sum: { fp: g.fp ? g.fp === o : null, g10: lead(10), g15: lead(15), g20: lead(20), t: d.slice(11, 16), dur: g.wd || g.dur, rt: g.rt ? 1 : 0, ln: 1, vw: g.vw && g.vw.length ? 1 : 0, ds: g.rt ? [0, 1, 2, 3, 4].map((i) => Math.round(1000 * g.players[off + i].cd / (g.teams[our].cd || 1)) / 10) : null } };
                return { played_on: d.slice(0, 10), opp: scrOppNm(g.teams[opp].name), set_no: null, patch: v ? (+v[1] < 20 ? +v[1] + 10 : +v[1]) + "." + (+v[2]) : null, side: our, result: g.win === our ? "W" : "L", dur_min: Math.max(5, Math.min(90, Math.round((g.wd || g.dur) / 60))),
                    our_picks: pk(our), opp_picks: pk(opp), our_bans: bn(our), opp_bans: bn(opp), tags: [], note: null, shots: [], detail };
            }
            async function scrGridFiles(files) {
                const G = SCR.grid || (SCR.grid = { list: [], errs: [], riot: [] }); G.busy = true; G.errs = []; G.note = []; G.det = G.det || []; scrGridDraw();
                await scrChamps(); const it = await scrItems(), ids = {}; SCR.champs.forEach((c) => { ids[scrNorm(c.id)] = c.id; });
                const champ = (n) => { const k = scrNorm(n); return SCR_ALIAS[k] || ids[k] || (SCR.champs.length ? "" : String(n).replace(/[^A-Za-z]/g, "")); }, item = (n) => it.by[scrNorm(n)] || String(n).slice(0, 40);
                for (const f of files) {
                    try {
                        const buf = await f.arrayBuffer(), h = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)), zip = h[0] === 0x50 && h[1] === 0x4b;
                        const parts = zip ? (await scrUnzip(buf)).filter(([n]) => /\.jsonl?$/i.test(n)) : [[f.name, new Uint8Array(buf)]];
                        if (!parts.length) throw new Error("안에 읽을 파일이 없습니다");
                        for (const [, b] of parts) {
                            const txt = new TextDecoder().decode(b); let one = null;
                            if (/^\s*\{/.test(txt) && /"frameInterval"\s*:/.test(txt.slice(0, 4000))) { let D = null; try { D = scrWardIn(JSON.parse(txt)); } catch (e) {} if (!D) throw new Error("와드 파일을 읽지 못했습니다"); if (D.len < 600) G.note.push(f.name + " — 10분이 안 되는 경기(재경기)라 뺐습니다"); else G.det = G.det.filter((x) => x.t0 !== D.t0).concat(Object.assign(D, { file: f.name })); continue; }
                            if (/^\s*\{/.test(txt) && /"participants"\s*:/.test(txt.slice(0, 4e5)) && !/"seriesState/.test(txt.slice(0, 4e5))) { try { one = scrRiotIn(JSON.parse(txt), champ); } catch (e) {} }
                            if (one) { G.riot = G.riot.filter((x) => x.set !== one.set || x.t !== one.t).concat(Object.assign(one, { file: f.name })); continue; }
                            const gs = scrGridParse(txt, champ, item);
                            if (!gs.length) throw new Error("경기 기록이 들어 있지 않습니다(시작하지 않은 방)");
                            gs.forEach((g) => { const our = scrGridOur(g); G.list = G.list.filter((x) => x.g.id !== g.id); G.list.push({ g, our, on: g.done, file: f.name, txt }); });
                        }
                    } catch (e) { G.errs.push([f.name, e.message || String(e)]); }
                }
                for (const R of G.riot.slice()) {   // 짝 맞추기: 같은 챔피언 열 명 · 시작 시각 30분 안
                    let x = G.list.find((y) => scrRiotFit(y.g, R));
                    if (!x) {   // 사건 파일은 이미 저장했고 요약만 나중에 넣은 때
                        try { await scrLoad(); for (const r of SCR.rows.filter((r) => r.gid && r.side && [[r.side[0], r.our_picks], [r.side === "blue" ? "r" : "b", r.opp_picks]].flatMap(([s, l]) => (l || []).map((c) => s + c)).sort().join() === R.set)) { await scrFull(r); const g = await scrUnz(r.detail.z); if (scrRiotFit(g, R)) { x = { g, our: r.detail.our, on: true, file: R.file }; G.list.push(x); break; } } } catch (e) {}
                        if (!x) continue;
                    }
                    try {
                        if (x.g.est && x.txt) { const f = {}; f[x.g.id] = scrRiotOff(x.g, R); x.g = scrGridParse(x.txt, champ, item, f).find((g) => g.id === x.g.id) || x.g; }
                        const wasDone = x.g.done; scrRiotMerge(x.g, R); if (!wasDone && x.g.done) x.on = true; G.riot = G.riot.filter((y) => y !== R);
                    } catch (e) { G.errs.push([R.file, "합치지 못했습니다: " + (e.message || e)]); }
                }
                G.riot.forEach((R) => G.errs.push([R.file, "짝이 되는 GRID 파일(events_…_grid)을 함께 넣어 주세요"]));
                for (const D of G.det.slice()) {   // 와드 파일: 함께 넣은 경기 → 이미 저장된 경기 차례로 시작 시각이 같은 것을 찾는다
                    try {
                        let x = G.list.find((y) => scrWardFit(y.g.start, D));
                        if (!x) { await scrLoad(); const r = SCR.rows.find((q) => q.gid && q.st && scrWardFit(q.st, D)); if (!r) continue; await scrFull(r); const g = await scrUnz(r.detail.z); delete g.lfix; x = { g, our: r.detail.our, on: true, file: D.file }; G.list.push(x); }
                        scrWardMerge(x.g, D); G.det = G.det.filter((y) => y !== D);
                    } catch (e) { G.det = G.det.filter((y) => y !== D); G.errs.push([D.file, "와드를 넣지 못했습니다: " + (e.message || e)]); }
                }
                G.det.forEach((D) => G.errs.push([D.file, "시작 시각이 같은 경기가 없습니다 — 그 경기의 GRID 파일(events_…_grid)을 함께 넣어 주세요"]));
                G.list.sort((a, b) => a.g.start.localeCompare(b.g.start)); G.busy = false; scrGridDraw();
            }
            const scrGridSaved = (id) => (SCR.rows || []).find((r) => r.gid === id);
            function scrGridDraw() {
                const R = scrR(), box = R && R.querySelector("[data-a=gridbox]"); if (!box) return;
                const G = SCR.grid || { list: [], errs: [], riot: [] };
                let h = G.busy ? '<div class="mut" role="status" style="margin-top:12px">읽는 중…</div>' : "";
                G.errs.forEach(([n, m]) => { h += '<div class="err" style="margin-top:10px">' + esc(n) + " — " + esc(m) + "</div>"; });
                (G.note || []).forEach((n) => { h += '<div class="mut" style="margin-top:10px">' + esc(n) + "</div>"; });
                G.list.forEach((x, i) => {
                    const g = x.g, bl = g.teams.blue, rd = g.teams.red, dup = scrGridSaved(g.id);
                    const row = x.our ? scrGridRow(g, x.our) : null;
                    h += '<div class="card gcard"><div class="row"><label class="row" style="gap:8px;cursor:pointer"><input type="checkbox" data-on="' + i + '"' + (x.on && g.done && x.our ? " checked" : "") + (g.done && x.our ? "" : " disabled") + '><b style="font-size:15px;color:#fff">' + (row ? esc(row.played_on.slice(5).replace("-", "/")) + " " + row.detail.sum.t + " · " + esc(row.opp) : esc(bl.name) + " : " + esc(rd.name)) + "</b></label>"
                        + (row && g.done ? '<span class="' + (row.result === "W" ? "w" : "l") + '">' + (row.result === "W" ? "승" : "패") + '</span><span class="side ' + x.our + '">' + (x.our === "blue" ? "블루" : "레드") + '</span><span class="mut">' + scrMS(g.wd || g.dur) + " · 패치 " + esc(row.patch || "?") + " · 킬 " + g.teams[x.our].k + " : " + g.teams[x.our === "blue" ? "red" : "blue"].k + "</span>" : '<span class="err">' + (g.done ? "HLE가 어느 팀인지 고르세요" : "파일에 경기 끝이 없습니다 — 결과를 고르면 저장할 수 있습니다") + "</span>")
                        + '<button type="button" class="btn" data-rm="' + i + '" style="margin-left:auto;padding:4px 10px" aria-label="목록에서 빼기">빼기</button></div>';
                    if (!x.our && g.done) h += '<div class="seg" style="max-width:420px;margin-top:10px">' + ["blue", "red"].map((s) => '<button type="button" class="' + s + '" data-our="' + i + '" data-v="' + s + '">' + esc(g.teams[s].name) + "</button>").join("") + "</div>";
                    if (x.our && !g.done) h += '<div class="seg" style="max-width:260px;margin-top:10px" role="group" aria-label="결과">' + [["W", "승"], ["L", "패"]].map(([v, t]) => '<button type="button" data-res="' + i + '" data-v="' + v + '">HLE ' + t + "</button>").join("") + "</div>";
                    if (row) h += '<div class="gpk"><span class="mut">HLE</span><span class="ics">' + row.our_picks.map((c) => scrImg(c)).join("") + '</span><span class="mut">상대</span><span class="ics">' + row.opp_picks.map((c) => scrImg(c)).join("") + "</span></div>";
                    if (!g.rt) h += '<div class="warn">Riot 요약 파일(end_state_summary_riot_….json)이 없습니다 — 함께 넣으면 챔피언 피해량 · 룬이 들어가고, 킬 수도 정확해집니다(GRID 파일은 킬이 빠질 때가 있음).</div>';
                    if ((g.vw || []).length) h += '<div class="mut" style="margin-top:8px">와드 ' + g.vw.length / 7 + "개</div>";
                    if (x.pick) h += '<div class="warn">결과는 직접 고른 값입니다 <button type="button" class="btn" data-unres="' + i + '" style="padding:3px 10px;margin-left:6px">다시 고르기</button></div>';
                    g.warn.forEach((w) => { h += '<div class="warn">' + esc(w) + "</div>"; });
                    if (dup) h += '<div class="warn">이미 저장된 경기입니다 — 저장하면 숫자만 새로 바뀌고 메모 · 태그는 남습니다.</div>';
                    h += "</div>";
                });
                const n = G.list.filter((x) => x.on && x.g.done && x.our).length;
                if (G.list.length) h += '<div class="row" style="margin-top:12px"><button type="button" class="btn pri" data-a="gsave"' + (n && !G.busy ? "" : " disabled") + ">" + n + '경기 저장</button><span class="mut" data-a="gmsg" role="status"></span></div>';
                box.innerHTML = h; scrFixImgs(box);
                box.querySelectorAll("[data-on]").forEach((c) => c.addEventListener("change", () => { G.list[+c.dataset.on].on = c.checked; scrGridDraw(); }));
                box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { G.list.splice(+b.dataset.rm, 1); scrGridDraw(); }));
                box.querySelectorAll("[data-our]").forEach((b) => b.addEventListener("click", () => { const x = G.list[+b.dataset.our]; x.our = b.dataset.v; x.on = true; scrGridDraw(); }));
                box.querySelectorAll("[data-unres]").forEach((b) => b.addEventListener("click", () => { const x = G.list[+b.dataset.unres]; x.g.done = x.pick = false; x.g.win = ""; scrGridDraw(); }));
                box.querySelectorAll("[data-res]").forEach((b) => b.addEventListener("click", () => { const x = G.list[+b.dataset.res]; x.g.win = b.dataset.v === "W" ? x.our : x.our === "blue" ? "red" : "blue"; x.g.done = x.pick = x.on = true; scrGridDraw(); }));
                const sv = box.querySelector("[data-a=gsave]"); if (sv) sv.addEventListener("click", scrGridSave);
            }
            async function scrGridSave() {
                const G = SCR.grid, box = scrR().querySelector("[data-a=gridbox]"), msg = box.querySelector("[data-a=gmsg]"), btn = box.querySelector("[data-a=gsave]");
                const L = G.list.filter((x) => x.on && x.g.done && x.our); btn.disabled = true; SCR.saving = true; let ok = 0, lastId = null;
                try {
                    await scrLoad(true);
                    for (const x of L) {
                        msg.className = "mut"; msg.textContent = "저장하는 중… " + (ok + 1) + "/" + L.length;
                        const b = scrGridRow(x.g, x.our), dup = scrGridSaved(x.g.id), hd = { "Content-Type": "application/json", Prefer: "return=representation" };
                        if (dup) { const f = await rest("scrim1_games?select=detail&id=eq." + dup.id), od = f && f[0] && f[0].detail; if (od && od.rv) b.detail.rv = od.rv; if (od && od.z && od.sum && od.sum.vw && !(x.g.vw || []).length) { const og = await scrUnz(od.z), to = og.players.map((p) => x.g.players.findIndex((q) => q.s === p.s && q.c === p.c)); if (og.vw && !to.includes(-1)) { x.g.vw = og.vw.map((v, k) => (k % 7 === 1 ? to[v] : v)); b.detail.sum.vw = 1; } }   /* 와드 파일 없이 다시 올려도 넣어 둔 와드는 남김 */ if (od && od.sum && od.sum.rt && !x.g.rt) { ok++; x.saved = true; lastId = dup.id; continue; } }   // 적어 둔 복기는 그대로
                        await scrPack(b.detail, x.g);
                        let res;
                        if (dup) { delete b.tags; delete b.note; delete b.shots; delete b.set_no; res = await rest("scrim1_games?id=eq." + dup.id, { method: "PATCH", headers: hd, body: JSON.stringify(b) }); }
                        else {   // 세트 번호 = 그날 같은 상대와 몇 번째 경기인가
                            const same = SCR.rows.filter((r) => r.played_on === b.played_on && r.opp === b.opp), n = Math.max(0, ...same.map((r) => r.set_no || 0)) + 1;
                            b.set_no = n <= 9 ? n : null; res = await rest("scrim1_games", { method: "POST", headers: hd, body: JSON.stringify(b) });
                        }
                        const row = res && res[0]; if (!row) throw new Error("저장 권한이 없습니다");
                        try { await scrPsave(Object.assign({}, row, { detail: b.detail }), x.g); } catch (e) { SCR.pfail = (SCR.pfail || 0) + 1; }   // 선수 지표(못 넣어도 경기는 저장됨 — PC 수집 스크립트가 다시 채운다)
                        row.gid = x.g.id; row.st = x.g.start; row.sum = b.detail.sum; SCR.rows = scrSetSort(SCR.rows.filter((r) => r.id !== row.id).concat(row)); lastId = row.id; ok++; x.saved = true;
                        logEvent("스크림 기록", row.played_on + " " + row.opp + (row.set_no ? " " + row.set_no : "") + " " + row.result + " · GRID");
                    }
                    SCR.grid = null; SCR.rows = null; window.dispatchEvent(new CustomEvent("hle-scrim-change"));
                    SCR.view = L.length === 1 ? lastId : null; await scrTab("list", true); SCR.ps = null; scrToast(ok + "경기를 저장했습니다" + (SCR.pfail ? " · 선수 지표 " + SCR.pfail + "경기는 넣지 못했습니다" : "")); SCR.pfail = 0;
                } catch (e) {
                    G.list = G.list.filter((x) => !x.saved); scrGridDraw(); const m = scrR().querySelector("[data-a=gmsg]");
                    const t = (ok ? ok + "경기는 저장했고, 나머지는 " : "") + "저장하지 못했습니다: " + (e.message || e); if (m) { m.className = "err"; m.textContent = t; } else scrToast(t);
                } finally { SCR.saving = false; }
            }
            /* 경기 전체 기록 줄여 담기(gzip → base64): 서버 칸 하나가 32KB 까지라서 */
            const SCR_MAX = 31500, scrBytes = (o) => new TextEncoder().encode(JSON.stringify(o)).length;
            const scrPipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());
            async function scrZip(o) { const u = await scrPipe(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream("gzip")); let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
            /* 선수 자리는 앞 순간과의 차이로 적어 줄인다: pp = { t: [초 차이…], v: [선수마다 x 차이…, y 차이…] } */
            function scrPosIn(g, gap) {
                const T = [], R = []; g.pt.forEach((t, i) => { if (T.length && t - T[T.length - 1] < gap) return; T.push(t); R.push(g.pos[i]); }); const v = [];
                for (let i = 0; i < 10; i++) for (let a = 0; a < 2; a++) { let p = 0; R.forEach((r) => { const c = r[i] ? r[i][a] : p; v.push(c - p); p = c; }); }
                return { t: T.map((t, i) => (i ? t - T[i - 1] : t)), v };
            }
            function scrPosOut(g) {
                const p = g.pp; if (!p) return g; const n = p.t.length; let c = 0; g.pt = p.t.map((d) => (c += d)); g.pos = p.t.map(() => Array.from({ length: 10 }, () => [0, 0]));
                for (let i = 0, k = 0; i < 10; i++) for (let a = 0; a < 2; a++) { let s = 0; for (let j = 0; j < n; j++) g.pos[j][i][a] = s += p.v[k++]; } delete g.pp; return g;
            }
            async function scrUnz(z) { const b = atob(z), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const g = scrPosOut(JSON.parse(new TextDecoder().decode(await scrPipe(u, new DecompressionStream("gzip"))))); if (scrLaneFix(g)) g.lfix = 1; return g; }
            async function scrPack(d, g) {   // 아주 긴 경기면 덜 중요한 것부터 뺀다(뺀 것은 화면에 적힌다)
                const G = JSON.parse(JSON.stringify(g)); delete G.lfix; const fine = !!(g.pt && g.pt.length && g.pt.length === (g.pos || []).length), gaps = [2, 3, 5, 10, 20], cut = [["선수 자리", () => { G.pos = []; G.pt = []; delete G.pp; }], ["없어진 아이템", () => { G.log.it = G.log.it.filter((x) => x[2] !== "l"); }], ["몬스터 나온 때", () => { G.log.sp = []; }], ["분마다 선수별 골드", () => { G.pg = []; }], ["화면에 안 쓰는 Riot 숫자", () => { if (G.rt) ["st", "ch"].forEach((a) => Object.keys(G.rt[a]).forEach((k) => { if (!SCR_ST.some((x) => x[0] === a && x[1] === k)) delete G.rt[a][k]; })); }], ["궁극기 · 레벨업 시각", () => { G.log.ab = []; G.log.lv = []; }], ["아이템 구매 순서", () => { G.log.it = []; }]];
                if (fine) { G.pp = scrPosIn(g, 1); G.pos = []; G.pt = []; }   // 넘치면 자리 간격부터 2 · 3 · 5 · 10 · 20초로 늘린다
                for (;;) {
                    d.z = await scrZip(G); if (scrBytes(d) <= SCR_MAX - 300 || !cut.length) break;
                    if (fine && gaps.length) { G.pp = scrPosIn(g, gaps.shift()); continue; }
                    const [n, f] = cut.shift(); f(); G.warn.push("기록이 커서 「" + n + "」은(는) 뺐습니다");
                }
                if (scrBytes(d) > SCR_MAX) throw new Error("기록이 너무 큽니다(" + Math.round(scrBytes(d) / 1024) + "KB)");
                return d;
            }
            /* ── 스크림 상세 화면(12/28) ── */
            const SCR_NPC = { baron: "바론", riftHerald: "전령", atakhan: "아타칸", oceanDrake: "바다 용", chemtechDrake: "화학공학 용", hextechDrake: "마법공학 용", infernalDrake: "화염 용", mountainDrake: "대지 용", cloudDrake: "바람 용", elderDrake: "장로 용", riftScuttlerTop: "위 바위게", riftScuttlerBot: "아래 바위게" };
            const scrNpc = (n) => SCR_NPC[n] || (/^voidGrub/.test(n) ? "공허 유충" : n);
            const scrK = (v) => (v / 1000).toFixed(1) + "k";
            /* 경기 하나에서 화면이 함께 쓰는 값 */
            function scrCtx(d, r) {
                const o = r.detail.our === "blue" ? "b" : "r", off = o === "b" ? 0 : 5, oth = 5 - off, us = "HLE", them = r.opp, A = d.teams[r.detail.our], B = d.teams[r.detail.our === "blue" ? "red" : "blue"];
                const D = d.gold.map((g) => (g ? (o === "b" ? g[0] - g[1] : g[1] - g[0]) : null)), who = (s) => (s === o ? us : them);
                const nm = (i) => (i >= 0 && d.players[i] ? esc(d.players[i].n) : ""), ic = (i) => (i >= 0 && d.players[i] ? scrImg(d.players[i].c) : ""), pc = (i) => (i >= 0 && d.players[i] ? '<span class="pc">' + ic(i) + "<b>" + nm(i) + "</b></span>" : '<span class="mut">처형</span>');
                const tag = (s) => '<b class="' + (s === o ? "us" : "op") + '">' + esc(who(s)) + "</b>";
                const ob = (x) => (x[2] === "tower" || x[2] === "inhibitor" ? (x[4] ? esc(x[4]) + " " : "") + SCR_OK[x[2]] : (x[4] ? esc(x[4]) + " " : "") + (x[2] === "grub" ? "공허 유충" : SCR_OK[x[2]]));
                const fights = []; let c = null; d.kills.forEach((k) => { if (c && k[0] - c.e <= 20) { c.e = k[0]; c.k.push(k); } else { if (c && c.k.length >= 3) fights.push(c); c = { s: k[0], e: k[0], k: [k] }; } }); if (c && c.k.length >= 3) fights.push(c);
                const fb0 = !!d.kills[0] && (!d.rt || d.rt.fb < 0 || d.rt.fb === d.kills[0][2]);
                return { d, r, o, off, oth, us, them, A, B, D, who, nm, ic, pc, tag, ob, fights, fb0, L: d.log || {} };
            }
            /* 첫 킬: Riot 기록과 타임라인의 첫 킬이 다르면 시각 없이 이름만 */
            const scrFb = (C) => { const { d } = C; if (!d.rt || d.rt.fb < 0) return ""; const i = d.rt.fb; return C.tag(d.players[i].s) + " · " + C.pc(i) + (d.rt.fa.length ? ' <span class="mut">어시스트 ' + d.rt.fa.map(C.nm).join(" · ") + "</span>" : "") + ' <span class="mut">(시각은 파일에 없음)</span>'; };
            /* 요약: 팀 기록 · 핵심 순간 */
            function scrV2(C) {
                const { d, o, A, B, D, tag, ob } = C, bar = (k, a, b, f) => { const m = Math.max(a || 0, b || 0, 1); return '<div class="tb"><b class="' + (a > b ? "hi" : "") + '">' + (f || scrNum)(a || 0) + '</b><i class="a"><u style="width:' + 100 * (a || 0) / m + '%"></u></i><span>' + k + '</span><i><u style="width:' + 100 * (b || 0) / m + '%"></u></i><b class="' + (b > a ? "hi" : "") + '">' + (f || scrNum)(b || 0) + "</b></div>"; };
                let h = '<div class="v2"><div><div class="tbh"><b class="us">HLE</b><b>' + esc(C.them) + "</b></div>" + bar("킬", A.k, B.k) + bar("어시스트", A.a, B.a) + bar("골드", A.gold, B.gold, scrK) + bar("CS", A.cs, B.cs) + bar("경험치", A.xp, B.xp, scrK) + bar("포탑", A.tower, B.tower) + bar("포탑 방패", A.plate, B.plate) + bar("억제기", A.inh, B.inh) + bar("용", A.dragon, B.dragon) + bar("공허 유충", A.grub, B.grub) + bar("전령", A.herald, B.herald) + bar("바론", A.baron, B.baron) + bar("바위게", A.scut, B.scut) + bar("시야 점수", A.vs, B.vs) + (d.rt ? bar("와드", ...[C.off, C.oth].map((f) => scrRt(d, "wardsPlaced").slice(f, f + 5).reduce((a, b) => a + b, 0))) : "") + bar("제거", A.wd, B.wd) + (d.rt ? bar("챔피언 피해", A.cd, B.cd, scrK) : bar("전체 피해", A.dmg, B.dmg, scrK)) + bar("받은 피해", A.tk, B.tk, scrK);
                const pp = [["HLE", A.pp], [C.them, B.pp]].filter((x) => (x[1] || []).length); if (pp.length) h += '<div class="mut" style="margin-top:8px;font-size:12px">바론 버프 동안 번 골드 차 — ' + pp.map(([n, v]) => esc(n) + " " + v.map((x) => scrSg(x)).join(" · ")).join(" / ") + "</div>";
                const km = [], add = (t, k, x) => km.push([t, k, x]), k0 = d.kills[0]; if (C.fb0) add(k0[0], "첫 킬", tag(k0[1]) + " — " + C.pc(k0[2]) + " → " + C.pc(k0[3]));
                [["tower", "첫 포탑"], ["dragon", "첫 용"], ["grub", "첫 공허 유충"], ["herald", "전령"]].forEach(([k, n]) => { const x = d.obj.find((y) => y[2] === k); if (x) add(x[0], n, tag(x[1]) + (k === "tower" || k === "dragon" ? " · " + ob(x) : "")); });
                d.obj.filter((x) => x[2] === "baron" || x[2] === "atakhan" || x[4] === "장로").forEach((x) => add(x[0], ob(x), tag(x[1]))); C.fights.forEach((f) => { const a = f.k.filter((k) => k[1] === o).length; add(f.s, "교전", "HLE " + a + " : " + (f.k.length - a) + " " + esc(C.them)); });
                Object.keys(d.at).forEach((m) => add(m * 60, m + "분 골드 차", scrDG([0, 1, 2, 3, 4].reduce((s, i) => s + d.at[m].g[C.off + i] - d.at[m].g[C.oth + i], 0))));
                for (let i = D.length - 1; i > 0; i--) if (D[i] !== null && D[i - 1] !== null && Math.sign(D[i]) !== Math.sign(D[i - 1]) && i >= 5) { add(i * 60, "마지막 골드 역전", tag(D[i] > 0 ? o : o === "b" ? "r" : "b") + " 앞서기 시작"); break; }
                (d.pz || []).forEach((p) => add(p[0], "일시정지", p[1] + "초")); km.sort((a, b) => a[0] - b[0]); if (!C.fb0 && scrFb(C)) km.unshift([null, "첫 킬", scrFb(C)]);
                return h + '</div><div><h5>핵심 순간</h5><div class="km">' + km.map((k) => '<div><span class="tm">' + (k[0] === null ? "—" : scrMS(k[0])) + '</span><span class="mut">' + k[1] + "</span><span>" + k[2] + "</span></div>").join("") + "</div></div></div>";
            }
            /* 밴픽: 페이즈마다 왼쪽 = 선픽 팀 */
            function scrV3(C) {
                const { d, o } = C; if (!d.order.length) return '<div class="mut">파일에 밴픽 기록이 없습니다.</div>';
                const a = d.fp || "b", b = a === "b" ? "r" : "b", ph = []; let nb = 0, np = 0;
                d.order.forEach((x) => { const l = ph[ph.length - 1], y = [x[0] === "b" ? ++nb : ++np, x]; if (l && l.k === x[0]) l.a.push(y); else ph.push({ k: x[0], a: [y] }); });
                const cell = ([n, x]) => { const i = x[0] === "p" ? d.players.findIndex((p) => p.s === x[1] && p.c === x[2]) : -1; return '<div class="dc ' + (x[0] === "b" ? "bn" : "pp") + (x[1] === o ? " us" : "") + '"><small>' + n + "</small>" + (x[2] ? scrImg(x[2]) : "") + "<span><b>" + (x[2] ? esc(scrNm(x[2])) : "노밴") + "</b>" + (i >= 0 ? "<em>" + SCR_LK[d.players[i].l] + " · " + esc(d.players[i].n) + "</em>" : "") + "</span></div>"; };
                const hd = (s) => '<div class="dh"><b class="' + (s === o ? "us" : "") + '">' + esc(C.who(s)) + '</b> <span class="side ' + (s === "b" ? "blue" : "red") + '">' + (s === "b" ? "블루" : "레드") + '</span> <span class="mut">' + (s === a ? "선픽" : "후픽") + "</span></div>"; const cnt = { b: 0, p: 0 };
                return '<div class="dr2">' + hd(a) + hd(b) + ph.map((p) => '<div class="dp">' + (p.k === "b" ? "밴 " : "픽 ") + ++cnt[p.k] + "페이즈</div><div>" + p.a.filter((x) => x[1][1] === a).map(cell).join("") + "</div><div>" + p.a.filter((x) => x[1][1] === b).map(cell).join("") + "</div>").join("") + '</div><div class="mut nt">숫자 = 차례 · 주황 테두리 = HLE</div>';
            }
            /* 선수 */
            function scrV4(C) {
                const { d, off, oth } = C, min = d.dur / 60, M = d.at[15], sum = (f, k) => d.players.slice(f, f + 5).reduce((s, p) => s + p[k], 0) || 1, ul = (i) => (C.L.ab || []).filter((x) => x[1] === i && x[2] === "R").length;
                const plate = (p) => (p.ob || []).reduce((n, x) => n + (/^destroyTurretPlate/.test(x[0]) ? x[1] : 0), 0);
                const rt = d.rt, W = scrRt(d, "wardsPlaced"), sub = (x) => '<br><span class="mut">' + x + "</span>", TH = (l) => l.map((x) => "<th" + (/^(라인|선수|룬|마지막)/.test(x) ? "" : ' class="n"') + ">" + x + "</th>").join("");
                const td = (i, e, f, q) => [].concat(["<b>" + q.k + " / " + q.d + " / " + q.a + "</b>" + sub("KDA " + ((q.k + q.a) / Math.max(1, q.d)).toFixed(1)), Math.round(100 * (q.k + q.a) / sum(f, "k")) + "%", q.cs + sub((q.cs / min).toFixed(1) + "/분"), ], rt ? [] : [scrNum(q.mn) + sub("정글 " + q.jg)], [scrNum(q.g) + sub(Math.round(100 * q.g / sum(f, "g")) + "%"), scrNum(q.xp), M ? scrDG(M.g[i] - M.g[e]) : "—", rt ? "<b>" + scrNum(q.cd) + "</b>" + sub(Math.round(100 * q.cd / sum(f, "cd")) + "%") : scrNum(q.dmg) + sub(Math.round(100 * q.dmg / sum(f, "dmg")) + "%"), scrNum(q.tk), q.vs + sub(rt ? "와드 " + W[i] + " · 제거 " + q.wd : "제거 " + q.wd)], rt ? [] : [plate(q), ul(i)]).map((x) => '<td class="n">' + x + "</td>").join("");
                const tb = (f, s) => '<tr class="th2"><td colspan="15"><b class="' + (s === C.o ? "us" : "") + '">' + esc(C.who(s)) + '</b> <span class="side ' + (s === "b" ? "blue" : "red") + '">' + (s === "b" ? "블루" : "레드") + "</span></td></tr>" + d.players.slice(f, f + 5).map((q, j) => { const i = f + j, e = f === off ? oth + j : off + j;
                    return "<tr><td>" + SCR_LK[q.l] + '</td><td><span class="ch">' + scrImg(q.c) + "<span><b>" + esc(q.n) + "</b>" + sub((q.lv ? q.lv + "레벨 · " : "") + esc(scrNm(q.c))) + "</span></span></td>" + td(i, e, f, q) + (rt ? '<td><span class="ics rp">' + scrRuImg(rt.ru[i].r[0], "룬: " + rt.ru[i].r.map(scrRuNm).join(" · ")) + scrSpImg(rt.sp[i][0], rt.sp[i][1]) + scrSpImg(rt.sp[i][2], rt.sp[i][3]) + "</span></td>" : "") + '<td><span class="ics its">' + q.it.filter((v) => !scrItQ(v)).map(scrItImg).join("") + "</span></td></tr>"; }).join("");
                return '<div style="overflow-x:auto"><table class="gt"><thead><tr>' + TH(["라인", "선수", "K / D / A", "킬 관여", "CS"].concat(rt ? [] : ["미니언"], ["골드", "경험치", "15분 골드 차", rt ? "챔피언 피해" : "전체 피해", "받은 피해", "시야"]).concat(rt ? ["룬 · 주문"] : ["방패", "궁극기"], ["마지막 아이템"])) + "</tr></thead><tbody>" + tb(off, C.o) + tb(oth, C.o === "b" ? "r" : "b") + "</tbody></table></div>" + (rt ? "" : '<div class="mut nt">전체 피해 = 미니언 · 정글 몹까지 더한 값(챔피언에게 준 피해가 아님) · 방패 = 포탑 방패 · 궁극기 = 쓴 횟수</div>');
            }
            /* 골드 흐름 */
            function scrV5(C) {
                const { d, o, off, oth, D } = C, min = d.dur / 60, ok = D.map((v, i) => [i, v]).filter((x) => x[1] !== null); let h = "";
                if (ok.length > 2) {
                    const W = Math.max(330, Math.min(1220, (C.w || 900) - 34)), H = W < 600 ? 190 : 230, L = 46, R = 12, T = 18, Bt = 26, mx = Math.max(1000, ...ok.map((x) => Math.abs(x[1]))) * 1.08, X = (m) => L + (W - L - R) * m / Math.max(1, min), Y = (v) => T + (H - T - Bt) * (1 - (v + mx) / (2 * mx)), z = Y(0), pt = ok.map(([m, v]) => X(m).toFixed(1) + "," + Y(v).toFixed(1)), st = mx > 9000 ? 4000 : mx > 4000 ? 2000 : 1000;
                    const area = "M" + X(ok[0][0]).toFixed(1) + "," + z + "L" + pt.join("L") + "L" + X(ok[ok.length - 1][0]).toFixed(1) + "," + z + "Z"; let g = "";
                    for (let v = -Math.floor(mx / st) * st; v <= mx; v += st) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="rgba(255,255,255,' + (v ? ".07" : ".32") + ')"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + (v > 0 ? "+" : v < 0 ? "−" : "") + (v ? Math.abs(v) / 1000 + "k" : "0") + "</text>";
                    for (let m = 5; m < min; m += 5) g += '<text x="' + X(m) + '" y="' + (H - 8) + '" text-anchor="middle">' + m + "분</text>";
                    h += '<svg class="gg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="분마다 HLE 골드에서 상대 골드를 뺀 값"><defs><clipPath id="gu"><rect width="' + W + '" height="' + z + '"/></clipPath><clipPath id="gd"><rect y="' + z + '" width="' + W + '" height="' + H + '"/></clipPath></defs>' + g + '<path d="' + area + '" fill="rgba(243,115,33,.3)" clip-path="url(#gu)"/><path d="' + area + '" fill="rgba(140,150,165,.3)" clip-path="url(#gd)"/><polyline points="' + pt.join(" ") + '" fill="none" stroke="#f3f3f3" stroke-width="1.8"/>'
                        + d.obj.filter((x) => ["dragon", "baron", "herald", "inhibitor", "atakhan"].includes(x[2])).map((x) => { const u = x[1] === o, y = u ? T : H - Bt - 2; return '<g><title>' + scrMS(x[0]) + " " + esc(C.who(x[1])) + " " + C.ob(x) + '</title><circle cx="' + X(x[0] / 60).toFixed(1) + '" cy="' + y + '" r="8" fill="#262624" stroke="' + (u ? "#f37321" : "#aab2bd") + '" stroke-width="2"/><text x="' + X(x[0] / 60).toFixed(1) + '" y="' + (y + 4) + '" text-anchor="middle" style="fill:#fff;font-weight:800">' + { dragon: "용", baron: "바", herald: "전", inhibitor: "억", atakhan: "아" }[x[2]] + "</text></g>"; }).join("") + '</svg><div class="mut nt">위 = HLE가 앞섬 · 아래 = 상대가 앞섬 · 원 = 용 · 전령 · 바론 · 억제기</div>';
                }
                const ms = Object.keys(d.at).map(Number).sort((a, b) => a - b), G = (m, i) => d.at[m].g[off + i] - d.at[m].g[oth + i], I5 = [0, 1, 2, 3, 4];
                if (ms.length) h += '<h5>라인별 골드 차 <small>HLE − 상대</small></h5><div style="overflow-x:auto"><table class="gt"><thead><tr><th>라인</th><th>맞상대</th>' + ms.map((m) => '<th class="n">' + m + "분</th>").join("") + "</tr></thead><tbody>" + I5.map((i) => "<tr><td>" + SCR_LK[i] + "</td><td>" + C.pc(off + i) + ' <span class="mut">vs</span> ' + C.pc(oth + i) + "</td>" + ms.map((m) => '<td class="n">' + scrDG(G(m, i)) + "</td>").join("") + "</tr>").join("") + "<tr><td><b>팀</b></td><td></td>" + ms.map((m) => '<td class="n"><b>' + scrDG(I5.reduce((s, i) => s + G(m, i), 0)) + "</b></td>").join("") + "</tr></tbody></table></div>";
                const sn = (d.snap || []).filter((s) => s[0] >= 120); if (sn.length) h += '<h5>중간 기록 <small>파일에 CS · 경험치가 적힌 시각마다 · HLE − 상대</small></h5><div style="overflow-x:auto"><table class="gt"><thead><tr><th>라인</th>' + sn.map((s) => '<th class="n">' + scrMS(s[0]) + " CS</th><th class=\"n\">경험치</th>").join("") + "</tr></thead><tbody>" + I5.map((i) => "<tr><td>" + SCR_LK[i] + "</td>" + sn.map((s) => [1, 2].map((k) => '<td class="n">' + scrDG(s[1][off + i][k] - s[1][oth + i][k]) + "</td>").join("")).join("") + "</tr>").join("") + "</tbody></table></div>";
                return h || '<div class="mut">골드 기록이 없습니다.</div>';
            }
            /* 타임라인 */
            const SCR_TL = [["m", "주요"], ["all", "전체"], ["k", "킬"], ["o", "오브젝트"], ["t", "포탑 · 억제기"], ["p", "방패 · 바위게"], ["i", "아이템"], ["u", "궁극기"], ["e", "그 밖"]];
            function scrV6(C) {
                const { d, L, pc, tag, ob } = C, E = [], add = (t, c, s, k, x) => E.push([t, c, s, k, x]);
                d.kills.forEach((k, i) => add(k[0], "k", k[1], i || !C.fb0 ? "킬" : "첫 킬", pc(k[2]) + ' <span class="mut">→</span> ' + pc(k[3]) + (k[4].length ? ' <span class="mut">어시스트 ' + k[4].map(C.nm).join(" · ") + "</span>" : "")));
                d.obj.forEach((x) => add(x[0], x[2] === "tower" || x[2] === "inhibitor" ? "t" : "o", x[1], x[2] === "grub" ? "유충" : SCR_OK[x[2]], "<b>" + ob(x) + "</b>" + (x[3] >= 0 ? " " + pc(x[3]) : "")));
                const sd = (i) => (i < 5 ? "b" : "r"); (L.pl || []).forEach((x) => add(x[0], "p", x[1], "방패", x[3] + " 포탑 방패" + (x[2] >= 0 ? " " + pc(x[2]) : ""))); (L.sc || []).forEach((x) => add(x[0], "p", x[1], "바위게", x[3] + " 바위게" + (x[2] >= 0 ? " " + pc(x[2]) : "")));
                (L.ab || []).forEach((x) => add(x[0], "u", sd(x[1]), "궁극기", pc(x[1]))); (L.mk || []).forEach((x) => add(x[0], "k", sd(x[1]), "연속", pc(x[1]) + " " + ({ 2: "더블 킬", 3: "트리플 킬", 4: "쿼드라 킬", 5: "펜타 킬" }[x[2]] || x[2] + "연속")));
                scrBuys(L.it).forEach((g) => add(g.t, "i", sd(g.p), "아이템", pc(g.p) + ' <span class="ics its">' + g.a.map(scrBuyImg).join("") + "</span>"));
                (L.lv || []).forEach((x) => add(x[0], "e", sd(x[1]), "레벨업", pc(x[1]))); const ef = {}; (L.ef || []).forEach((x) => { const k = x[0] + "|" + sd(x[1]) + "|" + x[2]; (ef[k] = ef[k] || []).push(x[1]); });
                Object.keys(ef).forEach((k) => { const [t, s, n] = k.split("|"); add(+t, "e", s, "효과", esc({ "Hand of Baron": "바론 버프", "Aspect of the Dragon": "장로 용 버프" }[n] || n) + ' <span class="mut">' + ef[k].map(C.nm).join(" · ") + "</span>"); });
                const sp = {}; (L.sp || []).forEach((x) => { const k = x[0] + "|" + scrNpc(x[1]); sp[k] = (sp[k] || 0) + 1; }); Object.keys(sp).forEach((k) => { const [t, n] = k.split("|"); add(+t, "e", "", "등장", esc(n) + (sp[k] > 1 ? " " + sp[k] + "마리" : "")); });
                (L.rs || []).forEach((x) => { const m = /^(blue|red)-(turret|inhibitor)-(top|mid|bot|base)/.exec(x[1]) || []; add(x[0], "e", m[1] ? m[1][0] : "", "재생성", ({ top: "탑 ", mid: "미드 ", bot: "바텀 ", base: "쌍둥이 " }[m[3]] || "") + (m[2] === "inhibitor" ? "억제기" : "포탑")); }); (d.pz || []).forEach((x) => add(x[0], "e", "", "일시정지", x[1] + "초"));
                E.sort((a, b) => a[0] - b[0]); const f = SCR.tlf || "m", on = (c, e) => c === "all" || e[1] === c || (c === "m" && "kot".includes(e[1])), n = (c) => E.filter((e) => on(c, e)).length; let fi = 0, x = "";
                E.filter((e) => on(f, e)).forEach((e) => {
                    if (f === "all" || f === "k" || f === "m") while (fi < C.fights.length && C.fights[fi].s <= e[0]) { const g = C.fights[fi++], a = g.k.filter((k) => k[1] === C.o).length, b = g.k.length - a; x += '<div class="fg2"><b>' + scrMS(g.s) + " – " + scrMS(g.e) + " 교전</b> HLE " + a + " : " + b + " " + esc(C.them) + ' <span class="' + (a > b ? "w" : a < b ? "l" : "mut") + '">' + (a > b ? "이김" : a < b ? "짐" : "같음") + "</span></div>"; }
                    x += '<div class="tl ' + (e[2] === C.o ? "us" : "op") + '"><span class="tm">' + scrMS(e[0]) + '</span><span class="ty">' + e[3] + '</span><span class="who">' + (e[2] ? esc(C.who(e[2])) : "") + '</span><span class="tx">' + e[4] + "</span></div>";
                });
                return '<div class="pills">' + SCR_TL.map(([k, t]) => '<button type="button" data-tlf="' + k + '" aria-pressed="' + (k === f) + '">' + t + " " + n(k) + "</button>").join("") + '</div><div class="tll">' + (x || '<div class="mut">없음</div>') + "</div>" + (f === "e" ? '<div class="mut nt">레벨업은 파일에 적힌 것만 나옵니다(빠진 것이 있음).</div>' : "");
            }
            /* 아이템: 한 번 집에 간 동안(20초 안) 산 것끼리 */
            function scrBuys(it) {
                const out = [], last = {}; (it || []).forEach(([t, p, k, v, t0]) => { if (k === "l" || v === "") return; let g = last[p]; if (!g || t - g.e > 20) { g = last[p] = { t, e: t, p, a: [], f: t0 }; out.push(g); } g.e = t; if (t0 === undefined) g.f = undefined; if (k === "u") { const i = g.a.map((x) => x[0] === "+" && x[1] === v).lastIndexOf(true); if (i >= 0) { g.a.splice(i, 1); return; } } g.a.push([k, v]); });
                return out.filter((g) => g.a.length);
            }
            const scrBuyImg = ([k, v]) => (k === "~" ? '<span class="gx" title="되짚은 구매">' + scrItImg(v) + "</span>" : k === "$" ? '<span class="itx gx" title="무엇을 샀는지 파일에 없음">' + scrNum(v) + "골드</span>" : k === "-" ? '<span class="sold" title="판매">' + scrItImg(v) + "</span>" : k === "u" ? '<span class="sold" title="구매 취소">' + scrItImg(v) + "</span>" : scrItImg(v));
            function scrV7(C) {
                const B = scrBuys(C.L.it); if (!B.length) return '<div class="mut">아이템 기록이 없습니다.</div>';
                return [C.off, C.oth].map((f) => '<h5><span class="' + (f === C.off ? "us" : "") + '">' + esc(f === C.off ? "HLE" : C.them) + "</span></h5>" + [0, 1, 2, 3, 4].map((j) => '<div class="bl"><div class="bn2">' + C.pc(f + j) + '</div><div class="bs">' + B.filter((g) => g.p === f + j).map((g) => '<span class="b1"><small>' + (g.f !== undefined ? scrMS(g.f) + "~" : "") + scrMS(g.t) + '</small><span class="ics its">' + g.a.map(scrBuyImg).join("") + "</span></span>").join("") + "</div></div>").join("")).join("") + '<div class="mut nt">흐린 것 = 판 아이템' + (C.L.it.some((x) => x[2] === "~") ? " · 점선 = 파일에 구매 기록이 빠져, 그때 쓴 골드와 가진 아이템으로 되짚은 것" : "") + (C.L.it.some((x) => x[2] === "$") ? " · 「골드」 = 쓴 것은 맞지만 무엇을 샀는지 파일에 없는 것" : "") + "</div>";
            }
            /* 위치: 킬이 난 자리 · 선수 자리(파일에 적힌 순간마다 · 12/28 사용자 「최대한 잘게」) */
            const scrPT = (d, m) => (d.pt && d.pt.length ? d.pt[m] : m * 60);   // 예전에 담은 기록은 1분 간격
            function scrSpread(L, W) {   // 칸(41×18px)끼리 겹치지 않을 때까지 밀어냄 · 지도 밖으로는 안 나감
                const w = 41, h = 18; for (let n = 0; n < 160; n++) { let mv = 0;
                    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, ox = w - Math.abs(dx), oy = h - Math.abs(dy); if (ox <= 0.5 || oy <= 0.5) continue; mv = 1; if (oy <= ox) { const s = (dy < 0 || (dy === 0 && i > j) ? -1 : 1) * oy / 2; a.y -= s; b.y += s; } else { const s = (dx < 0 ? -1 : 1) * ox / 2; a.x -= s; b.x += s; } }
                    L.forEach((p) => { p.x = Math.max(w / 2 + 1, Math.min(W - w / 2 - 1, p.x)); p.y = Math.max(h / 2 + 1, Math.min(W - h / 2 - 1, p.y)); }); if (!mv) break; }
                return L;
            }
            function scrV8(C) {
                const { d, o } = C, S = 300; if (SCR.mapw && (d.vw || []).length) return scrVW(C); if (SCR.mapm !== undefined && SCR.mapm !== null && (d.pos || []).length) return scrVP(C);
                if (!d.kills.some((k) => k[5] !== null && k[5] !== undefined) && !(d.pos || []).length) return '<div class="mut">위치 기록이 없습니다.</div>'; let x = "";
                /* 13호: 같은 곳에서 난 킬의 시각이 서로 덮던 것 — 겹치면 조금씩 벌려 놓는다(지도 폭 기준 칸 크기로 셈) */
                const W = Math.min(580, Math.max(250, innerWidth - 60)), sp = scrSpread(d.kills.filter((k) => k[5] !== null && k[5] !== undefined).map((k) => ({ k, x: W * k[5] / S, y: W * (1 - k[6] / S), x0: W * k[5] / S, y0: W * (1 - k[6] / S) })), W); 
                /* 밀려난 시각은 실제 자리에 점을 찍고 선으로 이음 */
                x += '<svg class="kl" viewBox="0 0 ' + W + " " + W + '" aria-hidden="true">' + sp.filter((p) => Math.hypot(p.x - p.x0, p.y - p.y0) > 7).map((p) => { const c = p.k[1] === o ? "#f58a45" : "#e4e7ec", f = (v) => v.toFixed(1); return '<path d="M' + f(p.x0) + " " + f(p.y0) + "L" + f(p.x) + " " + f(p.y) + '" stroke="' + c + '"/><circle cx="' + f(p.x0) + '" cy="' + f(p.y0) + '" r="3" fill="' + c + '"/>'; }).join("") + "</svg>";
                sp.forEach(({ k, x: px, y: py }) => { const u = k[1] === o; x += '<span class="kd ' + (u ? "us" : "op") + '" style="left:' + (100 * px / W).toFixed(2) + "%;top:" + (100 * py / W).toFixed(2) + '%" title="' + scrMS(k[0]) + " " + (C.nm(k[2]) || "처형") + " → " + C.nm(k[3]) + '">' + scrMS(k[0]) + "</span>"; });
                return '<div class="mapw">' + scrMapImg(x) + '<div class="mapc">' + scrMapPills(C, "k") + '<div class="mut nt">시각 = 킬이 난 때 · 주황 = HLE 킬 · 회색 = 상대 킬 · 자리 = 쓰러진 선수 · 겹치면 점(실제 자리)에서 선으로 벌림</div></div></div>';
            }
            const SCR_SEC = [["sum", "요약", scrV2], ["draft", "밴픽", scrV3], ["pl", "선수", scrV4], ["dmg", "피해", scrVD], ["gold", "골드 흐름", scrV5], ["tl", "타임라인", scrV6], ["item", "아이템", scrV7], ["map", "위치", scrV8]];
            const scrSec = (k, n, body) => '<details class="card sec" data-sec="' + k + '"' + ((SCR.shut || {})[k] ? "" : " open") + "><summary>" + n + '</summary><div class="secb" data-body="' + k + '">' + body + "</div></details>";
            const scrNav = (rows) => '<div class="snav pills">' + rows.map(([k, n]) => '<button type="button" data-go="' + k + '">' + n + "</button>").join("") + '<button type="button" data-a="fold">' + (rows.every(([k]) => (SCR.shut || {})[k]) ? "모두 펼치기" : "모두 접기") + "</button></div>";
            function scrSecBind(bd, C, r) {
                const all = () => [...bd.querySelectorAll("details.sec")], fb = bd.querySelector("[data-a=fold]"), lab = () => { fb.textContent = all().every((x) => !x.open) ? "모두 펼치기" : "모두 접기"; };
                all().forEach((x) => x.addEventListener("toggle", () => { (SCR.shut = SCR.shut || {})[x.dataset.sec] = !x.open; lab(); }));
                fb.addEventListener("click", () => { const o = all().every((x) => !x.open); all().forEach((x) => { x.open = o; }); });
                bd.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { const x = bd.querySelector('[data-sec="' + b.dataset.go + '"]'); x.open = true; const nav = bd.querySelector(".snav"); bd.scrollTop += x.getBoundingClientRect().top - bd.getBoundingClientRect().top - nav.offsetHeight - 10; }));
                bd.querySelectorAll("[data-see]").forEach((b) => b.addEventListener("click", () => { SCR.view = +b.dataset.see; SCR.mapm = null; scrDetail(bd, SCR.view); bd.scrollTop = 0; }));
                if (!C) return;
                const re = (k, f) => { const b = bd.querySelector('[data-body="' + k + '"]'); b.innerHTML = f(C); scrImgs(b); wire(b); };
                const wire = (b) => {
                    b.querySelectorAll("[data-tlf]").forEach((x) => x.addEventListener("click", () => { SCR.tlf = x.dataset.tlf; re("tl", scrV6); bd.querySelector('[data-tlf="' + SCR.tlf + '"]').focus({ preventScroll: true }); }));
                    scrMapBind(C, b, re);
                };
                wire(bd);
            }
            function scrImgs(b) { scrFixImgs(b); b.querySelectorAll("img[data-it]").forEach((im) => im.addEventListener("error", () => { const t = document.createElement("span"); t.className = "itx"; t.title = im.alt; t.textContent = im.dataset.fb || im.alt; im.replaceWith(t); }, { once: true })); }
            /* ── 선수 지표(12/28 · 서버 표 scrim1_pstats — 경기 × 선수 한 줄) ── */
            const scrR1 = (v, n) => (v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 10 ** (n || 0)) / 10 ** (n || 0));
            /* 경기 한 줄 → 선수 10줄(PC 수집 스크립트와 같은 셈) */
            function scrPstats(row, g) {
                const our = row.detail.our, min = g.dur / 60, rt = g.rt || null, R = (a, k, i) => (rt && rt[a] && rt[a][k] ? rt[a][k][i] : null), nm = (s) => (s === our ? "HLE" : row.opp || scrOppNm(g.teams[s].name)), won = (s) => (row.result === "W" || row.result === "L" ? (s === our) === (row.result === "W") : g.win === s);   // 상대 이름 · 승패를 고친 경기는 고친 값으로
                return g.players.map((p, i) => {
                    const s = p.s === "b" ? "blue" : "red", o = s === "blue" ? "red" : "blue", e = i < 5 ? i + 5 : i - 5, T = g.teams[s], gd = (m) => (g.at && g.at[m] ? scrR1(g.at[m].g[i] - g.at[m].g[e]) : null), lm = R("ch", "laneMinionsFirst10Minutes", i), jm = R("ch", "jungleCsBefore10Minutes", i), cd = rt ? p.cd : null;
                    return { game_id: row.id, slot: i, played_on: row.played_on, patch: row.patch, team: nm(s), vs_team: nm(o), is_our: s === our, side: s, win: won(s), lane: p.l, player: String(p.n || "?").slice(0, 40), champ: p.c || "?", vs_champ: (g.players[e] || {}).c || null, dur_s: g.dur,
                        lv: p.lv || null, k: p.k, d: p.d, a: p.a, kp: scrR1(100 * (p.k + p.a) / (T.k || 1), 1), cs: p.cs, cspm: scrR1(p.cs / min, 1), cs10: rt && (lm !== null || jm !== null) ? scrR1((lm || 0) + (jm || 0)) : null, gold: p.g, gold_share: scrR1(100 * p.g / (T.gold || 1), 1), gpm: scrR1(p.g / min, 1), xp: p.xp || null, gd10: gd(10), gd15: gd(15), gd20: gd(20),
                        dmg: cd, dmg_share: rt ? scrR1(100 * cd / (T.cd || 1), 1) : null, dpm: rt ? scrR1(cd / min, 1) : null, dmg_per_gold: rt ? scrR1(cd / (p.g || 1), 2) : null, taken: rt ? p.tk : null, mitigated: scrR1(R("st", "damageSelfMitigated", i)), turret_dmg: scrR1(R("st", "damageDealtToTurrets", i)), cc_s: scrR1(R("st", "timeCCingOthers", i)),
                        vision: rt ? p.vs : null, wards_placed: scrR1(R("st", "wardsPlaced", i)), wards_killed: rt ? p.wd : null, ctrl_wards: scrR1(R("st", "visionWardsBoughtInGame", i)), solo_kills: scrR1(R("ch", "soloKills", i)), plates: scrR1(R("ch", "turretPlatesTaken", i)), fb: rt ? rt.fb === i || (rt.fa || []).includes(i) : null, has_riot: !!rt, src_at: row.updated_at };
                });
            }
            const scrPsave = (row, g) => rest("scrim1_pstats?on_conflict=game_id,slot", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(scrPstats(row, g)) });
            async function scrPload(force) {
                if (SCR.ps && !force) return SCR.ps; let out = [];
                for (let o = 0; o < 40000; o += 1000) { const p = (await rest("scrim1_pstats?select=*&order=played_on.desc,game_id.desc,slot&limit=1000&offset=" + o)) || []; out = out.concat(p); if (p.length < 1000) break; }
                return (SCR.ps = out);
            }
            const SCR_PF0 = { team: "HLE", lane: "", player: "", champ: "", vs: "", patch: "", days: 0, win: "" };
            /* 여러 경기 → 한 줄. 분당 값은 경기 시간으로 무게를 두고, 나머지는 경기 평균 */
            function scrPagg(L) {
                const n = L.length, sum = (k) => L.reduce((s, r) => s + (+r[k] || 0), 0), av = (k) => { const v = L.filter((r) => r[k] !== null && r[k] !== undefined); return v.length ? v.reduce((s, r) => s + (+r[k]), 0) / v.length : null; };
                const pm = (k) => { const v = L.filter((r) => r[k] !== null && r[k] !== undefined && r.dur_s), t = v.reduce((s, r) => s + r.dur_s, 0) / 60; return t ? v.reduce((s, r) => s + (+r[k]), 0) / t : null; }, rt = L.filter((r) => r.dmg !== null && r.dmg !== undefined);
                const w = L.filter((r) => r.win).length, fb = L.filter((r) => r.fb !== null && r.fb !== undefined);
                return { n, w, wr: 100 * w / n, kda: (sum("k") + sum("a")) / Math.max(1, sum("d")), k: av("k"), d: av("d"), a: av("a"), kp: av("kp"), cspm: pm("cs"), cs10: av("cs10"), gd10: av("gd10"), gd15: av("gd15"), gd20: av("gd20"), dpm: pm("dmg"), ds: av("dmg_share"), dpg: rt.length ? rt.reduce((s, r) => s + r.dmg, 0) / Math.max(1, rt.reduce((s, r) => s + r.gold, 0)) : null, vspm: pm("vision"), solo: av("solo_kills"),
                    gpm: pm("gold"), gs: av("gold_share"), lv: av("lv"), taken: pm("taken"), mit: pm("mitigated"), tur: av("turret_dmg"), cc: av("cc_s"), wp: av("wards_placed"), wk: av("wards_killed"), cw: av("ctrl_wards"), plates: av("plates"), fb: fb.length ? 100 * fb.filter((r) => r.fb).length / fb.length : null };
            }
            const scrPv = (v, d, u) => (v === null || v === undefined ? '<span class="mut">—</span>' : v.toLocaleString("ko-KR", { minimumFractionDigits: d, maximumFractionDigits: d }) + (u || ""));
            const SCR_PC = [["n", "경기", (x) => x.n], ["wr", "승률", (x) => Math.round(x.wr) + "%"], ["kda", "KDA", (x) => "<b>" + x.kda.toFixed(2) + "</b>"], ["kp", "킬 관여", (x) => scrPv(x.kp, 0, "%")], ["cspm", "분당 CS", (x) => scrPv(x.cspm, 1)], ["cs10", "10분 CS", (x) => scrPv(x.cs10, 1)], ["gd15", "15분 골드 차", (x) => (x.gd15 === null ? scrPv(null) : scrDG(Math.round(x.gd15)))], ["dpm", "분당 피해", (x) => scrPv(x.dpm, 0)], ["ds", "피해 비중", (x) => scrPv(x.ds, 1, "%")], ["dpg", "골드당 피해", (x) => scrPv(x.dpg, 2)], ["vspm", "분당 시야", (x) => scrPv(x.vspm, 2)], ["solo", "게임당 솔로킬", (x) => scrPv(x.solo, 2)]];
            async function scrStat(bd) {
                bd.innerHTML = '<div class="empty">불러오는 중…</div>';
                try { await scrPload(); } catch (e) { bd.innerHTML = '<div class="empty"><b class="err">선수 지표를 불러오지 못했습니다.</b>' + esc(e.message || e) + '<br><br><button class="btn" data-a="retry">다시 시도</button></div>'; bd.querySelector("[data-a=retry]").onclick = () => { SCR.ps = null; scrStat(bd); }; return; }
                if (SCR.tab === "stat") { scrStatDraw(bd); scrHeal(); }
            }
            function scrStatDraw(bd) {
                const F = SCR.pf || (SCR.pf = Object.assign({}, SCR_PF0)), A = SCR.ps || [], S = SCR.psort || (SCR.psort = ["", -1]);
                if (!A.length) { bd.innerHTML = '<div class="empty"><b>아직 선수 지표가 없습니다.</b>GRID 파일로 넣은 경기가 여기에 모입니다.</div>'; return; }
                const t0 = F.days ? new Date(Date.now() + 324e5 - F.days * 864e5).toISOString().slice(0, 10) : "", hit = (r, skip) => (skip === "team" || !F.team || r.team === F.team) && (skip === "lane" || F.lane === "" || r.lane === +F.lane) && (skip === "player" || !F.player || r.player === F.player) && (skip === "champ" || !F.champ || r.champ === F.champ) && (skip === "vs" || !F.vs || r.vs_team === F.vs) && (skip === "patch" || !F.patch || r.patch === F.patch) && (!t0 || r.played_on >= t0) && (F.win === "" || r.win === (F.win === "W"));
                const opts = (k, f) => { const m = {}; A.filter((r) => hit(r, k)).forEach((r) => { const v = r[f]; if (v) m[v] = (m[v] || 0) + 1; }); if (F[k] && !(F[k] in m)) m[F[k]] = 0; return Object.keys(m); }, sel = (k, n, L) => '<label class="f">' + n + '<select data-p="' + k + '">' + L.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(F[k]) === String(v) ? " selected" : "") + ">" + esc(t) + "</option>").join("") + "</select></label>", ko = (a, b) => a.localeCompare(b, "ko");
                let h = '<div class="pfs">' + sel("team", "팀", [["", "전체"]].concat(opts("team", "team").sort((a, b) => (b === "HLE") - (a === "HLE") || ko(a, b)).map((v) => [v, v]))) + sel("lane", "라인", [["", "전체"]].concat(SCR_LK.map((n, i) => [i, n]))) + sel("player", "선수", [["", "전체"]].concat(opts("player", "player").sort(ko).map((v) => [v, v]))) + sel("champ", "챔피언", [["", "전체"]].concat(opts("champ", "champ").sort((a, b) => ko(scrNm(a), scrNm(b))).map((v) => [v, scrNm(v)])))
                    + sel("vs", "상대 팀", [["", "전체"]].concat(opts("vs", "vs_team").sort(ko).map((v) => [v, v]))) + sel("patch", "패치", [["", "전체"]].concat(opts("patch", "patch").sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map((v) => [v, v]))) + sel("days", "기간", [[0, "전체"], [7, "최근 7일"], [14, "최근 14일"], [30, "최근 30일"]]) + sel("win", "승패", [["", "전체"], ["W", "승"], ["L", "패"]]) + '<button type="button" class="btn" data-a="pclr">초기화</button></div>';
                const G = {}; A.filter((r) => hit(r)).forEach((r) => { const k = r.team + "|" + r.player; (G[k] = G[k] || []).push(r); });
                const rows = Object.keys(G).map((k) => { const L = G[k], c = [0, 0, 0, 0, 0]; L.forEach((r) => c[r.lane]++); const x = scrPagg(L); return Object.assign(x, { key: k, team: L[0].team, player: L[0].player, lane: c.indexOf(Math.max(...c)), L }); });
                rows.sort((a, b) => S[0] ? (a[S[0]] === null) - (b[S[0]] === null) || S[1] * (a[S[0]] - b[S[0]]) || a.lane - b.lane : (b.team === "HLE") - (a.team === "HLE") || ko(a.team, b.team) || a.lane - b.lane || b.n - a.n);
                const ng = new Set(A.filter((r) => hit(r)).map((r) => r.game_id)).size;
                h += '<div class="card" style="overflow-x:auto"><h4>선수 지표 <span class="mut">' + ng + "경기 · 선수 " + rows.length + "명</span></h4>";
                if (!rows.length) h += '<div class="mut">이 조건에 맞는 기록이 없습니다.</div>';
                else h += '<table class="gt pst"><thead><tr><th>라인</th><th>선수</th>' + SCR_PC.map(([k, n]) => '<th class="n" aria-sort="' + (S[0] === k ? (S[1] < 0 ? "descending" : "ascending") : "none") + '"><button type="button" data-so="' + k + '">' + n + (S[0] === k ? (S[1] < 0 ? " ▼" : " ▲") : "") + "</button></th>").join("") + "</tr></thead><tbody>"
                    + rows.map((x) => '<tr class="go' + (SCR.pp === x.key ? " on" : "") + '" tabindex="0" data-pk="' + esc(x.key) + '" aria-expanded="' + (SCR.pp === x.key) + '"><td>' + SCR_LK[x.lane] + "</td><td><b>" + esc(x.player) + '</b> <span class="mut">' + esc(x.team) + "</span></td>" + SCR_PC.map((c) => '<td class="n">' + c[2](x) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
                h += "</div>"; const P = rows.find((x) => x.key === SCR.pp); if (P) h += scrStatOne(P); else if (rows.length) h += '<div class="mut nt">선수를 누르면 챔피언별 · 경기별 기록이 나옵니다.</div>';
                bd.innerHTML = h; scrImgs(bd);
                bd.querySelectorAll("[data-p]").forEach((s) => s.addEventListener("change", () => { const k = s.dataset.p; F[k] = k === "days" ? +s.value : s.value; if (k === "team") F.player = ""; scrStatDraw(bd); const e = bd.querySelector('[data-p="' + k + '"]'); if (e) e.focus({ preventScroll: true }); }));
                bd.querySelector("[data-a=pclr]").addEventListener("click", () => { SCR.pf = null; SCR.psort = null; SCR.pp = null; scrStatDraw(bd); });
                bd.querySelectorAll("[data-so]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.so; SCR.psort = S[0] === k ? (S[1] < 0 ? [k, 1] : ["", -1]) : [k, -1]; scrStatDraw(bd); const e = bd.querySelector('[data-so="' + k + '"]'); if (e) e.focus({ preventScroll: true }); }));
                const pick = (tr) => { SCR.pp = SCR.pp === tr.dataset.pk ? null : tr.dataset.pk; const y = bd.scrollTop, k = tr.dataset.pk; scrStatDraw(bd); bd.scrollTop = y; const e = [...bd.querySelectorAll("[data-pk]")].find((x) => x.dataset.pk === k); if (e) e.focus({ preventScroll: true }); };
                bd.querySelectorAll("[data-pk]").forEach((tr) => { tr.addEventListener("click", () => pick(tr)); tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(tr); } }); });
                bd.querySelectorAll("[data-gm]").forEach((tr) => { const go = () => { if (!SCR.rows.some((r) => r.id === +tr.dataset.gm)) return; SCR.view = +tr.dataset.gm; SCR.mapm = null; SCR.from = ["stat", bd.scrollTop]; scrTab("list", true); }; tr.addEventListener("click", go); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); }); });
            }
            function scrStatOne(P) {
                const T = [["K / D / A", [P.k, P.d, P.a].map((v) => v.toFixed(1)).join(" / ")], ["레벨", scrPv(P.lv, 1)], ["분당 골드", scrPv(P.gpm, 0)], ["골드 비중", scrPv(P.gs, 1, "%")], ["10분 골드 차", P.gd10 === null ? scrPv(null) : scrDG(Math.round(P.gd10))], ["20분 골드 차", P.gd20 === null ? scrPv(null) : scrDG(Math.round(P.gd20))], ["분당 받은 피해", scrPv(P.taken, 0)], ["분당 줄인 피해", scrPv(P.mit, 0)], ["포탑 피해", scrPv(P.tur, 0)], ["포탑 방패", scrPv(P.plates, 1)], ["군중 제어(초)", scrPv(P.cc, 1)], ["선취점 관여", scrPv(P.fb, 0, "%")], ["와드", scrPv(P.wp, 1)], ["제거", scrPv(P.wk, 1)], ["제어 와드", scrPv(P.cw, 1)]];
                const C = {}; P.L.forEach((r) => (C[r.champ] = C[r.champ] || []).push(r)); const cs = Object.keys(C).map((c) => Object.assign(scrPagg(C[c]), { c })).sort((a, b) => b.n - a.n || b.w - a.w), pick = ["n", "wr", "kda", "kp", "cspm", "gd15", "dpm", "ds"], PC = SCR_PC.filter((c) => pick.includes(c[0]));
                return '<div class="card pone"><h4>' + esc(P.player) + ' <span class="mut">' + esc(P.team) + " · " + SCR_LK[P.lane] + " · " + P.n + "경기 평균</span></h4><div class=\"pt\">" + T.map(([k, v]) => "<div><span>" + k + "</span><b>" + v + "</b></div>").join("") + "</div>"
                    + '<h5>챔피언별</h5><div style="overflow-x:auto"><table class="gt"><thead><tr><th>챔피언</th>' + PC.map((c) => '<th class="n">' + c[1] + "</th>").join("") + "</tr></thead><tbody>" + cs.map((x) => '<tr><td><span class="ch">' + scrImg(x.c) + esc(scrNm(x.c)) + "</span></td>" + PC.map((c) => '<td class="n">' + c[2](x) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>"
                    + '<h5>경기별 <small>누르면 그 경기로</small></h5><div style="overflow-x:auto"><table class="gt"><thead><tr><th>날짜</th><th>상대</th><th>결과</th><th>챔피언</th><th>맞상대</th><th class="n">K / D / A</th><th class="n">분당 CS</th><th class="n">15분 골드 차</th><th class="n">분당 피해</th><th class="n">피해 비중</th></tr></thead><tbody>' + P.L.map((r) => '<tr class="go" tabindex="0" data-gm="' + r.game_id + '"><td>' + esc(r.played_on.slice(5).replace("-", "/")) + "</td><td>" + esc(r.vs_team) + '</td><td class="' + (r.win ? "w" : "l") + '">' + (r.win ? "승" : "패") + '</td><td><span class="ch">' + scrImg(r.champ) + esc(scrNm(r.champ)) + '</span></td><td><span class="ch">' + (r.vs_champ ? scrImg(r.vs_champ) + esc(scrNm(r.vs_champ)) : "") + '</span></td><td class="n">' + r.k + " / " + r.d + " / " + r.a + '</td><td class="n">' + scrPv(r.cspm, 1) + '</td><td class="n">' + (r.gd15 === null ? scrPv(null) : scrDG(r.gd15)) + '</td><td class="n">' + scrPv(r.dpm, 0) + '</td><td class="n">' + scrPv(r.dmg_share, 1, "%") + "</td></tr>").join("") + "</tbody></table></div></div>";
            }
            /* ── 매치업(12/28 사용자 「스크림 기록도 매치업 검색엔진 작동하게」) — 픽은 경기 기록 전부, KDA · CS · 피해 · 골드 차는 선수 지표가 있는 경기만 ── */
            const SCR_MF0 = { mode: "one", a: "", b: "", a1: "", a2: "", b1: "", b2: "", pa: "", ca: "", pb: "", cb: "", side: "", lane: "", vs: "", patch: "", days: 0, more: 0 };
            const SCR_MAL = { "트페": "TwistedFate", "트타": "Tristana", "블츠": "Blitzcrank", "그브": "Graves", "아우솔": "AurelionSol", "마이": "MasterYi", "문도": "DrMundo", "미포": "MissFortune", "딩거": "Heimerdinger", "피들": "Fiddlesticks", "모데": "Mordekaiser", "볼베": "Volibear", "갱플": "Gangplank", "케틀": "Caitlyn", "레넥": "Renekton", "말파": "Malphite", "몰가": "Morgana", "켄치": "TahmKench", "르블": "Leblanc", "크산": "KSante", "판테": "Pantheon", "이즈": "Ezreal", "세주": "Sejuani", "노틸": "Nautilus", "일라": "Illaoi" };
            const scrMwin = (r) => r.result === "W" || r.result === "L";
            /* 경기 기록 → 선수 자리 한 칸씩(경기 × 10). lane = 고른 줄 차례 */
            function scrMslots() {
                const K = {}, out = []; (SCR.ps || []).forEach((p) => { K[p.game_id + "|" + p.is_our + "|" + p.champ] = p; });
                (SCR.rows || []).filter(scrMwin).forEach((r) => { const A = r.our_picks || [], B = r.opp_picks || []; for (let i = 0; i < 5; i++) [[true, A[i], B[i]], [false, B[i], A[i]]].forEach(([us, c, v]) => { if (c) out.push({ r, us, lane: i, c, v: v || "", win: (r.result === "W") === us, p: K[r.id + "|" + us + "|" + c] || null, e: (v && K[r.id + "|" + !us + "|" + v]) || null }); }); });
                return out;
            }
            function scrMfind(q) {
                q = q.trim().toLowerCase().replace(/\s/g, ""); if (!q) return []; const qj = scrJamo(q), qc = /^[ㄱ-ㅎ]+$/.test(q) ? q : "", R = [];
                SCR.champs.forEach((c) => { const n = c.nm.replace(/\s/g, "").toLowerCase(), d = c.id.toLowerCase(), j = scrJamo(n), h = scrCho(n); const s = n === q || d === q || SCR_MAL[q] === c.id ? 0 : n.startsWith(q) || d.startsWith(q) || j.startsWith(qj) || (qc && h.startsWith(qc)) ? 1 : n.includes(q) || d.includes(q) || j.includes(qj) || (qc && h.includes(qc)) ? 2 : 9; if (s < 9) R.push([s, c.id]); });
                return R.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
            }
            const scrMwr = (w, n) => { const v = n ? Math.round(100 * w / n) : 0; return n ? '<span class="' + (n > 2 && v >= 55 ? "w" : n > 2 && v <= 45 ? "l" : "") + '">' + v + "%</span>" : '<span class="mut">—</span>'; };
            const scrMbar = (w, n) => '<span class="mbar" aria-hidden="true"><i style="width:' + (n ? 100 * w / n : 0) + '%"></i></span>';
            const scrMch = (c) => '<span class="ch">' + scrImg(c) + esc(scrNm(c)) + "</span>";
            /* 칸 여러 개 → 경기 · 승 · 평균(지표 있는 경기만) */
            function scrMagg(L) { const P = L.map((x) => x.p).filter(Boolean), g = P.length ? scrPagg(P) : null; return { n: L.length, w: L.filter((x) => x.win).length, np: P.length, g }; }
            const scrMg = (a, k, d, u) => (a.g ? scrPv(a.g[k], d, u) : scrPv(null)), scrMgd = (a, k) => (a.g && a.g[k] !== null ? scrDG(Math.round(a.g[k])) : scrPv(null));
            async function scrMu(bd) {
                bd.innerHTML = '<div class="empty">불러오는 중…</div>'; SCR.pserr = "";
                try { await scrPload(); } catch (e) { SCR.ps = null; SCR.pserr = String(e.message || e); }
                if (SCR.tab === "mu") { scrMuDraw(bd); scrHeal(); }
            }
            function scrMuDraw(bd, foc) {
                const F = SCR.mf || (SCR.mf = Object.assign({}, SCR_MF0));
                if (!SCR.rows.some(scrMwin)) { bd.innerHTML = '<div class="empty"><b>아직 기록이 없습니다.</b>경기를 넣으면 챔피언끼리 맞붙은 전적을 여기서 찾습니다.</div>'; return; }
                const t0 = F.days ? new Date(Date.now() + 324e5 - F.days * 864e5).toISOString().slice(0, 10) : "", ko = (a, b) => a.localeCompare(b, "ko"), num = (a, b) => b.localeCompare(a, undefined, { numeric: true });
                const okR = (r, skip) => (skip === "vs" || !F.vs || r.opp === F.vs) && (skip === "patch" || !F.patch || r.patch === F.patch) && (!t0 || r.played_on >= t0);
                const X = scrMslots().filter((x) => okR(x.r) && (F.lane === "" || x.lane === +F.lane)), sd = (x) => F.side === "" || x.us === (F.side === "us"), RW = SCR.rows.filter((r) => scrMwin(r) && okR(r));
                const sel = (k, n, L) => '<label class="f">' + n + '<select data-m="' + k + '">' + L.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(F[k]) === String(v) ? " selected" : "") + ">" + esc(t) + "</option>").join("") + "</select></label>";
                const uniq = (k, f, s) => { const L = [...new Set(SCR.rows.filter((r) => scrMwin(r) && okR(r, k)).map((r) => r[f]).filter(Boolean))]; if (F[k] && !L.includes(F[k])) L.push(F[k]); return [["", "전체"]].concat(L.sort(s).map((v) => [v, v])); };
                const inp = (k, n, pl, t) => '<label class="f">' + n + '<span class="mbx">' + (t === "c" && F[k] ? scrImg(F[k]) : "") + '<input type="text" data-mi="' + k + '" data-ty="' + (t || "p") + '" autocomplete="off" spellcheck="false" placeholder="' + pl + '" value="' + esc(F[k] ? (t === "c" ? scrNm(F[k]) : F[k]) : "") + '">' + (F[k] ? '<button type="button" class="mx" data-mc="' + k + '" aria-label="' + n + ' 비우기">×</button>' : "") + "</span></label>";
                let h = '<div class="pills" style="margin-bottom:12px" role="group" aria-label="찾는 방식">' + [["one", "1 : 1"], ["duo", "2 : 2 콤비"], ["ply", "선수"], ["tab", "챔피언표"]].map(([k, n]) => '<button type="button" data-mm="' + k + '" aria-pressed="' + (F.mode === k) + '">' + n + "</button>").join("") + "</div>";
                if (F.mode === "one") h += '<div class="mq">' + inp("a", "챔피언 A", "이름 · 초성", "c") + '<b class="mv">VS</b>' + inp("b", "챔피언 B", "비워도 됨", "c") + "</div>";
                if (F.mode === "duo") h += '<div class="mq q4">' + inp("a1", "A 챔피언 1", "이름 · 초성", "c") + inp("a2", "A 챔피언 2", "비워도 됨", "c") + '<b class="mv">VS</b>' + inp("b1", "B 챔피언 1", "비워도 됨", "c") + inp("b2", "B 챔피언 2", "비워도 됨", "c") + "</div>";
                if (F.mode === "ply") h += '<div class="mq q4">' + inp("pa", "선수 A", "선수 이름") + inp("ca", "A 챔피언", "비워도 됨", "c") + '<b class="mv">VS</b>' + inp("pb", "선수 B", "비워도 됨") + inp("cb", "B 챔피언", "비워도 됨", "c") + "</div>";
                h += '<div class="pfs m3">' + sel("side", F.mode === "tab" ? "고른 쪽" : F.mode === "ply" ? "선수 A의 팀" : "A를 고른 쪽", [["", "전체"], ["us", "HLE"], ["op", "상대"]]) + (F.mode === "duo" ? "" : sel("lane", "라인", [["", "전체"]].concat(SCR_LK.map((n, i) => [i, n])))) + sel("vs", "상대 팀", uniq("vs", "opp", ko)) + sel("patch", "패치", uniq("patch", "patch", num)) + sel("days", "기간", [[0, "전체"], [7, "최근 7일"], [14, "최근 14일"], [30, "최근 30일"]]) + '<button type="button" class="btn" data-a="mclr">초기화</button></div>';
                if (SCR.pserr) h += '<div class="warn">KDA · 골드 차 같은 숫자를 불러오지 못했습니다(' + esc(SCR.pserr) + "). 승패만 보입니다.</div>";
                h += F.mode === "one" ? scrMone(F, X, sd, RW) : F.mode === "duo" ? scrMduo(F, RW) : F.mode === "ply" ? scrMply(F, X, sd) : scrMtab(F, X, sd, RW);
                bd.innerHTML = h; scrImgs(bd); scrMbind(bd, F);
                if (foc) { const e = bd.querySelector(foc); if (e && !(e.dataset.mi && matchMedia("(pointer:coarse)").matches)) { SCR.mfoc = 1; e.focus({ preventScroll: true }); SCR.mfoc = 0; } }
            }
            const scrMhead = (t, s) => "<h4>" + t + ' <span class="mut">' + s + "</span></h4>", scrMnone = '<div class="card"><div class="mut">이 조건에 맞는 경기가 없습니다.</div></div>';
            /* 경기 줄들 — 누르면 그 경기로 */
            function scrMlog(L, F, cols) {
                const n = 40 + F.more * 60, V = L.slice(0, n);
                return '<div style="overflow-x:auto"><table class="gt"><thead><tr><th>날짜</th><th>상대 팀</th><th class="n">세트</th><th>패치</th>' + cols.map((c) => "<th" + (c[2] ? ' class="n"' : "") + ">" + c[0] + "</th>").join("") + "</tr></thead><tbody>" + V.map((x) => '<tr class="go" tabindex="0" data-gm="' + x.r.id + '"><td>' + esc(x.r.played_on.slice(2).replace(/-/g, "/")) + "</td><td>" + esc(x.r.opp) + '</td><td class="n">' + (x.r.set_no || "") + "</td><td>" + esc(x.r.patch || "") + "</td>" + cols.map((c) => "<td" + (c[2] ? ' class="n"' : "") + ">" + c[1](x) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>" + (L.length > n ? '<button type="button" class="btn" data-a="mmore" style="margin-top:10px">더 보기 (' + (L.length - n) + ")</button>" : "");
            }
            const scrMres = (x) => '<span class="' + (x.win ? "w" : "l") + '">' + (x.win ? "승" : "패") + "</span>", scrMwho = (us, p) => (us ? '<b class="us">HLE</b>' : '<span class="mut">상대</span>') + (p ? " " + esc(p.player) : ""), scrMkda = (p) => (p ? p.k + " / " + p.d + " / " + p.a : scrPv(null));
            const SCR_MC = [["경기", (x) => x.n], ["승", (x) => x.w], ["패", (x) => x.n - x.w], ["승률", (x) => scrMwr(x.w, x.n) + " " + scrMbar(x.w, x.n)], ["KDA", (x) => (x.g ? x.g.kda.toFixed(2) : scrPv(null))], ["10분 골드 차", (x) => scrMgd(x, "gd10")], ["15분 골드 차", (x) => scrMgd(x, "gd15")]];
            function scrMvs(L, key, lab, row) {
                const G = {}; L.forEach((x) => { const k = key(x); if (k) (G[k] = G[k] || []).push(x); }); const R = Object.keys(G).map((k) => Object.assign(scrMagg(G[k]), { k, x: G[k][0] })).sort((a, b) => b.n - a.n || b.w / b.n - a.w / a.n || (a.k < b.k ? -1 : 1)), C = SCR_MC;
                return '<div style="overflow-x:auto"><table class="gt"><thead><tr>' + lab.map((l) => "<th>" + l + "</th>").join("") + C.map((c) => '<th class="n">' + c[0] + "</th>").join("") + "</tr></thead><tbody>" + R.map((g) => { const [at, L2] = row(g); return '<tr class="go" tabindex="0" ' + at + ">" + L2.map((v) => "<td>" + v + "</td>").join("") + C.map((c) => '<td class="n">' + c[1](g) + "</td>").join("") + "</tr>"; }).join("") + "</tbody></table></div>";
            }
            /* 챔피언 하나의 성적 카드(전체 · HLE · 상대) */
            function scrMcard(c, X, RW) {
                const me = X.filter((x) => x.c === c), S = [["전체", me], ["HLE", me.filter((x) => x.us)], ["상대", me.filter((x) => !x.us)]].map(([n, L]) => [n, scrMagg(L)]), bn = (k) => RW.filter((r) => (r[k] || []).includes(c)).length, bans = [bn("our_bans") + bn("opp_bans"), bn("our_bans"), bn("opp_bans")];
                const T = [["경기", (a) => a.n], ["승률", (a) => scrMwr(a.w, a.n)], ["밴", (a, i) => bans[i]], ["KDA", (a) => (a.g ? a.g.kda.toFixed(2) : scrPv(null))], ["분당 CS", (a) => scrMg(a, "cspm", 1)], ["분당 피해", (a) => scrMg(a, "dpm", 0)], ["15분 골드 차", (a) => scrMgd(a, "gd15")]];
                return '<div class="card"><h4><span class="ch">' + scrImg(c) + esc(scrNm(c)) + '</span></h4><table class="gt"><thead><tr><th></th>' + S.map(([n]) => '<th class="n">' + n + "</th>").join("") + "</tr></thead><tbody>" + T.map(([n, f]) => "<tr><td>" + n + "</td>" + S.map(([, a], i) => '<td class="n">' + f(a, i) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
            }
            function scrMone(F, X, sd, RW) {
                if (!F.a && F.b) { F.a = F.b; F.b = ""; }
                const go = (g, a) => 'data-ma="' + esc(a) + '" data-mb="' + esc(g.x.v) + '"';
                if (!F.a) {   // 아무것도 안 고름: 많이 맞붙은 조합(HLE 기준 · 「상대」면 상대 기준)
                    const us = F.side !== "op", L = X.filter((x) => x.us === us && x.v); if (!L.length) return scrMnone;
                    return '<div class="card">' + scrMhead("많이 맞붙은 챔피언", (us ? "HLE" : "상대") + " 기준 · 누르면 맞대결 기록") + scrMvs(L, (x) => x.lane + "|" + x.c + "|" + x.v, ["라인", us ? "HLE" : "상대", us ? "상대" : "HLE"], (g) => [go(g, g.x.c), [SCR_LK[g.x.lane], scrMch(g.x.c), scrMch(g.x.v)]]) + "</div>";
                }
                const me = X.filter((x) => x.c === F.a && sd(x)); let h = '<div class="mcs">' + scrMcard(F.a, X, RW) + (F.b ? scrMcard(F.b, X, RW) : "") + "</div>";
                if (F.b) {
                    const L = me.filter((x) => x.v === F.b), a = scrMagg(L); if (!L.length) return h + '<div class="card"><div class="mut">두 챔피언이 같은 라인에서 맞붙은 경기가 없습니다.</div></div>';
                    return h + '<div class="card"><h4>' + scrMch(F.a) + ' <span class="msc"><b class="w">' + a.w + '</b> : <b class="l">' + (a.n - a.w) + "</b></span> " + scrMch(F.b) + ' <span class="mut">맞대결 ' + a.n + "경기 · " + esc(scrNm(F.a)) + " 승률 " + Math.round(100 * a.w / a.n) + "%</span></h4>" + '<div class="pt" style="margin-bottom:12px">' + [["10분 골드 차", scrMgd(a, "gd10")], ["15분 골드 차", scrMgd(a, "gd15")], ["20분 골드 차", scrMgd(a, "gd20")], [scrNm(F.a) + " KDA", a.g ? a.g.kda.toFixed(2) : scrPv(null)]].map(([k, v]) => "<div><span>" + esc(k) + "</span><b>" + v + "</b></div>").join("") + "</div>"
                        + scrMlog(L, F, [["라인", (x) => SCR_LK[x.lane]], [esc(scrNm(F.a)), (x) => scrMwho(x.us, x.p)], ["결과", scrMres], ["K / D / A", (x) => scrMkda(x.p), 1], [esc(scrNm(F.b)), (x) => scrMwho(!x.us, x.e)], ["K / D / A", (x) => scrMkda(x.e), 1], ["15분 골드 차", (x) => (x.p && x.p.gd15 !== null ? scrDG(x.p.gd15) : scrPv(null)), 1]]) + scrMnp(a) + "</div>";
                }
                const V = me.filter((x) => x.v); if (!V.length) return h + scrMnone; const a = scrMagg(me);
                return h + '<div class="card">' + scrMhead(scrMch(F.a) + " 라인 상대", new Set(V.map((x) => x.v)).size + "종 · " + V.length + "경기 · 누르면 맞대결 기록") + scrMvs(V, (x) => x.lane + "|" + x.v, ["라인", "상대 챔피언"], (g) => [go(g, F.a), [SCR_LK[g.x.lane], scrMch(g.x.v)]]) + scrMnp(a) + "</div>";
            }
            const scrMnp = (a) => (a.np < a.n ? '<div class="mut nt">KDA · 골드 차는 GRID 파일로 넣은 ' + a.np + "경기 기준입니다.</div>" : "");
            function scrMduo(F, RW) {
                const A = [F.a1, F.a2].filter(Boolean), B = [F.b1, F.b2].filter(Boolean); if (!A.length && B.length) return '<div class="card"><div class="mut">A 챔피언을 먼저 골라 주세요.</div></div>'; if (!A.length) return '<div class="card"><div class="mut">같은 팀에서 함께 쓴 챔피언 둘을 고르면 전적이 나옵니다. 라인은 따지지 않습니다.</div></div>';
                const L = []; RW.forEach((r) => [[true, r.our_picks || [], r.opp_picks || []], [false, r.opp_picks || [], r.our_picks || []]].forEach(([us, m, o]) => { if (F.side !== "" && us !== (F.side === "us")) return; if (A.every((c) => m.includes(c)) && B.every((c) => o.includes(c))) L.push({ r, us, m, o, win: (r.result === "W") === us }); }));
                if (!L.length) return scrMnone; const w = L.filter((x) => x.win).length, two = (x, C, T) => '<span class="mch">' + C.map((c) => scrMch(c) + '<small class="mut">' + SCR_LK[T.indexOf(c)] + "</small>").join("") + "</span>", five = (T) => '<span class="ics">' + T.filter(Boolean).map((c) => scrImg(c)).join("") + "</span>";
                /* 같은 라인 상대 조합 */
                const G = {}; if (A.length === 2 && !B.length) L.forEach((x) => { const o = A.map((c) => x.o[x.m.indexOf(c)]); if (o[0] && o[1]) { const k = o.join("|"); (G[k] = G[k] || { o, n: 0, w: 0 }).n++; if (x.win) G[k].w++; } }); const GR = Object.values(G).sort((a, b) => b.n - a.n || b.w - a.w).slice(0, 12);
                return '<div class="card"><h4>' + A.map(scrMch).join(" + ") + (B.length ? ' <span class="msc"><b class="w">' + w + '</b> : <b class="l">' + (L.length - w) + "</b></span> " + B.map(scrMch).join(" + ") : "") + ' <span class="mut">' + L.length + "경기 · A 승률 " + Math.round(100 * w / L.length) + "%</span></h4>"
                    + (GR.length ? '<h5>맞라인 조합 <small>누르면 그 조합끼리</small></h5><div class="mgs">' + GR.map((g) => '<button type="button" class="old" data-md="' + esc(g.o.join("|")) + '">' + g.o.map(scrMch).join(" + ") + ' <span class="mut">' + g.n + "경기</span> " + scrMwr(g.w, g.n) + "</button>").join("") + "</div><h5>경기</h5>" : "")
                    + scrMlog(L, F, [["A", (x) => (x.us ? '<b class="us">HLE</b>' : '<span class="mut">상대</span>')], ["결과", scrMres], ["A 조합", (x) => two(x, A, x.m)], ["A 픽", (x) => five(x.m)], ["B 픽", (x) => five(x.o)]]) + "</div>";
            }
            function scrMply(F, X, sd) {
                if (!(SCR.ps || []).length) return '<div class="card"><div class="mut">선수 이름은 GRID 파일로 넣은 경기에만 있습니다.</div></div>';
                if (!F.pa) return '<div class="card"><div class="mut">선수 A를 고르면 상대 선수 · 챔피언별 전적이 나옵니다.</div></div>';
                const L = X.filter((x) => x.p && x.p.player === F.pa && sd(x) && (!F.ca || x.c === F.ca) && (!F.pb || (x.e && x.e.player === F.pb)) && (!F.cb || x.v === F.cb)); if (!L.length) return scrMnone;
                const a = scrMagg(L), T = [["승률", scrMwr(a.w, a.n) + ' <small class="mut">' + a.w + "승 " + (a.n - a.w) + "패</small>"], ["KDA", a.g.kda.toFixed(2)], ["킬 관여", scrPv(a.g.kp, 0, "%")], ["분당 CS", scrPv(a.g.cspm, 1)], ["분당 피해", scrPv(a.g.dpm, 0)], ["10분 골드 차", scrMgd(a, "gd10")], ["15분 골드 차", scrMgd(a, "gd15")]];
                let h = '<div class="card"><h4>' + esc(F.pa) + (F.ca ? " " + scrMch(F.ca) : "") + (F.pb || F.cb ? ' <span class="mut">vs</span> ' + esc(F.pb) + (F.cb ? " " + scrMch(F.cb) : "") : "") + ' <span class="mut">' + a.n + '경기</span></h4><div class="pt">' + T.map(([k, v]) => "<div><span>" + k + "</span><b>" + v + "</b></div>").join("") + "</div></div>";
                const box = (t, L2, key, lab, at) => (L2.length ? '<div class="card">' + scrMhead(t, "누르면 좁혀 보기") + scrMvs(L2, key, lab, at) + "</div>" : "");
                if (!F.pb) h += box("상대 선수", L.filter((x) => x.e), (x) => x.e.team + "|" + x.e.player, ["선수", "팀"], (g) => ['data-ms1="pb" data-mv="' + esc(g.x.e.player) + '"', ["<b>" + esc(g.x.e.player) + "</b>", esc(g.x.e.team)]]);
                if (!F.ca) h += box("쓴 챔피언", L, (x) => x.c, ["챔피언"], (g) => ['data-ms1="ca" data-mv="' + esc(g.x.c) + '"', [scrMch(g.x.c)]]);
                if (!F.cb) h += box("상대 챔피언", L.filter((x) => x.v), (x) => x.v, ["챔피언"], (g) => ['data-ms1="cb" data-mv="' + esc(g.x.v) + '"', [scrMch(g.x.v)]]);
                return h + '<div class="card">' + scrMhead("경기", "누르면 그 경기로") + scrMlog(L, F, [["결과", scrMres], ["챔피언", (x) => scrMch(x.c)], ["K / D / A", (x) => scrMkda(x.p), 1], ["상대 챔피언", (x) => (x.v ? scrMch(x.v) : "")], ["상대 선수", (x) => (x.e ? esc(x.e.player) : "")], ["K / D / A", (x) => scrMkda(x.e), 1], ["15분 골드 차", (x) => (x.p.gd15 !== null ? scrDG(x.p.gd15) : scrPv(null)), 1]]) + "</div>";
            }
            /* 챔피언표 */
            function scrMtab(F, X, sd, RW) {
                const G = {}, N = RW.length, S = SCR.msort || (SCR.msort = ["n", -1]); if (!N) return scrMnone; const mk = (c) => (G[c] = G[c] || { c, L: [], b: 0 });
                X.filter(sd).forEach((x) => mk(x.c).L.push(x)); if (F.lane === "") RW.forEach((r) => [["our_bans", "us"], ["opp_bans", "op"]].forEach(([k, s]) => { if (F.side === "" || F.side === s) (r[k] || []).forEach((c) => { if (c && SCR.byId[c]) mk(c).b++; }); }));
                const bans = F.lane === "", R = Object.values(G).map((g) => { const a = scrMagg(g.L), q = a.g || {}; return { c: g.c, a, n: a.n, pr: 100 * a.n / N, b: g.b, pb: 100 * (a.n + g.b) / N, wr: a.n ? 100 * a.w / a.n : null, kda: a.g ? q.kda : null, cspm: a.g ? q.cspm : null, dpm: a.g ? q.dpm : null, gd15: a.g ? q.gd15 : null }; });
                const C = [["n", "경기", (x) => x.n], ["pr", "픽률", (x) => x.pr.toFixed(0) + "%"]].concat(bans ? [["b", "밴", (x) => x.b], ["pb", "픽 + 밴", (x) => x.pb.toFixed(0) + "%"]] : []).concat([["wr", "승률", (x) => scrMwr(x.a.w, x.n)], ["kda", "KDA", (x) => (x.kda === null ? scrPv(null) : x.kda.toFixed(2))], ["cspm", "분당 CS", (x) => scrPv(x.cspm, 1)], ["dpm", "분당 피해", (x) => scrPv(x.dpm, 0)], ["gd15", "15분 골드 차", (x) => scrMgd(x.a, "gd15")]]);
                R.sort((a, b) => (a[S[0]] === null) - (b[S[0]] === null) || S[1] * (a[S[0]] - b[S[0]]) || b.n - a.n || b.b - a.b || scrNm(a.c).localeCompare(scrNm(b.c), "ko"));
                return '<div class="card">' + scrMhead("챔피언 " + R.length, N + "경기 · 챔피언을 누르면 라인 상대 전적") + '<div style="overflow-x:auto"><table class="gt pst"><thead><tr><th>챔피언</th>' + C.map(([k, n]) => '<th class="n" aria-sort="' + (S[0] === k ? (S[1] < 0 ? "descending" : "ascending") : "none") + '"><button type="button" data-mo="' + k + '">' + n + (S[0] === k ? (S[1] < 0 ? " ▼" : " ▲") : "") + "</button></th>").join("") + "</tr></thead><tbody>" + R.map((x) => '<tr class="go" tabindex="0" data-ma="' + esc(x.c) + '" data-mb=""><td>' + scrMch(x.c) + "</td>" + C.map((c) => '<td class="n">' + c[2](x) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div></div>";
            }
            function scrMbind(bd, F) {
                const re = (foc) => { F.more = 0; scrMuDraw(bd, foc); }, rows = (s, fn) => bd.querySelectorAll(s).forEach((t) => { t.addEventListener("click", () => fn(t)); t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(t); } }); });
                bd.querySelectorAll("[data-mm]").forEach((b) => b.addEventListener("click", () => { F.mode = b.dataset.mm; re('[data-mm="' + F.mode + '"]'); }));
                bd.querySelectorAll("[data-m]").forEach((s) => s.addEventListener("change", () => { F[s.dataset.m] = s.dataset.m === "days" ? +s.value : s.value; re('[data-m="' + s.dataset.m + '"]'); }));
                bd.querySelector("[data-a=mclr]").addEventListener("click", () => { SCR.mf = Object.assign({}, SCR_MF0, { mode: F.mode }); SCR.msort = null; scrMuDraw(bd); });
                bd.querySelectorAll("[data-mc]").forEach((b) => b.addEventListener("click", () => { F[b.dataset.mc] = ""; re('[data-mi="' + b.dataset.mc + '"]'); }));
                rows("tr[data-ma]", (t) => { F.mode = "one"; F.a = t.dataset.ma; F.b = t.dataset.mb; re('[data-mi="' + (F.b ? "a" : "b") + '"]'); bd.scrollTop = 0; });
                rows("[data-ms1]", (t) => { F[t.dataset.ms1] = t.dataset.mv; re('[data-mi="' + t.dataset.ms1 + '"]'); bd.scrollTop = 0; });
                bd.querySelectorAll("[data-md]").forEach((b) => b.addEventListener("click", () => { [F.b1, F.b2] = b.dataset.md.split("|"); re('[data-mi="b1"]'); }));
                bd.querySelectorAll("[data-mo]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.mo, S = SCR.msort; SCR.msort = S[0] === k ? [k, -S[1]] : [k, -1]; scrMuDraw(bd, '[data-mo="' + k + '"]'); }));
                const mb = bd.querySelector("[data-a=mmore]"); if (mb) mb.addEventListener("click", () => { F.more++; const y = bd.scrollTop; scrMuDraw(bd); bd.scrollTop = y; });
                rows("[data-gm]", (t) => { SCR.view = +t.dataset.gm; SCR.mapm = null; SCR.from = ["mu", bd.scrollTop]; scrTab("list", true); });
                /* 이름 칸: 고를 것 목록 */
                const PL = {}; (SCR.ps || []).forEach((p) => { (PL[p.player] = PL[p.player] || {})[p.team] = 1; });
                bd.querySelectorAll("[data-mi]").forEach((i) => {
                    const k = i.dataset.mi, ch = i.dataset.ty === "c", bx = i.parentElement; let at = 0, L = [], ul = null; const shut = () => { if (ul) { ul.remove(); ul = null; } i.setAttribute("aria-expanded", "false"); };
                    const find = (q) => { if (ch) return scrMfind(q); const s = q.trim().toLowerCase(); return Object.keys(PL).filter((n) => !s || n.toLowerCase().includes(s) || Object.keys(PL[n]).some((t) => t.toLowerCase().includes(s))).sort((a, b) => !PL[a].HLE - !PL[b].HLE || a.localeCompare(b, "ko")); };
                    const set = (v) => { shut(); if (F[k] === v) { i.value = v ? (ch ? scrNm(v) : v) : ""; return; } F[k] = v; const nx = v && { a: "b", a1: "a2", b1: "b2" }[k]; re('[data-mi="' + (nx && !F[nx] ? nx : k) + '"]'); };
                    const draw = () => { L = find(i.value).slice(0, 12); at = 0; shut(); if (!L.length && !i.value.trim()) return; ul = document.createElement("div"); ul.className = "mac"; ul.setAttribute("role", "listbox"); ul.innerHTML = L.map((v, j) => '<button type="button" tabindex="-1" role="option" data-j="' + j + '"' + (j ? "" : ' class="hi"') + ">" + (ch ? scrImg(v) + esc(scrNm(v)) : esc(v) + ' <span class="mut">' + esc(Object.keys(PL[v]).join(" · ")) + "</span>") + "</button>").join("") || '<div class="mut" style="padding:8px 10px">없음</div>'; bx.appendChild(ul); i.setAttribute("aria-expanded", "true"); scrFixImgs(ul); ul.addEventListener("pointerdown", (e) => e.preventDefault()); ul.addEventListener("click", (e) => { const b = e.target.closest("[data-j]"); if (b) set(L[+b.dataset.j]); }); };
                    i.addEventListener("input", draw); i.addEventListener("focus", () => { if (!SCR.mfoc && i.value) i.select(); if (!ch && !i.value) draw(); }); i.addEventListener("blur", () => { shut(); i.value = F[k] ? (ch ? scrNm(F[k]) : F[k]) : ""; });
                    i.addEventListener("keydown", (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); if (!i.value.trim()) set(""); else if (ul && L[at]) set(L[at]); } else if (e.key === "Escape" && ul) { e.preventDefault(); e.stopPropagation(); shut(); } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && ul && L.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + L.length) % L.length; ul.querySelectorAll("[data-j]").forEach((b, j) => { b.classList.toggle("hi", j === at); if (j === at) b.scrollIntoView({ block: "nearest" }); }); } });
                });
            }
            /* ── 와드 자리(17호 · 12/30 사용자 「킬이 난 자리 · 선수 자리 말고 와드 위치도」 「모든 와드로」 「사라지는 것도」) ──
               end_state_details_riot_….json 에는 와드를 박은 · 지운 시각 · 선수 · 종류가 있고 자리는 없다 → 그 순간 선수가 서 있던 자리(GRID 자리 기록 + 1분마다의 Riot 자리)를 쓴다.
               g.vw = [앞 와드와의 초 차이, 선수 차례, 종류, x, y, 살아 있던 초(지워졌으면 음수 · 끝까지면 0), 자리 기록과 떨어진 초] 를 이어 붙인 것 */
            const SCR_WN = ["장신구 와드", "일반 와드", "제어 와드", "파란 장신구 와드"], SCR_WT = { YELLOW_TRINKET: 0, SIGHT_WARD: 1, CONTROL_WARD: 2, BLUE_TRINKET: 3 };
            function scrWardIn(o) {   // details 파일이면 읽어서 돌려주고, 아니면 null
                if (!o || !Array.isArray(o.frames) || !o.frames.length || !o.frameInterval) return null; const F = o.frames, ev = F.flatMap((f) => f.events || []), st = ev.find((e) => e.type === "PAUSE_END" && e.realTimestamp); if (!st) return null;
                const pf = (f) => Object.values(f.participantFrames || {}), last = pf(F[F.length - 1]);
                return { t0: st.realTimestamp - (st.timestamp || 0), len: F[F.length - 1].timestamp / 1000,
                    w: ev.filter((e) => e.type === "WARD_PLACED" && e.creatorId > 0 && e.wardType in SCR_WT).map((e) => ({ t: e.timestamp / 1000, p: e.creatorId, y: SCR_WT[e.wardType] })),
                    k: ev.filter((e) => e.type === "WARD_KILL" && e.wardType in SCR_WT).map((e) => ({ t: e.timestamp / 1000, p: e.killerId || 0, y: SCR_WT[e.wardType] })),
                    kl: ev.filter((e) => e.type === "CHAMPION_KILL").map((e) => [e.timestamp / 1000, e.victimId]), lv: F.map((f) => { const p = pf(f); return p.reduce((s, x) => s + x.level, 0) / (p.length || 1); }),
                    fr: F.map((f) => [f.timestamp / 1000, pf(f).map((x) => [x.participantId, x.position && x.position.x / 50, x.position && x.position.y / 50])]), end: last.map((x) => ({ p: x.participantId, mn: x.minionsKilled, jg: x.jungleMinionsKilled, lv: x.level })) };
            }
            const scrWardFit = (start, D) => Math.abs(Date.parse(start) - D.t0) < 9e4;   // 두 파일의 시작 시각은 같은 시계라 1초도 다르지 않다
            function scrWardMerge(g, D) {
                /* 선수 번호 → 이 기록의 선수 차례: 마지막 미니언 · 정글 몹 · 레벨이 가장 잘 맞는 짝 */
                const slot = {}, per = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => per(a.filter((_, j) => j !== i)).map((r) => [x].concat(r))));
                [0, 5].forEach((off) => { const E = D.end.filter((x) => (off ? x.p > 5 : x.p <= 5)); if (E.length !== 5) throw new Error("선수 기록이 모자랍니다"); let best = null; per([0, 1, 2, 3, 4]).forEach((o) => { const c = E.reduce((s, x, i) => { const q = g.players[off + o[i]]; return s + Math.abs((q.mn || 0) - x.mn) + Math.abs((q.jg || 0) - x.jg) + (q.lv ? 3 * Math.abs(q.lv - x.lv) : 0); }, 0); if (!best || c < best[0]) best = [c, o]; }); if (best[0] > 250) throw new Error("다른 경기의 와드 파일입니다"); E.forEach((x, i) => { slot[x.p] = off + best[1][i]; }); });
                /* 시계: 킬 시각을 견줘 어긋난 만큼 옮김 */
                const df = [], used = new Set(); D.kl.forEach(([t, v]) => { let b = null; g.kills.forEach((k, i) => { if (used.has(i) || k[3] !== slot[v]) return; const d = k[0] - t; if (Math.abs(d) < 25 && (!b || Math.abs(d) < Math.abs(b[1]))) b = [i, d]; }); if (b) { used.add(b[0]); df.push(b[1]); } }); df.sort((a, b) => a - b); const dt = df.length > 2 && Math.abs(df[df.length >> 1]) > 1.5 ? df[df.length >> 1] : 0;
                /* 그 순간 선수가 서 있던 자리 */
                const S = Array.from({ length: 10 }, () => []); (g.pos || []).forEach((r, j) => { const t = scrPT(g, j); r.forEach((q, i) => { if (q) S[i].push([t, q[0], q[1]]); }); }); D.fr.forEach(([t, L]) => L.forEach(([p, x, y]) => { if (x !== undefined && slot[p] !== undefined) S[slot[p]].push([t + dt, x, y]); })); S.forEach((L) => L.sort((a, b) => a[0] - b[0]));
                const at = (i, t) => { const L = S[i]; let j = 0; while (j < L.length && L[j][0] < t) j++; const a = L[j - 1], b = L[j]; if (!a || !b) { const q = a || b; return q ? [q[1], q[2], Math.abs(q[0] - t)] : null; } const n = t - a[0] < b[0] - t ? a : b, gap = Math.abs(n[0] - t), T = b[0] - a[0]; if (T <= 0 || Math.hypot(b[1] - a[1], b[2] - a[2]) / T > 16) return [n[1], n[2], gap]; const f = (t - a[0]) / T; return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, gap]; };   // 빠르게 옮겨 간 사이(귀환 등)는 잇지 않는다
                /* 언제 사라졌나: 장신구 90~120초(열 명 평균 레벨) · 일반 150초 · 제어와 파란 것은 지워질 때까지 · 한 사람이 장신구 + 일반 3개, 제어 1개(서포터 2개)를 넘기면 오래된 것부터 */
                const A = [], lv = (t) => D.lv[Math.min(D.lv.length - 1, Math.floor(t / 60))] || 1, dur = g.dur - dt;
                D.w.map((x) => ({ ...x, a: 1 })).concat(D.k).sort((a, b) => a.t - b.t || (b.a || 0) - (a.a || 0)).forEach((e) => {
                    const i = slot[e.p];
                    if (e.a) { const q = at(i, e.t + dt); if (!q) return; const same = (w) => (e.y < 2 ? w.y < 2 : w.y === e.y), my = A.filter((w) => w.i === i && w.b > e.t && same(w)), lim = e.y === 3 ? 99 : e.y === 2 ? (g.players[i].l === 4 ? 2 : 1) : 3; if (my.length >= lim) my.sort((a, b) => a.t - b.t)[0].b = e.t; A.push({ t: e.t, i, y: e.y, x: q[0], z: q[1], u: q[2], b: e.t + (e.y === 0 ? 90 + 30 * Math.min(1, (lv(e.t) - 1) / 17) : e.y === 1 ? 150 : 1e9), k: 0 }); }
                    else { const op = A.filter((w) => w.y === e.y && w.b > e.t && (i === undefined || (w.i < 5) !== (i < 5))); if (!op.length) return; const q = i === undefined ? null : at(i, e.t + dt), w = q ? op.sort((a, b) => Math.hypot(a.x - q[0], a.z - q[1]) - Math.hypot(b.x - q[0], b.z - q[1]))[0] : op.sort((a, b) => a.t - b.t)[0]; w.b = e.t; w.k = 1; }
                });
                let p = 0; g.vw = A.flatMap((w) => { const t = Math.max(0, Math.round(w.t + dt)), life = w.b >= dur ? 0 : Math.max(1, Math.round(w.b - w.t)), r = [t - p, w.i, w.y, Math.round(Math.max(0, Math.min(300, w.x))), Math.round(Math.max(0, Math.min(300, w.z))), w.k ? -life : life, Math.min(60, Math.round(w.u))]; p = t; return r; }); return g;
            }
            const scrWards = (d) => { const o = []; let t = 0; for (let i = 0; i + 6 < (d.vw || []).length; i += 7) { const [a, s, y, x, z, l, u] = d.vw.slice(i, i + 7); t += a; o.push({ t, i: s, y, x, z, e: l ? t + Math.abs(l) : 1e9, k: l < 0, u }); } return o; };
            /* 화면(19호 · 12/30 사용자 「시간 바 조작감이 툭툭 끊김 · 와드 조금 더 크게 · 박혔다는 게 직관적으로」):
               시간은 이어진 초로 움직이고 선수 자리는 앞뒤 기록 사이를 이어 그린다 · 와드는 꽂힌 말뚝 모양, 박히는 순간 떨어지며 물결 */
            const scrWS = (C) => { const k = C.d.id; if (!SCR.vws || SCR.vws.k !== k) SCR.vws = { k, t: 0, all: true, who: "" }; return SCR.vws; };
            const scrMapPills = (C, on) => { const pm = C.d.pos || [], w = !!(C.d.vw || []).length; return '<div class="pills"><button type="button" data-map="-1" aria-pressed="' + (on === "k") + '">킬이 난 자리</button><button type="button" data-map="1" aria-pressed="' + (on === "p") + '"' + (pm.length ? "" : " disabled") + '>선수 자리</button><button type="button" data-mw="1" aria-pressed="' + (on === "w") + '"' + (w ? "" : ' disabled title="와드 파일(end_state_details_riot_….json)을 올리면 보입니다"') + ">와드</button></div>"; };
            const SCR_WSV = '<svg viewBox="0 0 14 18" aria-hidden="true"><path class="so" d="M7 12V17"/><path class="st" d="M7 12V17"/><path class="ho" d="M7 1.2l5.4 5.4L7 12 1.6 6.6z"/><path class="hd" d="M7 1.2l5.4 5.4L7 12 1.6 6.6z"/></svg>';
            const scrWOn = (w, t) => t === null || (w.t <= t && t < w.e);
            const scrWDots = (C, W, t) => W.map((w, n) => { const us = C.d.players[w.i].s === C.o; return '<span class="wd ' + ["y", "y", "c", "b"][w.y] + (us ? " us" : " op") + (scrWOn(w, t) ? "" : " off") + '" data-a="wd" data-n="' + n + '" data-i="' + w.i + '" style="left:' + (w.x / 3).toFixed(2) + "%;top:" + (100 - w.z / 3).toFixed(2) + '%" title="' + scrMS(w.t) + " " + C.nm(w.i) + " · " + SCR_WN[w.y] + (w.e > 1e8 ? " · 끝까지" : " · " + scrMS(w.e) + (w.k ? "쯤 지워짐" : " 사라짐")) + (w.u > 5 ? " · 자리는 어림(기록이 " + w.u + "초 떨어져 있음)" : "") + '">' + SCR_WSV + "</span>"; }).join("");
            /* 어느 시각이든 선수 자리: 앞뒤 기록을 곧은 선으로 이음 · 걸어서 갈 수 없는 빠르기(귀환 · 순간이동)는 잇지 않고 다음 기록에서 옮김 */
            function scrPosT(C, t) {
                const { d } = C, P = d.pos || [], n = P.length; let a = 0, b = n - 1; while (a < b) { const m = (a + b + 1) >> 1; if (scrPT(d, m) <= t) a = m; else b = m - 1; }
                const ta = scrPT(d, a), nx = a + 1 < n ? a + 1 : a, tb = scrPT(d, nx), T = tb - ta, f = T > 0 ? Math.max(0, Math.min(1, (t - ta) / T)) : 0;
                return { gap: T, p: P[a].map((p, i) => { const q = P[nx][i], r = p || q; if (!r) return null; let x = r[0], y = r[1]; if (p && q && T > 0 && Math.hypot(q[0] - p[0], q[1] - p[1]) / T <= 16) { x = p[0] + (q[0] - p[0]) * f; y = p[1] + (q[1] - p[1]) * f; } return { x: x / 3, y: 100 - y / 3, z: d.kills.some((k) => k[3] === i && k[0] <= t && t < k[0] + (k[9] || 0)) }; }) };
            }
            const scrFaces = (C, t) => (C.d.pos || []).length ? scrPosT(C, t).p.map((p, i) => '<span class="pd ' + (C.d.players[i].s === C.o ? "us" : "op") + (p && p.z ? " dead" : "") + '" data-i="' + i + '" style="' + (p ? "left:" + p.x.toFixed(2) + "%;top:" + p.y.toFixed(2) + "%" : "display:none") + '" title="' + C.nm(i) + '">' + C.ic(i) + "</span>").join("") : "";
            const SCR_WL = '<div class="mut nt wdl"><span><i class="wd y us">' + SCR_WSV + '</i>장신구 · 일반 와드</span><span><i class="wd c us">' + SCR_WSV + '</i>제어</span><span><i class="wd b us">' + SCR_WSV + '</i>파란 장신구</span><span><i class="wd y op">' + SCR_WSV + "</i>꽉 찬 것 = HLE · 속이 빈 것 = 상대</span></div>";
            /* 타임라인(20호 · 12/30 사용자 「조금 남는 것 같다 · 디자인 · 기능 · 디테일 더」): 지도 아래 전체 폭 · 위 HLE / 아래 상대의 킬과 오브젝트 · 가운데 골드 차 */
            const scrTEv = (C) => { const { d, o } = C, E = []; d.kills.forEach((k) => E.push({ t: k[0], us: k[1] === o, k: 1, n: (C.nm(k[2]) || "처형") + " → " + C.nm(k[3]) })); d.obj.forEach((x) => { const l = { dragon: "용", baron: "바", herald: "전", inhibitor: "억", atakhan: "아" }[x[2]]; if (l) E.push({ t: x[0], us: x[1] === o, l, n: esc(C.who(x[1])) + " " + C.ob(x) }); }); return E.sort((a, b) => a.t - b.t); };
            const SCR_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.2v13.6a.9.9 0 0 0 1.4.7l10-6.8a.9.9 0 0 0 0-1.4l-10-6.8A.9.9 0 0 0 8 5.2z"/><path class="b" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
            function scrTBar(C, S) {
                const { d, D } = C, dur = d.dur || 1, pc = (t) => (100 * t / dur).toFixed(3), G = D.map((v, i) => [i * 60, v]).filter((x) => x[1] !== null && x[0] <= dur), mx = Math.max(2000, ...G.map((x) => Math.abs(x[1]))) * 1.05, Y = (v) => (50 - 50 * v / mx).toFixed(2);
                const ln = G.map((x) => (1000 * x[0] / dur).toFixed(1) + "," + Y(x[1])), ar = G.length > 2 ? "M" + (1000 * G[0][0] / dur).toFixed(1) + ",50L" + ln.join("L") + "L" + (1000 * G[G.length - 1][0] / dur).toFixed(1) + ",50Z" : "", st = dur > 2700 ? 600 : 300; let ax = "", gl = "";
                for (let t = st; t < dur - 40; t += st) { ax += '<span style="left:' + pc(t) + '%">' + t / 60 + "분</span>"; gl += '<i class="tgl" style="left:' + pc(t) + '%"></i>'; }
                const miss = d.players.reduce((n, p) => n + (p.k || 0), 0) - d.kills.filter((k) => k[2] >= 0).length;
                return '<div class="tml"><div class="tmh"><button type="button" class="tmp" data-a="mplay" aria-pressed="false" aria-label="재생">' + SCR_PLAY + '</button><div class="mpt" data-a="mpt" aria-live="off"></div><span class="tmd">/ ' + scrMS(dur) + '</span><span class="tmg" data-a="tgd"></span><span class="tev" data-a="tev"></span><span class="tmr"><span class="tsg"><button type="button" data-ms="-5" aria-label="5초 앞으로">−5초</button><button type="button" data-ms="5" aria-label="5초 뒤로">+5초</button></span><span class="tsg" role="group" aria-label="재생 빠르기">' + [2, 4, 8, 16].map((v) => '<button type="button" data-mv="' + v + '" aria-pressed="' + ((SCR.mapv || 8) === v) + '">' + v + "×</button>").join("") + '</span></span></div><div class="tmt" data-a="mapm" role="slider" tabindex="0" aria-label="시각" aria-valuemin="0" aria-valuemax="' + dur + '"><div class="tbd">' + gl + '<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="tgu"><rect width="1000" height="50"/></clipPath><clipPath id="tgd"><rect y="50" width="1000" height="50"/></clipPath></defs>' + (ar ? '<path d="' + ar + '" fill="#f37321" clip-path="url(#tgu)"/><path d="' + ar + '" fill="#98a2b1" clip-path="url(#tgd)"/>' : "") + '</svg><i class="tmz"></i><i class="tfl" data-a="tfl"></i></div>'
                    + scrTEv(C).map((e, i) => '<i class="' + (e.k ? "tkl" : "tob") + (e.us ? " us" : " op") + '" data-ev="' + i + '" style="left:' + pc(e.t) + '%">' + (e.l || "") + "</i>").join("") + '<i class="thv" data-a="thv"></i><i class="tph" data-a="tph"></i><b class="tbb" data-a="tbb"></b></div><div class="tax">' + ax + '</div><div class="mut nt">위 = HLE · 아래 = 상대 · 막대 = 킬 · 원 = 용 · 전령 · 바론 등' + (ar ? " · 가운데 = 골드 차" : "") + " · 표시를 누르면 그 시각으로" + (miss > 0 ? " · 파일에 시각이 빠진 킬 " + miss + "개는 없음" : "") + "</div></div>";
            }
            const scrMapImg = (x, c) => '<div class="map' + (c || "") + '"><img src="https://ddragon.leagueoflegends.com/cdn/' + SCR.ddv + '/img/map/map11.png" alt="소환사의 협곡" draggable="false">' + x + "</div>";
            function scrVP(C) {   // 선수 자리 + 그때 살아 있는 와드
                const { d } = C, S = scrWS(C), wd = (d.vw || []).length;
                return '<div class="mapw tmw">' + scrMapImg(scrFaces(C, S.t) + (wd ? scrWDots(C, scrWards(d), S.t) : "")) + '<div class="mapc">' + scrMapPills(C, "p") + '<div class="nt mgp" data-a="mgp"></div><div class="mut nt">' + (d.pt && d.pt.length ? "보통 2~3초에 한 번 적힌 자리를 이어서 그림" : "예전에 담은 기록이라 1분 간격 자리를 이어서 그렸습니다(실제 움직임과 다를 수 있음) — 같은 경기 파일(GRID + Riot 요약)을 다시 올리면 2~3초 간격으로 바뀝니다") + " · 주황 테두리 = HLE · 흐린 얼굴 = 쓰러진 선수</div>" + (wd ? SCR_WL : "") + "</div>" + scrTBar(C, S) + "</div>";
            }
            function scrVW(C) {   // 와드: 모두 · 시각별(+ 선수 얼굴)
                const { d, o } = C, S = scrWS(C), T = !S.all, op = (v, n) => '<option value="' + v + '"' + (S.who === v ? " selected" : "") + ">" + esc(n) + "</option>", pl = (s) => d.players.map((p, i) => (p.s === s ? op("i" + i, C.nm(i)) : "")).join("");
                return '<div class="mapw' + (T ? " tmw" : "") + '">' + scrMapImg((T ? scrFaces(C, S.t) : "") + scrWDots(C, scrWards(d), T ? S.t : null), T ? "" : " all") + '<div class="mapc">' + scrMapPills(C, "w")
                    + '<div class="wdc"><div class="pills"><button type="button" data-wm="0" aria-pressed="' + !T + '">모두</button><button type="button" data-wm="1" aria-pressed="' + T + '">시각별</button></div><select data-a="wwho" aria-label="누구 와드">' + op("", "양 팀") + op("us", "HLE") + op("op", "상대") + '<optgroup label="HLE">' + pl(o) + '</optgroup><optgroup label="상대">' + pl(o === "b" ? "r" : "b") + "</optgroup></select></div>"
                    + (T ? '<div class="nt mgp" data-a="mgp"></div>' : "") + '<div class="nt" data-a="wn"></div>' + SCR_WL + '<div class="mut nt">자리 = 와드를 박은 선수가 그때 서 있던 곳' + (T ? " · 지워진 와드는 지운 선수와 가장 가까운 것으로 어림" : "") + "</div></div>" + (T ? scrTBar(C, S) : "") + "</div>";
            }
            function scrMapBind(C, b, re) {   // 위치 절이 그려질 때마다
                b.querySelectorAll("[data-map]").forEach((x) => x.addEventListener("click", () => { SCR.mapw = false; SCR.mapm = +x.dataset.map < 0 ? null : 1; re("map", scrV8); }));
                b.querySelectorAll("[data-mw]").forEach((x) => x.addEventListener("click", () => { SCR.mapw = true; re("map", scrV8); }));
                const S = scrWS(C), $ = (k) => b.querySelector("[data-a=" + k + "]"), who = $("wwho"), tl = $("mapm"), all = !!who && S.all, dur = C.d.dur || 1; if (!who && !tl) return;
                const W = scrWards(C.d), D = [...b.querySelectorAll("[data-a=wd]")].map((e) => ({ e, w: W[+e.dataset.n], on: !e.classList.contains("off"), fr: false, us: e.classList.contains("us") })), F = [...b.querySelectorAll(".pd")].map((e) => ({ e: (e.style.left = e.style.top = "", e), i: +e.dataset.i, us: e.classList.contains("us"), x: null, y: 0, z: null, on: null }));
                const okI = (i, us) => { const w = who ? S.who : ""; return !w || (w === "us" ? us : w === "op" ? !us : "i" + i === w); }, still = matchMedia("(prefers-reduced-motion:reduce)").matches, put = (e, s) => { if (e && e.textContent !== s) e.textContent = s; };
                const map = b.querySelector(".map"), mpt = $("mpt"), tph = $("tph"), tfl = $("tfl"), mgp = $("mgp"), wn = $("wn"), tev = $("tev"), tgd = $("tgd"), EV = tl ? scrTEv(C) : []; let last = S.t, id = 0, at = 0, run = 0, hold = false, mw = 1, tw = 1, evi = -2;
                D.forEach((x) => x.e.addEventListener("animationend", () => x.e.classList.remove("nw")));
                /* 한 장면. 얼굴은 목표 자리로 미끄러지듯(0.05초) 따라가고, 걸어갈 수 없는 거리는 바로 옮김. 아직 움직이는 중이면 참 */
                const draw = (dt) => {
                    const t = S.t, n = [0, 0], fw = t >= last && t - last < 20, k = dt === null || still ? 1 : 1 - Math.exp(-dt / 50); let mv = false;
                    D.forEach((x) => { const on = (all || scrWOn(x.w, t)) && okI(x.w.i, x.us), fr = !all && on && t - x.w.t < 6; if (on) n[x.us ? 0 : 1]++; if (on !== x.on) { x.on = on; x.e.classList.toggle("off", !on); if (on && !all && fw && x.w.t > last - 0.01 && t - x.w.t < 20) { if (x.e.classList.contains("nw")) { x.e.classList.remove("nw"); void x.e.offsetWidth; } x.e.classList.add("nw"); } } if (fr !== x.fr) { x.fr = fr; x.e.classList.toggle("fr", fr); } });
                    if (F.length) {
                        const A = scrPosT(C, t);
                        F.forEach((f) => { const p = A.p[f.i], on = !!p && okI(f.i, f.us); if (on !== f.on) { f.on = on; f.e.style.display = on ? "" : "none"; f.x = null; } if (!on) return; const dx = p.x - f.x, dy = p.y - f.y, L = f.x === null ? 99 : Math.hypot(dx, dy); if (L > 12 || L < 0.04 || k === 1) { if (L > 0 || k === 1) { f.x = p.x; f.y = p.y; } } else { f.x += dx * k; f.y += dy * k; mv = true; } f.e.style.transform = "translate3d(" + (f.x * mw / 100).toFixed(2) + "px," + (f.y * mw / 100).toFixed(2) + "px,0) translate(-50%,-50%)"; if (p.z !== f.z) { f.z = p.z; f.e.classList.toggle("dead", !!p.z); } });
                        put(mgp, A.gap > 10 && C.d.pt && C.d.pt.length ? "이 구간은 자리 기록이 " + Math.round(A.gap) + "초 비어 있어 이어서 그렸습니다" : "");
                    }
                    if (tl) {
                        const s = scrMS(Math.floor(t)), f = t / dur; if (mpt.textContent !== s) { mpt.textContent = s; tl.setAttribute("aria-valuenow", Math.floor(t)); tl.setAttribute("aria-valuetext", s); const g = C.D[Math.floor(t / 60)]; put(tgd, g === null || g === undefined ? "" : "골드 차 " + (g > 0 ? "+" : g < 0 ? "−" : "") + (Math.abs(g) / 1000).toFixed(1) + "k"); tgd.title = Math.floor(t / 60) + "분 기준"; tgd.className = "tmg" + (g > 0 ? " us" : ""); }
                        tph.style.transform = "translate3d(" + (f * tw).toFixed(2) + "px,0,0)"; tfl.style.transform = "scaleX(" + (1 - f).toFixed(5) + ")";
                        let i = EV.length - 1; while (i >= 0 && EV[i].t > t) i--; if (i !== evi) { evi = i; const e = EV[i]; tev.className = "tev" + (e && e.us ? " us" : ""); tev.innerHTML = e ? "<b>" + scrMS(e.t) + "</b> " + e.n : ""; }
                    }
                    put(wn, (all ? "박은 와드" : "이때 살아 있는 와드") + " · HLE " + n[0] + " · 상대 " + n[1]); last = t; return mv;
                };
                const loop = (now) => { id = 0; if (!map.isConnected) return; const dt = Math.max(1, Math.min(100, now - at)); at = now; if (run && !hold) { S.t = Math.min(dur, S.t + dt / 1000 * (SCR.mapv || 8)); if (S.t >= dur) stop(); } if (draw(dt) || run) id = requestAnimationFrame(loop); };
                const ask = () => { if (!id) { at = performance.now() - 16; id = requestAnimationFrame(loop); } }, to = (t) => { S.t = Math.max(0, Math.min(dur, t)); ask(); }, play = $("mplay");
                const lab = () => { play.setAttribute("aria-pressed", String(!!run)); play.setAttribute("aria-label", run ? "멈춤" : "재생"); }; function stop() { run = 0; lab(); }
                if (who) { who.addEventListener("change", () => { S.who = who.value; ask(); }); b.querySelectorAll("[data-wm]").forEach((x) => x.addEventListener("click", () => { S.all = x.dataset.wm === "0"; re("map", scrV8); })); }
                if (tl) {
                    const go = () => { if (run) return stop(); if (S.t >= dur) S.t = last = 0; run = 1; lab(); ask(); }, thv = $("thv"), tbb = $("tbb"), M = [...tl.querySelectorAll("[data-ev]")]; let R = null, x0 = 0, mvd = false;
                    const px = (e) => Math.max(0, Math.min(R.width, e.clientX - R.left)), near = (x, e) => { const up = e.clientY - R.top < R.height / 2; let g = null, m = e.pointerType === "touch" ? 14 : 8; EV.forEach((v, i) => { const q = Math.abs(v.t / dur * R.width + (v.dx || 0) - x) + (v.us === up ? 0 : 3); if (q < m) { m = q; g = i; } }); return g; };
                    let hot = null; const hover = (e) => { const x = px(e), g = near(x, e), v = g === null ? null : EV[g]; if (g !== hot) { if (hot !== null) M[hot].classList.remove("hot"); if (g !== null) M[g].classList.add("hot"); hot = g; } tbb.innerHTML = scrMS(Math.floor(v && !hold ? v.t : x / R.width * dur)) + (v ? " <span>" + v.n + "</span>" : ""); const w = tbb.offsetWidth / 2; thv.style.transform = "translate3d(" + x + "px,0,0)"; tbb.style.transform = "translate3d(" + Math.max(w, Math.min(R.width - w, x)).toFixed(1) + "px,0,0) translateX(-50%)"; tl.classList.add("hv"); };
                    const out = () => { tl.classList.remove("hv"); if (hot !== null) M[hot].classList.remove("hot"); hot = null; }, rect = () => { R = tl.getBoundingClientRect(); };
                    tl.addEventListener("pointerenter", rect);
                    tl.addEventListener("pointerdown", (e) => { if (e.button) return; rect(); try { tl.setPointerCapture(e.pointerId); } catch (x) { /* 못 잡아도 막대 위에서는 됨 */ } hold = true; mvd = false; x0 = e.clientX; tl.classList.add("dg"); tl.focus({ preventScroll: true }); if (e.pointerType !== "touch") e.preventDefault(); to(px(e) / R.width * dur); hover(e); });
                    tl.addEventListener("pointermove", (e) => { rect(); if (hold) { if (Math.abs(e.clientX - x0) > 3) mvd = true; if (mvd) to(px(e) / R.width * dur); } if (hold || e.pointerType !== "touch") hover(e); });
                    const end = (e) => { if (!hold) return; hold = false; tl.classList.remove("dg"); if (e.type === "pointerup" && !mvd) { const g = near(px(e), e); if (g !== null) to(EV[g].t); } if (e.pointerType === "touch") out(); ask(); };
                    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => tl.addEventListener(n, end)); tl.addEventListener("pointerleave", () => { if (!hold) out(); });
                    tl.addEventListener("keydown", (e) => { const v = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -30, PageUp: 30, Home: -1e9, End: 1e9 }[e.key]; if (v) to(S.t + v * (e.shiftKey ? 10 : 1)); else if (e.key === " ") go(); else return; e.preventDefault(); e.stopPropagation(); });
                    play.addEventListener("click", go); b.querySelectorAll("[data-ms]").forEach((x) => x.addEventListener("click", () => to(S.t + +x.dataset.ms))); b.querySelectorAll("[data-mv]").forEach((x) => x.addEventListener("click", () => { SCR.mapv = +x.dataset.mv; b.querySelectorAll("[data-mv]").forEach((y) => y.setAttribute("aria-pressed", String(y === x))); }));
                    /* 원끼리 겹치면 옆으로 조금 밀어 놓음(폭이 바뀌면 다시) */
                    const lay = () => { mw = map.clientWidth || 1; tw = tl.clientWidth || 1; const e = { true: -99, false: -99 }; EV.forEach((v, i) => { if (v.k) return; const x = v.t / dur * tw, q = Math.min(Math.max(x, e[v.us] + 19), x + 24); e[v.us] = q; v.dx = q - x; M[i].style.marginLeft = v.dx.toFixed(1) + "px"; }); draw(null); };
                    lay(); const ro = new ResizeObserver(() => { if (!map.isConnected) ro.disconnect(); else if (map.clientWidth !== mw || tl.clientWidth !== tw) lay(); }); ro.observe(tl); ro.observe(map);
                } else draw(null);
            }
            /* ── 바로바로 맞추기(12/28 사용자 「스크림 기록할 때 선수 지표도 실시간으로 다 바뀌게」) ──
               ① 경기를 저장 · 수정하면 그 자리에서 선수 지표 10줄도 다시 셈  ② 빠졌거나 낡은 지표는 기록 권한이 있는 계정이 열 때 채움
               ③ 겹창이 열려 있는 동안 10초마다 서버의 맨 끝 시각만 보고, 바뀌었으면 받아서 보던 자리 그대로 다시 그림 */
            const SCR_LV = { t: 0, busy: false, n: 0, late: false, act: 0, heal: false, off: false };
            const scrTs = (v) => (v ? Date.parse(v) || 0 : 0), scrMx = (L, k) => (L || []).reduce((m, r) => Math.max(m, scrTs(r[k])), 0);
            async function scrResync(row) {   // 저장된 한 경기 → 선수 지표 다시 넣기
                let r = row; if (!r.detail) { const x = await rest("scrim1_games?select=id,played_on,patch,opp,result,updated_at,detail&id=eq." + row.id); r = x && x[0]; }
                if (!r || !r.detail || r.detail.src !== "grid" || !r.detail.z) return false; await scrPsave(r, await scrUnz(r.detail.z)); return true;
            }
            /* 지표가 없거나 경기 줄보다 낡은 경기(방금 저장 중일 수 있는 20초 안의 것은 다음에) */
            function scrStale() { const P = {}; (SCR.ps || []).forEach((p) => { if (!P[p.game_id] || scrTs(p.src_at) > P[p.game_id]) P[p.game_id] = scrTs(p.src_at); }); return (SCR.rows || []).filter((r) => r.gid && P[r.id] !== scrTs(r.updated_at) && Date.now() - scrTs(r.updated_at) > 2e4); }
            async function scrHeal() {
                if (SCR_LV.heal || SCR_LV.off || !scrCanWrite() || !SCR.ps || !SCR.rows) return; const L = scrStale().slice(0, 30); if (!L.length) return; SCR_LV.heal = true; let n = 0;
                try { for (const r of L) { try { if (await scrResync({ id: r.id })) n++; else r.gid = null; } catch (e) { if (e.status === 401 || e.status === 403) { SCR_LV.off = true; break; } r.gid = null; } } if (n) { await scrPload(true); scrLiveDraw(); } }
                finally { SCR_LV.heal = false; }
            }
            async function scrLive() {
                const h = $scr(); if (!h || h.hidden || document.hidden || SCR_LV.busy || !SCR.rows || (SCR.grid && SCR.grid.busy) || SCR.saving) return; SCR_LV.busy = true;
                try {
                    const full = SCR_LV.n++ % 6 === 5, A = (await rest("scrim1_games?select=id,updated_at&order=updated_at.desc" + (full ? "&limit=3000" : "&limit=1"))) || [], P = SCR.ps ? (await rest("scrim1_pstats?select=game_id,src_at&order=src_at.desc&limit=1")) || [] : null, R = SCR.rows; if (!R || SCR.saving) return;
                    const g = (A[0] ? scrTs(A[0].updated_at) : 0) !== scrMx(R, "updated_at") || (A[0] && !R.some((r) => r.id === A[0].id)) || (full && (A.length !== R.length || A.some((a) => !R.some((r) => r.id === a.id)))), p = P && SCR.ps && (P[0] ? scrTs(P[0].src_at) : 0) !== scrMx(SCR.ps, "src_at");
                    if (g || p) { const had = SCR.ps, was = R.length; if (g) await scrLoad(true); if (had || p) await scrPload(true); SCR_LV.late = true; if (g && SCR.rows.length > was) scrToast("새 경기 " + (SCR.rows.length - was) + "개를 반영했습니다"); }
                    if (SCR_LV.late) scrLiveDraw(); scrHeal(); scrLaneHeal(); scrSetHeal();
                } catch (e) { /* 잠깐 끊김 — 다음 차례에 다시 */ } finally { SCR_LV.busy = false; }
            }
            /* 보던 탭을 그 자리에서 다시 그림. 글자를 치거나 목록을 펴 놓은 중이면 미룬다 · 기록하기와 경기 하나를 보는 화면은 건드리지 않음 */
            function scrLiveDraw() {
                const R = scrR(), bd = R && R.querySelector(".bd"); if (!bd || $scr().hidden) return; const mode = SCR.tab === "list" ? (SCR.view ? "" : "list") : SCR.tab === "stat" || SCR.tab === "mu" ? SCR.tab : ""; if (!mode) { SCR_LV.late = false; return; }
                const a = R.activeElement, in_ = a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName); if (R.querySelector(".mac") || (in_ && Date.now() - SCR_LV.act < 8000)) { SCR_LV.late = true; return; }
                const key = a && bd.contains(a) ? Object.keys(a.dataset).map((k) => "[data-" + k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + '="' + CSS.escape(a.dataset[k]) + '"]').join("") : "", y = bd.scrollTop, sx = [...bd.querySelectorAll("div")].filter((d) => d.scrollLeft).map((d) => d.scrollLeft)[0] || 0; SCR_LV.late = false;
                if (mode === "stat") scrStatDraw(bd); else if (mode === "mu") scrMuDraw(bd); else { scrList(bd); scrFixImgs(bd); }
                bd.scrollTop = y; if (sx) { const d = [...bd.querySelectorAll("div")].find((e) => e.scrollWidth > e.clientWidth + 1); if (d) d.scrollLeft = sx; } if (key) { const e = bd.querySelector(key); if (e) { SCR.mfoc = 1; e.focus({ preventScroll: true }); SCR.mfoc = 0; } }
            }
            function scrLiveOn(on) { clearInterval(SCR_LV.t); SCR_LV.t = on ? setInterval(scrLive, 10000) : 0; }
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
                btn.disabled = true; SCR.saving = true; msg.className = "mut"; msg.textContent = "저장하는 중…";
                try {
                    const tidy = (a) => a.map((c) => c || null).reduceRight((acc, c) => (acc.length || c ? [c || "", ...acc] : acc), []);
                    const body = { played_on: F.played_on, opp: F.opp.trim(), set_no: F.set_no ? +F.set_no : null, patch: F.patch.trim() || null, side: F.side || null, result: F.result, dur_min: F.dur_min ? +F.dur_min : null,
                        our_picks: tidy(F.our_picks), opp_picks: tidy(F.opp_picks), our_bans: tidy(F.our_bans), opp_bans: tidy(F.opp_bans),
                        tags: F.tags.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12), note: F.note.trim() || null, shots: F.shots, detail: F.detail || null };
                    msg.textContent = "저장하는 중…";
                    const res = F.id
                        ? await rest("scrim1_games?id=eq." + F.id, { method: "PATCH", headers: { "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify(body) })
                        : await rest("scrim1_games", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=representation" }, body: JSON.stringify(body) });
                    const row = res && res[0]; if (!row) throw new Error("저장 권한이 없습니다");
                    logEvent(F.id ? "스크림 기록 수정" : "스크림 기록", row.played_on + " " + row.opp + (row.set_no ? " " + row.set_no : "") + " " + row.result);
                    let pm = ""; if (F.id && row.detail && row.detail.src === "grid") { try { await scrResync(row); } catch (e) { pm = " · 선수 지표는 고치지 못했습니다"; } }   // 고친 날짜 · 상대 · 패치 · 승패를 선수 지표에도
                    SCR.rows = null; await scrLoad(true);
                    window.dispatchEvent(new CustomEvent("hle-scrim-change"));
                    const wasEdit = !!F.id;
                    // 새 기록이면 같은 날 · 같은 상대 다음 세트를 바로 적을 수 있게 남긴다
                    SCR.form = wasEdit ? null : Object.assign(scrFormFrom(null), { played_on: row.played_on, opp: row.opp, patch: row.patch || "", set_no: row.set_no ? row.set_no + 1 : "", side: "" });
                    if (wasEdit) { SCR.view = row.id; await scrTab("list", true); }
                    else { scrWrite(bd); scrFixImgs(bd); const m2 = bd.querySelector("[data-a=msg]"); m2.className = "mut"; m2.innerHTML = '저장했습니다 — 같은 상대 다음 세트를 이어서 적을 수 있습니다. <button type="button" class="btn" data-a="see" style="padding:4px 10px">방금 기록 보기</button>'; m2.querySelector("[data-a=see]").onclick = () => { SCR.form = null; SCR.view = row.id; scrTab("list", true); }; }
                    scrToast("저장했습니다" + pm);
                } catch (e) {
                    btn.disabled = false; msg.className = "err"; msg.textContent = "저장하지 못했습니다: " + (e.message || e);
                } finally { SCR.saving = false; }
            }
