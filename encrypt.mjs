// HLE Hub 배포용 암호화 스크립트 (한/영 2개 언어)
// src/index.html(한국어) + src/index_en.html(영어, 있으면) →
//   ① 셸 + 내장문서(x-doc)로 분할
//   ② 각각 gzip 압축 → AES-256-GCM 암호화
//      · 셸    → payload.bin / payload_en.bin
//      · 문서  → p/<lang>-<id>-<hash>.bin   (탭을 열 때 그때 내려받음)
//   ③ 로그인 화면(index.html) 생성
// 사용: node encrypt.mjs [--out <폴더>]   (2026-11-02~ 기본 = 통합 출입문: 계정 로그인 · 열쇠는 _work/gate/team1.key → Supabase)
//       node encrypt.mjs --password      (예전 공용 비밀번호 방식 · 비밀번호는 비밀번호.txt에서 읽음)
//
// 분할하는 이유: 셸은 0.5MB인데 내장문서 6개가 22MB다. 예전에는 탭 하나를 보려고
// 22.5MB를 전부 내려받아 파싱했다. 이제 첫 화면은 셸 + 보고 있던 문서 하나만 받는다.
//
// IV를 난수가 아니라 평문 해시에서 유도하는 이유: 내용이 그대로면 결과 바이트도
// 그대로여서, 바뀐 문서의 파일만 새로 커밋된다(저장소 용량 절약). 같은 평문은 같은
// 암호문이 되고 다른 평문은 다른 IV를 받으므로 AES-GCM의 IV 재사용 조건에 걸리지 않는다.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { webcrypto as crypto, randomBytes, createHash } from "node:crypto";

const ITER = 600_000;
const PART_DIR = "p";

// 기본(출입문): 비밀번호 대신 무작위 열쇠(_work/gate/team1.key)로 잠그고, 출입문(gate-template.html)을 쓴다.
//         열쇠는 Supabase private.hub_keys 에도 넣어 두고, 1군 · 관리자 계정이 로그인하면 hub_key() 로 받는다.
//         열쇠 파일이 없으면 비밀번호 방식으로 넘어가지 않고 멈춘다(실수로 예전 방식이 배포되지 않게).
// --password: 예전 공용 비밀번호 방식(login-template.html). --gate 는 예전 호환용으로 그냥 받아 둔다.
// --out:  결과(index.html · payload*.bin · p/)를 다른 폴더에 쓴다(미리보기용 · 저장소 파일은 그대로).
const GATE = !process.argv.includes("--password");
if (GATE && !existsSync("_work/gate/team1.key")) {
    console.error("오류: _work/gate/team1.key(1군 허브 열쇠)가 없습니다. 이 PC에서 처음 배포한다면 열쇠 파일을 옮겨 오세요.");
    process.exit(1);
}
const oi = process.argv.indexOf("--out");
const OUT = oi > 0 && process.argv[oi + 1] ? process.argv[oi + 1].replace(/[\\/]+$/, "") : ".";
const P = (f) => OUT === "." ? f : OUT + "/" + f;
if (OUT !== ".") mkdirSync(OUT, { recursive: true });

const password = GATE ? "" : readFileSync("비밀번호.txt", "utf8").trim();
if (!GATE && password.length < 14) {
    console.error("오류: 비밀번호는 14자 이상이어야 합니다 (현재 " + password.length + "자)");
    process.exit(1);
}

// salt는 재배포 간 유지 (기기 기억 기능이 배포 후에도 살아있도록). 없으면 생성.
let salt;
if (existsSync("salt.txt")) {
    salt = Buffer.from(readFileSync("salt.txt", "utf8").trim(), "base64");
} else {
    salt = randomBytes(16);
    writeFileSync("salt.txt", salt.toString("base64"));
    console.log("salt.txt 신규 생성");
}

let key;
if (GATE) {
    const raw = Buffer.from(readFileSync("_work/gate/team1.key", "utf8").trim(), "base64");
    if (raw.length !== 32) { console.error("오류: _work/gate/team1.key 가 32바이트 열쇠가 아닙니다"); process.exit(1); }
    key = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt"]);
    console.log("출입문 방식: 열쇠 " + createHash("sha256").update(raw).digest("hex").slice(0, 8) + (OUT !== "." ? " · 결과 → " + OUT : ""));
} else {
    const keyMat = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    key = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" },
        keyMat, { name: "AES-GCM", length: 256 }, false, ["encrypt"]
    );
}

const imgMap = existsSync("img-map.json") ? JSON.parse(readFileSync("img-map.json", "utf8")) : null;

function rewriteImages(html) {
    if (!imgMap) return html;
    let n = 0;
    for (const [url, local] of Object.entries(imgMap)) {
        if (url === "__PREFIXES__") continue;
        if (html.includes(url)) { html = html.split(url).join(local); n++; }
    }
    for (const [prefix, local] of Object.entries(imgMap["__PREFIXES__"] || {})) {
        if (html.includes(prefix)) { html = html.split(prefix).join(local); n++; }
        const p2 = prefix.replace(/\/$/, ""), l2 = local.replace(/\/$/, "");
        if (html.includes(p2)) { html = html.split(p2).join(l2); n++; }
    }
    console.log("  이미지 URL 로컬 치환: " + n + "건");
    return html;
}

// ── 암호화 (IV는 평문에서 결정론적으로 유도) ──
async function seal(text, label) {
    const gz = gzipSync(Buffer.from(text), { level: 9 });
    const iv = createHash("sha256").update("hle-iv|" + label + "|").update(gz).digest().subarray(0, 12);
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, gz);
    const payload = Buffer.concat([iv, Buffer.from(cipher)]);
    const hash = createHash("sha256").update(payload).digest("hex").slice(0, 10);
    return { payload, hash };
}

// ── 셸 ↔ 내장문서 분할 ──
// 내장문서 본문 안의 닫는 script 태그는 이미 %%ENDSCRIPT%% 토큰으로 치환되어 있으므로
// 여는 태그 뒤 첫 닫는 태그가 곧 그 문서의 끝이다.
const XDOC = /<script type="text\/x-doc" id="([a-z0-9-]+)">/g;
const CLOSE = "</" + "script>";

function splitDocs(html) {
    const parts = [];
    let out = "", cursor = 0, m;
    XDOC.lastIndex = 0;
    while ((m = XDOC.exec(html)) !== null) {
        const bodyStart = m.index + m[0].length;
        const bodyEnd = html.indexOf(CLOSE, bodyStart);
        if (bodyEnd === -1) throw new Error("내장문서 " + m[1] + " 의 닫는 태그를 찾지 못했습니다");
        const id = m[1].replace(/^src-/, "");
        parts.push({ id, body: html.slice(bodyStart, bodyEnd) });
        out += html.slice(cursor, bodyStart);   // 여는 태그까지만 남기고 본문은 비운다
        cursor = bodyEnd;
        XDOC.lastIndex = bodyEnd;
    }
    out += html.slice(cursor);
    return { shell: out, parts };
}

// ── 허브 안에 주입할 스크립트 (지연 로딩 + 언어 전환) ──
function hubRuntime(manifest, otherLang, label, title, opts) {
    const S = "<" + "script", E = "</" + "script>";
    // 2026 보관판처럼 다른 언어판이 없으면 언어 단추를 넣지 않는다(눌러도 바뀔 판이 없고, 같은 주소의 첫 허브 언어만 바뀐다)
    const langBtn = otherLang ? `<div id="hlelang" title="${title}" style="position:fixed;right:68px;top:14px;z-index:50;letter-spacing:.14em;font-size:10px;font-weight:700;color:#c3c2b7;background:#1a1a19;border:1px solid rgba(255,255,255,.10);border-radius:999px;padding:4px 12px;cursor:pointer;opacity:.55;transition:opacity .2s,color .2s;user-select:none" onmouseover="this.style.opacity=1;this.style.color='#f37321'" onmouseout="this.style.opacity=.55;this.style.color='#c3c2b7'">${label}</div>` : "";
    return `
${S} type="application/json" id="hle-parts">${JSON.stringify(manifest)}${E}
<style>/* Cowork 원본의 헤더 언어 링크(master_en.html 상대경로, 배포 구조에선 404)를 숨김 */
#langtoggle{display:none!important}
/* 2026-10-12 사용자 요청: LOG 창 머리의 「팀 전력분석 열기」 바로가기 버튼 숨김 (팀 전력분석은 분석 개요 서브탭으로 그대로 열림) */
#ulogpanel .uhead .uopen{display:none!important}
#ulogpanel .uhead .uclose{margin-left:auto}</style>
${langBtn}
${S}>
/* ══ 내장문서 지연 로딩 ══
   셸에는 문서 본문이 비어 있다. 처음 열리는 문서 하나만 로그인 화면이 채워 넣고,
   나머지는 그 탭을 처음 누를 때 여기서 내려받아 채운다. */
(function(){
    "use strict";
    var MAN = {};
    try { MAN = JSON.parse(document.getElementById("hle-parts").textContent); } catch(e) {}
    var PARTS = MAN.parts || {};
    var loaded = Object.create(null);
    var inflight = Object.create(null);
    var keyPromise = null;

    /* 이미 본문이 채워져 있는 문서(로그인 화면이 넣어준 시작 문서)는 받을 필요가 없다 */
    Object.keys(PARTS).forEach(function(id){
        var el = document.getElementById("src-" + id);
        if (el && el.textContent.length > 0) loaded[id] = true;
    });

    function getKey(){
        if (keyPromise) return keyPromise;
        var b64 = null;
        try { b64 = sessionStorage.getItem("hlehub_sk") || localStorage.getItem("hlehub_k"); } catch(e) {}
        if (!b64) return Promise.reject(new Error("no key"));
        var raw = Uint8Array.from(atob(b64), function(c){ return c.charCodeAt(0); });
        keyPromise = crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["decrypt"]);
        return keyPromise;
    }

    function note(msg){
        var el = document.getElementById("loading");
        if (el) { el.textContent = msg; el.style.display = "grid"; }
    }

    /* 셸(129차~)은 문서마다 iframe 을 만들고(f.__id) 데이터 문서는 미리 읽어 보관한다.
       본문이 오기 전에 만들어진 빈 iframe 이 남아 있으면 지금 채운 본문으로 다시 읽힌다.
       __ready 를 내려 두면 셸의 show() 가 load 를 기다렸다가 보여 준다. */
    function repairFrames(id){
        var el = document.getElementById("src-" + id);
        if (!el) return;
        var src = null;
        Array.prototype.forEach.call(document.querySelectorAll("iframe"), function(f){
            if (f.__id !== id || !f.__src) return;
            if ((f.srcdoc || "").length > 64) return;          // 이미 제대로 읽힌 프레임
            if (src === null) src = el.textContent.split("%%ENDSCRIPT%%").join("</scr" + "ipt");
            f.__ready = 0;
            f.srcdoc = src;
        });
    }

    function fetchPart(id, onProgress){
        if (loaded[id]) return Promise.resolve();
        if (inflight[id]) return inflight[id];
        var url = PARTS[id];
        if (!url) return Promise.reject(new Error("unknown part " + id));
        inflight[id] = (async function(){
            var k = await getKey();
            var res = await fetch(url);
            if (!res.ok) throw new Error("fetch " + res.status);
            var total = Number(res.headers.get("content-length") || 0);
            var buf;
            if (res.body && onProgress && total) {
                var reader = res.body.getReader(), chunks = [], got = 0;
                for (;;) {
                    var r = await reader.read();
                    if (r.done) break;
                    chunks.push(r.value); got += r.value.length;
                    onProgress(Math.min(99, Math.round(got / total * 100)));
                }
                buf = new Uint8Array(got);
                var off = 0;
                chunks.forEach(function(c){ buf.set(c, off); off += c.length; });
            } else {
                buf = new Uint8Array(await res.arrayBuffer());
            }
            var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, k, buf.slice(12));
            var text = await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
            var el = document.getElementById("src-" + id);
            if (!el) throw new Error("no slot " + id);
            el.textContent = text;
            loaded[id] = true;
            repairFrames(id);
        })();
        inflight[id].catch(function(){ delete inflight[id]; });
        return inflight[id];
    }

    function openDoc(id){
        var rid = real(id);
        if (loaded[rid] || !PARTS[rid]) { if (shellShow) shellShow(id); return; }
        note("문서 여는 중…");
        fetchPart(rid, function(p){ note("문서 여는 중… " + p + "%"); }).then(function(){
            if (shellShow) shellShow(id);
        }).catch(function(){
            note("문서를 불러오지 못했습니다. 새로고침 해주세요.");
        });
    }

    /* 탭 클릭을 캡처 단계에서 가로챈다 — 셸의 기존 핸들러(버블)보다 먼저 돈다.
       셸은 그룹 탭을 누르면 「그 그룹에서 마지막으로 보던 문서」를 연다. 어떤 문서가
       열릴지 미리 알아야 그 조각만 받으므로 같은 규칙을 여기서도 따라 둔다. */
    var OPT = ${JSON.stringify(opts || {})};   /* 빌드 때 셸에서 감지: firstDoc · keep · groups */
    /* 258차~: 셸 GROUPS 를 빌드 때 읽어 온다(상대 분석 탭 등 새 탭). 못 읽으면 예전 고정값 */
    var GROUPS = OPT.groups || { scout: ["scout"], data: ["db", "planner"], vault: ["lab", "old", "wz"] };
    var OWNER = {}, LAST = {};
    Object.keys(GROUPS).forEach(function(g){
        GROUPS[g].forEach(function(d){ OWNER[d] = g; });
        LAST[g] = GROUPS[g][0];
    });
    Object.keys(loaded).forEach(function(id){ if (OWNER[id]) LAST[OWNER[id]] = id; });
    /* 425차~: 셸의 VS(다른 문서 안에 있지만 따로 칩으로 두는 화면 — 자료실의 복기 노트 · 게임 데이터 등). 조각은 그 문서(db) 것을 받는다 */
    var ALIAS = OPT.alias || {};
    function real(id){ return ALIAS[id] || id; }

    var tabs = document.getElementById("tabs");
    /* 425차~: 문서 칩 줄(#docbar .subnav)은 #tabs 밖에 있다 — 문서 전체에서 잡는다 */
    if (tabs) document.addEventListener("click", function(e){
        var t = e.target;
        if (!t || !t.closest) return;
        var s = t.closest(".subnav button");
        var id = s ? s.dataset.doc : null;
        if (!id) {
            var b = t.closest("button.tab");
            if (!b || !tabs.contains(b)) return;
            /* 129차~ 셸: 상단 탭은 언제나 그 그룹의 첫 문서. 그 전 셸: 마지막으로 보던 문서 */
            id = OPT.firstDoc ? (GROUPS[b.dataset.tab] || [])[0] : LAST[b.dataset.tab];
            if (!id) return;
        }
        if (OWNER[id]) LAST[OWNER[id]] = id;       // 셸과 같은 상태를 유지한다
        if (loaded[real(id)] || !PARTS[real(id)]) return;      // 이미 있으면 셸에 그대로 넘긴다
        e.stopPropagation();
        e.preventDefault();
        openDoc(id);
    }, true);

    /* 안전망 — 위 규칙이 어긋나 빈 문서가 열렸을 때 되살린다.
       셸의 show() 는 실제로 연 문서 id 를 localStorage 에 남기므로 그걸 믿는다.
       (탭 구성이 나중에 바뀌어도 이 경로가 있으면 빈 화면으로 끝나지 않는다) */
    var frame = document.getElementById("frame");
    var recovering = false;
    if (frame) frame.addEventListener("load", function(){
        if (recovering) return;
        var id = null;
        try { id = localStorage.getItem("hle-hub-tab"); } catch(e) {}
        if (id) id = real(id);
        if (!id || loaded[id] || !PARTS[id]) return;
        recovering = true;
        note("문서 여는 중…");
        fetchPart(id, function(p){ note("문서 여는 중… " + p + "%"); }).then(function(){
            if (OWNER[id]) LAST[OWNER[id]] = id;
            if (shellShow) shellShow(id);
        }).catch(function(){
            note("문서를 불러오지 못했습니다. 새로고침 해주세요.");
        }).then(function(){ recovering = false; });
    });

    /* 안전망 2 — 셸(129차~)이 직접 만든 iframe(f.__id)이 빈 채로 읽혔으면 그 문서를 받아 채운다.
       iframe 의 load 는 거품이 일지 않지만 캡처 단계에서는 document 까지 올라온다. */
    document.addEventListener("load", function(e){
        var f = e.target;
        if (!f || f.tagName !== "IFRAME" || !f.__id) return;
        var id = f.__id;
        if (loaded[id] || !PARTS[id]) return;
        fetchPart(id).catch(function(){});   // 채워지면 repairFrames 가 그 프레임을 다시 읽힌다
    }, true);

    /* 셸이 보관해 두는 문서(KEEP — 데이터 문서)는 오프닝이 도는 동안 미리 받아 둔다.
       그래야 셸의 「미리 읽기」가 빈 칸이 아니라 실제 본문을 읽는다. */
    if (OPT.keep && OPT.keep.length) setTimeout(function(){
        try { if (navigator.connection && navigator.connection.saveData) return; } catch(e) {}
        OPT.keep.forEach(function(id){ if (PARTS[id] && !loaded[id]) fetchPart(id).catch(function(){}); });
    }, 1200);

    /* LOG 드로어 등에서 쓰는 전역 진입점에도 같은 보호를 씌운다 */
    var shellShow = window.hubShow;
    window.hubShow = function(id){
        if (!loaded[real(id)] && PARTS[real(id)]) { openDoc(id); return; }
        if (shellShow) shellShow(id);
    };

    /* 한가할 때 나머지 문서를 미리 내려받아 캐시에 올려 둔다(복호화는 필요할 때).
       파일 이름에 내용 해시가 들어 있어 바뀌지 않은 문서는 다음 방문 때 다시 받지 않는다. */
    function warm(){
        try { if (navigator.connection && navigator.connection.saveData) return; } catch(e) {}
        var rest = Object.keys(PARTS).filter(function(id){ return !loaded[id] && !inflight[id]; });
        (function next(){
            var id = rest.shift();
            if (!id) return;
            fetch(PARTS[id]).then(function(){ setTimeout(next, 300); }, function(){ setTimeout(next, 2000); });
        })();
    }
    if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 8000 });
    else setTimeout(warm, 4000);

    /* 언어 전환: 언어만 기록하고 새로고침. 세션 키가 남아 있어 재로그인은 없다. */
    var btn = document.getElementById("hlelang");
    if (btn) btn.addEventListener("click", function(){
        btn.textContent = "…";
        try { localStorage.setItem("hlehub_lang", "${otherLang}"); } catch(e) {}
        location.reload();
    });
})();
${E}`;
}

// ── p/ 디렉터리 ──
// base: 허브가 놓이는 하위 폴더("" = 사이트 맨 위 · "2026/" = 2026 보관판). 조각 주소(p/…)는 그 폴더 기준 상대 경로라 셸 · 출입문은 그대로 쓴다.
const keepFiles = new Map();   // base → 쓰는 조각 파일 이름

async function buildLang(srcPath, shellOut, lang, otherLang, label, title, base = "") {
    if (!existsSync(P(base + PART_DIR))) mkdirSync(P(base + PART_DIR), { recursive: true });
    if (!keepFiles.has(base)) keepFiles.set(base, new Set());
    const html = rewriteImages(readFileSync(srcPath, "utf8"));
    const { shell, parts } = splitDocs(html);

    // 셸이 시작 문서를 고정하는지 감지한다 (Cowork 125차~: 항상 분석 개요로 시작).
    // 저장된 탭(hle-hub-tab)을 읽지 않고 `var start = '<id>'`만 있으면 고정, 읽으면 기억형.
    // 295차~: `var start = 'scout';` 줄은 로더 계약으로 남기고 바로 뒤에서 `start = 'db';` 로 덮어쓴다 → 덮어쓴 값을 쓴다.
    // CHANGELOG 주석에도 같은 문구가 나오므로 셸 맨 뒤(실제 코드)의 것을 잡는다.
    const fixedAll = [...shell.matchAll(/var start = '([a-z0-9-]+)';/g)];
    const fixedM = fixedAll.length ? fixedAll[fixedAll.length - 1] : null;
    let fixedId = fixedM ? fixedM[1] : null;
    if (fixedM) {
        const tail = shell.slice(fixedM.index + fixedM[0].length, fixedM.index + fixedM[0].length + 1500);
        const cut = tail.search(/show\(start\)/);
        const over = [...(cut >= 0 ? tail.slice(0, cut) : tail).matchAll(/(?:^|[;\s])start = '([a-z0-9-]+)';/g)].pop();
        if (over) fixedId = over[1];
    }
    const readsLast = /getItem\(\s*['"]hle-hub-tab['"]\s*\)/.test(shell);
    const fixedStart = (fixedId && !readsLast) ? fixedId : null;
    console.log("  시작 문서: " + (fixedStart ? fixedStart + " (셸 고정)" : "마지막으로 본 탭"));

    const manifest = { lang, parts: {} };
    let partBytes = 0;
    for (const p of parts) {
        const { payload, hash } = await seal(p.body, lang + "-" + p.id);
        const file = PART_DIR + "/" + lang + "-" + p.id + "-" + hash + ".bin";
        // 내용이 그대로면 파일도 그대로 — 굳이 다시 쓰지 않는다
        if (!existsSync(P(base + file))) writeFileSync(P(base + file), payload);
        keepFiles.get(base).add(file.slice(PART_DIR.length + 1));
        manifest.parts[p.id] = file;
        partBytes += payload.length;
        console.log("    " + base + file + "  " + (payload.length / 1048576).toFixed(2) + "MB");
    }

    // 셸 동작 감지 (129차~): 상단 탭 = 그룹 첫 문서 / 보관 문서(KEEP)
    const firstDoc = /show\(\s*GROUPS\[\s*b\.dataset\.tab\s*\]\[0\]\[0\]\s*\)/.test(shell);
    const keepM = shell.match(/var KEEP = \{([^}]*)\}/);
    const keep = keepM ? [...keepM[1].matchAll(/([a-z0-9-]+)\s*:/g)].map(m => m[1]) : [];
    // 139차~: 선언 뒤에 덧붙이는 형태(KEEP.lab = 1;)도 보관 문서로 친다
    for (const m of shell.matchAll(/\bKEEP\.([a-z0-9]+)\s*=\s*1\b/g)) if (!keep.includes(m[1])) keep.push(m[1]);
    // 258차~: 상단 탭 → 문서 목록(var GROUPS = { tab: [['id', …], …], … })
    let groups = null;
    const gM = shell.match(/var GROUPS = \{([\s\S]*?)\};/);
    if (gM && firstDoc) {   /* 동결된 영어판(예전 셸)은 고정값 그대로 둔다 */
        groups = {};
        for (const m of gM[1].replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([a-z0-9]+)\s*:\s*\[((?:\s*\[[^\]]*\]\s*,?)*)\s*\]/g))
            groups[m[1]] = [...m[2].matchAll(/\[\s*'([a-z0-9-]+)'/g)].map(x => x[1]);
        if (!Object.keys(groups).length) groups = null;
    }
    console.log("  탭 규칙: " + (firstDoc ? "그룹 첫 문서" : "마지막 문서") + (keep.length ? " · 보관 문서 " + keep.join(",") : "")
        + (groups ? " · 탭 " + Object.entries(groups).map(([g, d]) => g + "[" + d.join(",") + "]").join(" ") : " · 탭 목록 감지 못 함(고정값)"));
    // 425차~: var VS = {review:1, …} — 데이터 문서 안의 화면을 자료실 칩으로 둔 것. 조각이 없는 이름이라 db 로 이어 준다
    let alias = null;
    const vM = shell.match(/var VS = \{([^}]*)\}/);
    if (vM && manifest.parts.db) { alias = {}; [...vM[1].matchAll(/([a-z0-9-]+)\s*:/g)].forEach(x => { if (!manifest.parts[x[1]]) alias[x[1]] = "db"; }); if (!Object.keys(alias).length) alias = null; }
    if (alias) console.log("  문서 안 화면(칩만 따로): " + Object.keys(alias).join(",") + " → db");
    if (groups) Object.values(groups).flat().forEach(d => { if (!manifest.parts[d] && !(alias && alias[d])) console.log("  ⚠ 탭 목록의 " + d + " 는 조각도 없고 이어 줄 문서도 모릅니다 — 셸 확인"); });
    const runtime = hubRuntime(manifest, otherLang, label, title, { firstDoc, keep, groups, alias });
    // 132차 보정: 로그인 화면에서 이어받은 오프닝(.pre)은 `#hubIntro.pre.in .bg` 규칙이 더 강해서
    // `#hubIntro.out .bg` 소거가 안 먹고 주황 빛이 열린 뒤에도 남는다 → 원본이 .pre 열림을 직접 다룰 때까지 덧붙인다
    let shellIn = shell;
    if (shell.includes("#hubIntro.pre.in .bg") && !/#hubIntro\.pre(\.in)?\.out/.test(shell)) {
        const fix = '<style id="hle-intro-prefix">#hubIntro.pre.in.out .bg,#hubIntro.pre.in.out .lg::before{animation:hiFadeOut .25s ease forwards}</style>';
        const s0 = shell.indexOf('<style id="hle-intro125">'), s1 = s0 === -1 ? -1 : shell.indexOf("</style>", s0);
        shellIn = s1 === -1 ? shell.replace("</head>", fix + "</head>") : shell.slice(0, s1 + 8) + fix + shell.slice(s1 + 8);
        console.log("  오프닝 보정: 이어받은 오프닝도 열릴 때 주황 빛 소거");
    }
    const i = shellIn.lastIndexOf("</body>");
    const shellFinal = i === -1 ? shellIn + runtime : shellIn.slice(0, i) + runtime + shellIn.slice(i);

    const { payload, hash } = await seal(shellFinal, lang + "-shell");
    writeFileSync(P(base + shellOut), payload);
    console.log("  " + base + shellOut + " (셸): " + (payload.length / 1048576).toFixed(2) + "MB"
        + "  · 문서 " + parts.length + "개 합계 " + (partBytes / 1048576).toFixed(1) + "MB");
    // 130차~: 셸 오프닝이 로그인 화면 오프닝을 이어받는지(hle-intro-t0 신호를 읽는지)
    const introOk = shell.includes("hle-intro-t0");
    // 12/16(397차~): 허브 셸이 오프닝을 기기당 하루 한 번만 띄움(localStorage hubIntroDay) — 그 셸이면 출입문도 같은 키로 오프닝을 건너뜀
    const introDay = introOk && shell.includes("hubIntroDay");
    console.log("  로딩 오프닝: " + (introOk ? "로그인 화면이 오프닝으로 덮음" + (introDay ? " · 하루 한 번" : "") : "스피너(예전 방식)"));
    return { url: shellOut + "?v=" + hash, manifest, fixedStart, introOk, introDay };
}

// ── 빌드 ──
console.log("한국어판 빌드...");
const ko = await buildLang("src/index.html", "payload.bin", "ko", "en", "EN", "Switch to English");

let en = null;
if (existsSync("src/index_en.html")) {
    console.log("영어판 빌드...");
    en = await buildLang("src/index_en.html", "payload_en.bin", "en", "ko", "KO", "한국어로 전환");
}

// 2026 보관판(2026-11-16~ · Cowork 연도별_허브_배포_요청): src/index_2026.html 이 있으면 → 2026/index.html · 2026/payload.bin · 2026/p/
// 같은 열쇠 · 같은 출입문 · 같은 출처라 한 번 로그인으로 두 쪽 다 열린다. 영어판은 없다.
let y2026 = null;
if (existsSync("src/index_2026.html")) {
    console.log("2026 보관판 빌드...");
    y2026 = await buildLang("src/index_2026.html", "payload.bin", "ko", null, "", "", "2026/");
}

// 더 이상 쓰이지 않는 조각 파일 정리(허브 폴더마다)
let pruned = 0;
for (const [base, keep] of keepFiles) {
    for (const f of readdirSync(P(base + PART_DIR))) {
        if (f.endsWith(".bin") && !keep.has(f)) { unlinkSync(P(base + PART_DIR + "/" + f)); pruned++; }
    }
}
if (pruned) console.log("사용하지 않는 조각 " + pruned + "개 삭제");

let template = readFileSync(GATE ? "gate-template.html" : "login-template.html", "utf8");
// 12/18: 1군 스크림 기록은 gate-scrim.js 로 따로 둔다(Cowork 가 고침) — 출입문 자리표에 그대로 끼워 넣는다
if (GATE) {
    const MARK = "/*__GATE_SCRIM__*/";
    if (template.split(MARK).length !== 2) throw new Error("gate-template.html 에 " + MARK + " 자리표가 정확히 하나 있어야 합니다");
    const scrim = readFileSync("gate-scrim.js", "utf8").replace(/\s+$/, "");
    if (/<\/script/i.test(scrim)) throw new Error("gate-scrim.js 안에 </script 글자가 있으면 출입문이 깨집니다");
    if (/__[A-Z0-9_]+__/.test(scrim)) throw new Error("gate-scrim.js 안에 빌드 자리표(__이름__) 꼴 글자를 쓰지 마세요");
    template = template.replace(MARK, () => scrim);
    // 12/28: 2군 스크림 기록(gate-scrim2.js · Cowork 가 고침) — 1군 판과 이름이 같아서 따로 감싸 넣고 scrimInit 만 scrim2Init 으로 꺼낸다
    const MARK2 = "/*__GATE_SCRIM2__*/";
    if (template.split(MARK2).length !== 2) throw new Error("gate-template.html 에 " + MARK2 + " 자리표가 정확히 하나 있어야 합니다");
    const scrim2 = readFileSync("gate-scrim2.js", "utf8").replace(/\s+$/, "");
    if (/<\/script/i.test(scrim2)) throw new Error("gate-scrim2.js 안에 </script 글자가 있으면 출입문이 깨집니다");
    if (/__[A-Z0-9_]+__/.test(scrim2)) throw new Error("gate-scrim2.js 안에 빌드 자리표(__이름__) 꼴 글자를 쓰지 마세요");
    if (!/function scrimInit\(\)/.test(scrim2) || !/HLE2GATE/.test(scrim2) || /scrim1_|HLEGATE\b/.test(scrim2)) throw new Error("gate-scrim2.js 가 2군 판이 아닌 것 같습니다(scrim1_ · HLEGATE 가 있거나 scrimInit · HLE2GATE 가 없음)");
    template = template.replace(MARK2, () => "const scrim2Init = (() => {\n" + scrim2 + "\n            return scrimInit;\n            })();");
}
const gatePage = (ko, en) => template
    .replace("__SALT_B64__", salt.toString("base64"))
    .replace("__ITER__", String(ITER))
    .replace("__PAYLOAD_URL__", ko.url)
    .replace("__PAYLOAD_EN_URL__", en ? en.url : "")
    .replace("__PARTS_KO__", JSON.stringify(ko.manifest.parts))
    .replace("__PARTS_EN__", JSON.stringify(en ? en.manifest.parts : {}))
    .replace("__START_KO__", JSON.stringify(ko.fixedStart))
    .replace("__START_EN__", JSON.stringify(en ? en.fixedStart : null))
    .replace("__INTRO_KO__", JSON.stringify(!!ko.introOk))
    .replace("__INTRO_EN__", JSON.stringify(!!(en && en.introOk)))
    .replace("__INTRO_DAY_KO__", JSON.stringify(!!ko.introDay))
    .replace("__INTRO_DAY_EN__", JSON.stringify(!!(en && en.introDay)));

const out = gatePage(ko, en);
writeFileSync(P("index.html"), out);
console.log("완료: " + P("index.html") + " " + (out.length / 1024).toFixed(0) + "KB · 한국어" + (en ? " + 영어" : " 단독"));
if (y2026) {
    const out26 = gatePage(y2026, null);
    writeFileSync(P("2026/index.html"), out26);
    console.log("완료: " + P("2026/index.html") + " " + (out26.length / 1024).toFixed(0) + "KB · 2026 보관판");
}
