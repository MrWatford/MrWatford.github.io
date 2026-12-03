/* Coding Academy — Environment B: the Website Studio (HTML, CSS, JavaScript with a live preview).
   Uses CodeMirror 5 (js/academy/lib/codemirror, MIT) for the editors.

   SAFETY: student code runs ONLY inside a sandboxed <iframe> (sandbox="allow-scripts", no
   allow-same-origin), so it can't touch this website, saved progress, cookies, or the parent page.
   A Content-Security-Policy inside the preview blocks all network requests (pictures come from the
   built-in library as data: URLs). Loops get a counter that stops them after 200,000 turns, and
   alert/prompt/confirm are replaced so they can't trap the page.

   StudioCode.activity(el, api, cfg, ctx)   a lesson challenge (see lesson.js)
   StudioCode.free(el, { templates })       the free-play studio
   cfg = { id, files: { html, css, js }, tabs: ["html","css","js"], checks: [{ text, test(ctx) }], hint }
   A check's test gets ctx = { html, css, js, doc (inert parsed copy), count(sel), text(sel),
     style(sel, prop) (computed style from a script-free render), run(steps) (Promise: clicks/reads
     in a scripted copy), problems } and returns true/false (or a Promise of one). */
(function () {
  "use strict";
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  var CHECKED = { html: 1, head: 1, body: 1, title: 1, h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, p: 1, ul: 1, ol: 1, li: 1, div: 1, section: 1, header: 1, footer: 1, main: 1, nav: 1, article: 1, aside: 1, a: 1, strong: 1, em: 1, b: 1, i: 1, u: 1, span: 1, button: 1, table: 1, tr: 1, td: 1, th: 1, label: 1, form: 1, figure: 1, figcaption: 1, blockquote: 1, style: 1, script: 1 };
  var CSS_PROPS = ("color background background-color background-image background-size background-position background-repeat border border-color border-width border-style border-radius border-top border-bottom border-left border-right " +
    "margin margin-top margin-bottom margin-left margin-right padding padding-top padding-bottom padding-left padding-right width height max-width min-width max-height min-height " +
    "font font-family font-size font-weight font-style line-height letter-spacing text-align text-decoration text-transform text-shadow display flex flex-direction flex-wrap justify-content align-items align-content gap row-gap column-gap " +
    "flex-grow flex-shrink flex-basis order grid grid-template-columns grid-template-rows grid-column grid-row grid-gap place-items place-content position top bottom left right z-index float clear overflow overflow-x overflow-y " +
    "box-shadow box-sizing opacity cursor transition transform animation list-style list-style-type outline vertical-align white-space word-break object-fit visibility content filter aspect-ratio accent-color user-select").split(" ");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function lineAt(str, idx) { return str.slice(0, idx).split("\n").length; }
  function dist(a, b) {
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (j = 0; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }

  /* ---------- friendly problem finders ---------- */
  function htmlProblems(html) {
    var out = [], stack = [];
    var clean = html.replace(/<!--[\s\S]*?-->/g, function (m) { return m.replace(/[^\n]/g, " "); })
                    .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, function (m, a, t, body, b) { return a + body.replace(/[^\n]/g, " ") + b; });
    var re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g, m;
    while ((m = re.exec(clean))) {
      var closing = !!m[1], tag = m[2].toLowerCase(), line = lineAt(clean, m.index);
      if (VOID[tag] || m[3].trim().slice(-1) === "/") continue;
      if (!closing) { if (CHECKED[tag]) stack.push({ tag: tag, line: line }); continue; }
      if (!CHECKED[tag]) continue;
      var at = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { at = i; break; }
      if (at === -1) { out.push({ line: line, msg: "Line " + line + ": there's a closing </" + tag + "> tag, but no <" + tag + "> was opened before it." }); continue; }
      for (var j = stack.length - 1; j > at; j--) {
        if (stack[j].tag === "li" || stack[j].tag === "p") continue;   // browsers forgive these, so do we
        out.push({ line: stack[j].line, msg: "Line " + stack[j].line + ": the <" + stack[j].tag + "> tag was never closed. Add </" + stack[j].tag + "> where it should end." });
      }
      stack.length = at;
    }
    stack.forEach(function (s) { if (s.tag !== "li" && s.tag !== "p" && s.tag !== "html" && s.tag !== "body" && s.tag !== "head") out.push({ line: s.line, msg: "Line " + s.line + ": the <" + s.tag + "> tag was never closed. Add </" + s.tag + "> where it should end." }); });
    var imgs = clean.match(/<img\b[^>]*>/gi) || [];
    imgs.forEach(function (t) { if (!/\balt\s*=/.test(t)) out.push({ line: lineAt(clean, clean.indexOf(t)), msg: "Line " + lineAt(clean, clean.indexOf(t)) + ": an <img> is missing alt text. Add alt=\"…\" describing the picture for people who can't see it." }); });
    return out;
  }
  function cssProblems(css) {
    var out = [], clean = css.replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, " "); });
    var depth = 0, open = -1;
    for (var i = 0; i < clean.length; i++) {
      if (clean[i] === "{") { depth++; open = i; }
      if (clean[i] === "}") { depth--; if (depth < 0) { out.push({ line: lineAt(clean, i), msg: "Line " + lineAt(clean, i) + ": there's an extra } with no matching {." }); depth = 0; } }
    }
    if (depth > 0) out.push({ line: lineAt(clean, open), msg: "Line " + lineAt(clean, open) + ": a { was opened but never closed with }." });
    var re = /([^{}]*)\{([^{}]*)\}/g, m;
    while ((m = re.exec(clean))) {
      var bodyStart = m.index + m[1].length + 1;
      var sel = m[1].trim();
      if (!sel) out.push({ line: lineAt(clean, m.index), msg: "Line " + lineAt(clean, bodyStart) + ": a rule is missing its selector (what should these styles apply to?)." });
      m[2].split(";").forEach(function (decl) {
        if (!decl.trim()) return;
        var off = bodyStart + m[2].indexOf(decl), ln = lineAt(clean, off + decl.search(/\S/));
        var parts = decl.split(":");
        if (parts.length < 2) { out.push({ line: ln, msg: "Line " + ln + ": \"" + decl.trim().slice(0, 30) + "\" needs a colon, like color: blue;" }); return; }
        if (parts.length > 2 && /\n\s*[a-z-]+\s*:/.test(decl) && !/url\(|https?:/.test(decl)) { out.push({ line: ln, msg: "Line " + ln + ": a semicolon ( ; ) seems to be missing at the end of this line." }); return; }
        var prop = parts[0].trim().toLowerCase();
        if (prop.indexOf("--") === 0 || /^-(webkit|moz|ms)-/.test(prop)) return;
        if (CSS_PROPS.indexOf(prop) === -1) {
          var best = null, bd = 9;
          CSS_PROPS.forEach(function (p) { var d = dist(prop, p); if (d < bd) { bd = d; best = p; } });
          out.push({ line: ln, msg: "Line " + ln + ": \"" + prop + "\" isn't a CSS property" + (bd <= 3 ? ". Did you mean \"" + best + "\"?" : ". Check the spelling.") });
        }
      });
    }
    return out;
  }
  function jsFriendly(msg) {
    msg = String(msg || "");
    if (/STUDIO_LOOP/.test(msg)) return "Your code ran a loop too many times, so it was stopped. Check that the loop has a way to end.";
    var m;
    if ((m = /(\w+) is not defined/.exec(msg))) return "\"" + m[1] + "\" hasn't been created. Check the spelling (capital letters count!), or create it first with let.";
    if (/reading 'addEventListener'|reading 'textContent'|reading 'innerHTML'|reading 'style'|of null/.test(msg)) return "Your code looked for an element that isn't on the page. Make sure the id in getElementById(\"…\") exactly matches an id in your HTML.";
    if ((m = /([\w.]+) is not a function/.exec(msg))) return "\"" + m[1] + "\" isn't something you can call. Check the spelling, for example addEventListener or getElementById.";
    if (/Unexpected end of input/.test(msg)) return "Your code ends too soon. A } or ) is probably missing.";
    if (/missing \) after argument list/.test(msg)) return "A ) is missing. Every ( needs a matching ).";
    if (/Unexpected token|Unexpected identifier|Invalid or unexpected token|Unexpected string|Unexpected number/.test(msg)) return "Something is out of place: maybe a missing quote, comma, ) or }, or a typo.";
    if (/Assignment to constant/.test(msg)) return "You tried to change a const. Use let for values that change.";
    return msg;
  }

  /* ---------- loop guard: adds a counter to every for/while/do loop ---------- */
  function guardLoops(code) {
    var out = "", i = 0, n = code.length;
    function skipStr(q) { var s = i; i++; while (i < n && code[i] !== q) { if (code[i] === "\\") i++; i++; } i++; return code.slice(s, i); }
    while (i < n) {
      var ch = code[i];
      if (ch === "/" && code[i + 1] === "/") { var e = code.indexOf("\n", i); e = e === -1 ? n : e; out += code.slice(i, e); i = e; continue; }
      if (ch === "/" && code[i + 1] === "*") { var e2 = code.indexOf("*/", i + 2); e2 = e2 === -1 ? n : e2 + 2; out += code.slice(i, e2); i = e2; continue; }
      if (ch === '"' || ch === "'" || ch === "`") { out += skipStr(ch); continue; }
      var word = /^(for|while|do)\b/.exec(code.slice(i, i + 6));
      if (word && !/[\w$.]/.test(code[i - 1] || "")) {
        var kw = word[1];
        out += kw; i += kw.length;
        if (kw !== "do") {
          var ws1 = /^\s*/.exec(code.slice(i))[0]; out += ws1; i += ws1.length;
          if (code[i] !== "(") continue;
          var depth = 0, s0 = i;
          while (i < n) { var c2 = code[i]; if (c2 === '"' || c2 === "'" || c2 === "`") { skipStr(c2); continue; } if (c2 === "(") depth++; if (c2 === ")") { depth--; if (depth === 0) { i++; break; } } i++; }
          out += code.slice(s0, i);
        }
        var ws2 = /^\s*/.exec(code.slice(i))[0]; out += ws2; i += ws2.length;
        if (code[i] === "{") { out += "{if(++__studioLoops>200000)throw new Error('STUDIO_LOOP');"; i++; }
        continue;
      }
      out += ch; i++;
    }
    return out;
  }

  /* ---------- building the preview page ---------- */
  function swapImages(text) {
    var L = window.StudioImages || {};
    return String(text).replace(/(["'(])\s*(?:\.\/)?(?:images\/)?([a-z-]+\.svg)\s*(["')])/gi, function (m, a, name, b) { var k = name.toLowerCase(); return L[k] ? a + L[k].uri + b : m; });
  }
  var CSP = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; media-src data:; form-action 'none'\">";
  function harness(token) {
    return "<script>(function(){var T=" + JSON.stringify(token) + ";var P=parent;function send(t,d){try{P.postMessage({__studio:T,type:t,data:d},'*')}catch(e){}}" +
      "window.__studioLoops=0;window.__studioErr=function(e){var l=0,m=/:(\\d+):\\d+\\)?\\s*$/m.exec(String(e&&e.stack||''));if(m)l=+m[1];send('error',{msg:String(e&&e.message||e),line:l})};" +
      "window.onerror=function(m,s,l){send('error',{msg:String(m),line:l});return true};" +
      "['log','info','warn','error'].forEach(function(k){console[k]=function(){send('console',{k:k,args:[].map.call(arguments,function(a){try{return typeof a==='object'?JSON.stringify(a):String(a)}catch(x){return String(a)}})})}});" +
      "window.alert=function(m){send('console',{k:'alert',args:[String(m)]})};window.prompt=function(){send('console',{k:'warn',args:['prompt() is turned off in the practice preview.']});return null};window.confirm=function(){return false};window.open=function(){return null};" +
      "document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(a){e.preventDefault();send('link',a.getAttribute('href'))}},true);" +
      "document.addEventListener('submit',function(e){e.preventDefault();send('console',{k:'info',args:['Form submitted (practice only, nothing was sent).']})},true);" +
      "window.addEventListener('message',function(e){var d=e.data;if(!d||d.__studioTest!==T)return;var res=[];try{(d.steps||[]).forEach(function(s){var el=s.sel?document.querySelector(s.sel):null;" +
      "if(s.click){var c=document.querySelector(s.click);if(c){for(var i=0;i<(s.times||1);i++)c.click();res.push(true)}else res.push(null)}" +
      "else if(s.type){var t=document.querySelector(s.type);if(t){t.value=s.value;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));res.push(true)}else res.push(null)}" +
      "else if(s.read){var r=document.querySelector(s.read);res.push(r?{text:(r.textContent||'').trim(),value:r.value,html:r.innerHTML,style:r.getAttribute('style')||'',cls:r.className,color:getComputedStyle(r).color,bg:getComputedStyle(r).backgroundColor,display:getComputedStyle(r).display}:null)}" +
      "else if(s.count){res.push(document.querySelectorAll(s.count).length)}})}catch(x){res.push({err:String(x.message||x)})}send('test',{id:d.id,res:res})});" +
      "setTimeout(function(){send('ready',{})},0)})();<\/script>";
  }
  function buildDoc(files, token, opts) {
    opts = opts || {};
    var html = swapImages(files.html || ""), css = swapImages(files.css || ""), js = files.js || "";
    html = html.replace(/<link\b[^>]*href=["']?style\.css["']?[^>]*>/gi, "").replace(/<script\b[^>]*src=["']?script\.js["']?[^>]*>\s*<\/script>/gi, "");
    if (opts.noScripts) html = html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    var head = CSP + (opts.noScripts ? "" : harness(token)) + "<style>" + css + "</style>";
    var doc;
    if (/<head[\s>]/i.test(html)) doc = html.replace(/<head([^>]*)>/i, "<head$1>" + head);
    else if (/<html[\s>]/i.test(html)) doc = html.replace(/<html([^>]*)>/i, "<html$1><head>" + head + "</head>");
    else doc = "<!DOCTYPE html><html><head>" + head + "</head><body>" + html + "</body></html>";
    if (!opts.noScripts && js.trim()) {
      var script = "<script>try{\n" + guardLoops(js) + "\n}catch(e){window.__studioErr(e)}<\/script>";
      if (/<\/body>/i.test(doc)) doc = doc.replace(/<\/body>(?![\s\S]*<\/body>)/i, script + "</body>");
      else doc += script;
    }
    var at = doc.indexOf("<script>try{\n");
    return { doc: doc, jsLine: at === -1 ? 0 : lineAt(doc, at) };
  }

  /* ---------- the studio UI (shared by lessons and free play) ---------- */
  var LIB = function () { return window.ACADEMY_LIB || "../../../js/academy/lib/"; };
  function makeStudio(el, o) {
    var token = "t" + Math.random().toString(36).slice(2);
    var tabs = o.tabs || ["html", "css", "js"];
    var names = { html: "index.html", css: "style.css", js: "script.js" };
    var files = { html: o.files.html || "", css: o.files.css || "", js: o.files.js || "" };
    var active = tabs[0], cms = {}, runTimer = 0, msgHandler, jsLine = 0, consoleLines = [], runtimeErr = null, pending = {};

    el.innerHTML =
      '<div class="st' + (o.stacked ? " stacked" : "") + '">' +
        '<div class="st-bar"><div class="st-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-tab="' + t + '">' + names[t] + "</button>"; }).join("") + "</div>" +
          '<span class="st-sp"></span>' +
          '<label class="st-small"><input type="checkbox" class="st-live" checked> Live preview</label>' +
          '<button type="button" class="st-b st-run">▶ Run</button>' +
          '<details class="st-menu"><summary class="st-b">⋯ More</summary><div class="st-pop">' +
            '<button type="button" class="st-b" data-do="pics">🖼️ Picture library</button>' +
            '<button type="button" class="st-b" data-do="layout">⇅ Switch layout</button>' +
            '<button type="button" class="st-b" data-do="full">⛶ Full-screen preview</button>' +
            '<button type="button" class="st-b" data-do="download">⬇️ Download my website (.html)</button>' +
            '<button type="button" class="st-b" data-do="downloadfiles">⬇️ Download separate files</button>' +
            (o.onReset ? '<button type="button" class="st-b" data-do="reset">↺ Start over with the starter code</button>' : "") +
          "</div></details></div>" +
        '<div class="st-main"><div class="st-ed"></div><div class="st-pv"><div class="st-pvbar"><span>Preview</span><button type="button" class="st-b st-x" data-do="full" aria-label="Exit full screen">✕</button></div><iframe class="st-frame" title="Preview of your web page" sandbox="allow-scripts"></iframe></div></div>' +
        '<div class="st-out"><div class="st-probs" aria-live="polite"></div><div class="st-console" hidden><b>Console</b><pre></pre></div></div>' +
        '<div class="st-picker" hidden></div>' +
      "</div>";
    var edEl = el.querySelector(".st-ed"), frame = el.querySelector(".st-frame"), probsEl = el.querySelector(".st-probs"), conEl = el.querySelector(".st-console");

    var modes = { html: "htmlmixed", css: "css", js: "javascript" };
    tabs.forEach(function (t) {
      var holder = document.createElement("div");
      holder.className = "st-cm";
      holder.dataset.f = t;
      edEl.appendChild(holder);
      var cm = CodeMirror(holder, {
        value: files[t], mode: modes[t], lineNumbers: true, lineWrapping: true, tabSize: 2, indentUnit: 2, smartIndent: true,
        autoCloseTags: t === "html", autoCloseBrackets: true, matchBrackets: true, matchTags: t === "html" ? { bothTags: true } : false,
        extraKeys: { Esc: function () { el.querySelector(".st-run").focus(); }, Tab: function (cm) { if (cm.somethingSelected()) cm.indentSelection("add"); else cm.replaceSelection("  ", "end"); } },
        screenReaderLabel: names[t] + " code editor. Press Escape to leave the editor."
      });
      cm.on("change", function () {
        files[t] = cm.getValue();
        if (o.onChange) o.onChange(files);
        if (el.querySelector(".st-live").checked) { clearTimeout(runTimer); runTimer = setTimeout(run, 700); }
      });
      cms[t] = cm;
    });
    function setTab(t) {
      active = t;
      el.querySelectorAll("[data-tab]").forEach(function (b) { var on = b.dataset.tab === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
      edEl.querySelectorAll(".st-cm").forEach(function (h) { h.hidden = h.dataset.f !== t; });
      setTimeout(function () { cms[t].refresh(); }, 0);
    }
    el.querySelector(".st-tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) { setTab(b.dataset.tab); cms[b.dataset.tab].focus(); } });

    function showProblems() {
      var list = [];
      htmlProblems(files.html).forEach(function (p) { list.push({ f: "html", line: p.line, msg: p.msg }); });
      if (tabs.indexOf("css") !== -1 || files.css) cssProblems(files.css).forEach(function (p) { list.push({ f: "css", line: p.line, msg: p.msg }); });
      if (files.js.trim()) { try { new Function(files.js); } catch (e) { list.push({ f: "js", line: 0, msg: jsFriendly(e.message) }); } }
      if (runtimeErr) list.push({ f: "js", line: runtimeErr.line, msg: (runtimeErr.line ? "Line " + runtimeErr.line + ": " : "") + jsFriendly(runtimeErr.msg) });
      probsEl.innerHTML = list.length ? '<b>⚠ Things to fix (' + list.length + ")</b><ul>" + list.map(function (p) { return '<li><button type="button" class="st-jump" data-f="' + p.f + '" data-line="' + (p.line || 0) + '">' + names[p.f] + "</button> " + esc(p.msg) + "</li>"; }).join("") + "</ul>" : '<span class="st-ok">✓ No problems found.</span>';
      return list;
    }
    probsEl.addEventListener("click", function (e) {
      var b = e.target.closest(".st-jump"); if (!b) return;
      setTab(b.dataset.f);
      var cm = cms[b.dataset.f], line = +b.dataset.line;
      if (cm && line) { cm.setCursor(line - 1, 0); cm.addLineClass(line - 1, "background", "st-flash"); setTimeout(function () { cm.removeLineClass(line - 1, "background", "st-flash"); }, 1500); }
      if (cm) cm.focus();
    });

    function run() {
      runtimeErr = null; consoleLines = [];
      conEl.hidden = true; conEl.querySelector("pre").textContent = "";
      var built = buildDoc(files, token);
      jsLine = built.jsLine;
      frame.srcdoc = built.doc;
      showProblems();
    }
    msgHandler = function (e) {
      var d = e.data;
      if (!d || d.__studio !== token) return;
      if (e.source === frame.contentWindow) {
        if (d.type === "error") { var l = d.data.line && jsLine ? d.data.line - jsLine : 0; runtimeErr = { msg: d.data.msg, line: l > 0 ? l : 0 }; showProblems(); }
        if (d.type === "console") { consoleLines.push((d.data.k === "alert" ? "🔔 alert: " : d.data.k === "error" ? "⚠ " : "") + d.data.args.join(" ")); conEl.hidden = false; conEl.querySelector("pre").textContent = consoleLines.slice(-30).join("\n"); }
        if (d.type === "link") { consoleLines.push("🔗 Your link works! It goes to: " + d.data + " (links don't leave the practice preview)."); conEl.hidden = false; conEl.querySelector("pre").textContent = consoleLines.slice(-30).join("\n"); }
      }
      if (d.type === "test" && pending[d.data.id]) { pending[d.data.id](d.data.res); delete pending[d.data.id]; }
    };
    window.addEventListener("message", msgHandler);

    /* ----- checks ----- */
    function hiddenFrame(sandbox) {
      var f = document.createElement("iframe");
      f.setAttribute("sandbox", sandbox);
      f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
      f.style.cssText = "position:absolute;left:-9999px;top:0;width:1000px;height:700px;border:0;visibility:hidden";
      el.appendChild(f);
      return f;
    }
    function checkContext() {
      return new Promise(function (resolve) {
        var doc = new DOMParser().parseFromString(swapImages(files.html), "text/html");
        // A script-free copy we're allowed to read (sandbox without allow-scripts), for computed styles.
        var sf = hiddenFrame("allow-same-origin");
        var done = false;
        sf.onload = function () {
          if (done) return; done = true;
          var sdoc; try { sdoc = sf.contentDocument; } catch (e) { sdoc = null; }
          var ctx = {
            html: files.html, css: files.css, js: files.js, doc: doc, problems: showProblems(),
            count: function (sel) { try { return doc.querySelectorAll(sel).length; } catch (e) { return 0; } },
            text: function (sel) { var n = null; try { n = doc.querySelector(sel); } catch (e) {} return n ? n.textContent.trim() : ""; },
            style: function (sel, prop) { if (!sdoc) return ""; var n = null; try { n = sdoc.querySelector(sel); } catch (e) {} return n ? sf.contentWindow.getComputedStyle(n).getPropertyValue(prop) : ""; },
            run: function (steps) {
              return new Promise(function (res) {
                var tf = hiddenFrame("allow-scripts"), id = "x" + Math.random().toString(36).slice(2), finished = false;
                var t = setTimeout(function () { if (!finished) { finished = true; tf.remove(); res(null); } }, 3000);
                var readyH = function (e) {
                  if (e.source !== tf.contentWindow || !e.data || e.data.__studio !== token || e.data.type !== "ready") return;
                  window.removeEventListener("message", readyH);
                  pending[id] = function (r) { if (finished) return; finished = true; clearTimeout(t); tf.remove(); res(r); };
                  setTimeout(function () { tf.contentWindow.postMessage({ __studioTest: token, id: id, steps: steps }, "*"); }, 60);
                };
                window.addEventListener("message", readyH);
                tf.srcdoc = buildDoc(files, token).doc;
              });
            },
            done: function () { sf.remove(); }
          };
          resolve(ctx);
        };
        sf.srcdoc = buildDoc(files, token, { noScripts: true }).doc;
      });
    }

    /* ----- menu actions ----- */
    function download(name, text, type) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: type || "text/html" }));
      a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-do]"); if (!b) return;
      var d = b.dataset.do, menu = el.querySelector(".st-menu"); if (menu) menu.open = false;
      if (d === "layout") el.querySelector(".st").classList.toggle("stacked");
      if (d === "full") { var pv = el.querySelector(".st-pv"); pv.classList.toggle("full"); document.documentElement.style.overflow = pv.classList.contains("full") ? "hidden" : ""; }
      if (d === "download") {
        var htmlOut = files.html;
        var inject = (files.css.trim() ? "<style>\n" + files.css + "\n</style>\n" : "");
        htmlOut = htmlOut.replace(/<link\b[^>]*href=["']?style\.css["']?[^>]*>/gi, "");
        htmlOut = /<\/head>/i.test(htmlOut) ? htmlOut.replace(/<\/head>/i, inject + "</head>") : inject + htmlOut;
        if (files.js.trim()) { htmlOut = htmlOut.replace(/<script\b[^>]*src=["']?script\.js["']?[^>]*>\s*<\/script>/gi, ""); htmlOut = /<\/body>/i.test(htmlOut) ? htmlOut.replace(/<\/body>/i, "<script>\n" + files.js + "\n<\/script>\n</body>") : htmlOut + "<script>\n" + files.js + "\n<\/script>"; }
        download((o.downloadName || "my-website") + ".html", htmlOut);
      }
      if (d === "downloadfiles") { tabs.forEach(function (t, i) { setTimeout(function () { download(names[t], files[t], t === "css" ? "text/css" : t === "js" ? "text/javascript" : "text/html"); }, i * 300); }); }
      if (d === "reset" && o.onReset) o.onReset();
      if (d === "pics") picker();
    });
    function picker() {
      var p = el.querySelector(".st-picker"), L = window.StudioImages || {};
      p.hidden = false;
      p.innerHTML = '<div class="st-pick"><div class="st-pt"><b>Picture library</b><button type="button" class="st-b st-pclose">✕ Close</button></div><p class="st-small">Click a picture to add an &lt;img&gt; tag at your cursor in index.html. You can also type the file name yourself, like src="owl.svg".</p><div class="st-pgrid">' +
        Object.keys(L).map(function (k) { return '<button type="button" class="st-pimg" data-img="' + k + '"><img src="' + L[k].uri + '" alt=""><span>' + k + "</span></button>"; }).join("") + "</div></div>";
      p.querySelector(".st-pclose").onclick = function () { p.hidden = true; };
      p.querySelectorAll("[data-img]").forEach(function (b) {
        b.onclick = function () {
          var k = b.dataset.img; p.hidden = true;
          if (!cms.html) return;
          setTab("html");
          cms.html.replaceSelection('<img src="' + k + '" alt="' + L[k].alt + '">');
          cms.html.focus();
        };
      });
      p.querySelector("button").focus();
    }
    el.querySelector(".st-run").addEventListener("click", run);

    setTab(active);
    run();
    return {
      files: files, cms: cms, run: run, checkContext: checkContext, showProblems: showProblems,
      setFiles: function (f) { tabs.forEach(function (t) { cms[t].setValue(f[t] || ""); }); run(); },
      destroy: function () { window.removeEventListener("message", msgHandler); }
    };
  }

  /* ---------- a lesson challenge ---------- */
  function activity(el, api, cfg, ctxIn) {
    var KEY = "code-studio-" + cfg.id;
    var saved = null;
    if (ctxIn && ctxIn.restart) store(KEY, null); else { try { saved = JSON.parse(store(KEY) || "null"); } catch (e) { saved = null; } }
    var start = saved && typeof saved.html === "string" ? saved : cfg.files;
    var finished = false, hints = 0, checks = 0, saveT = 0;
    el.innerHTML = '<div class="st-wrap"></div><div class="st-check"><div class="st-ch"><b>Requirements</b><button type="button" class="btn small st-go">✅ Check my work</button></div><ul class="st-list"></ul>' + (cfg.hint ? '<button type="button" class="btn ghost small st-hint">💡 Hint</button>' : "") + "</div>";
    var studio = makeStudio(el.querySelector(".st-wrap"), {
      files: start, tabs: cfg.tabs, stacked: cfg.stacked, downloadName: cfg.id,
      onChange: function (f) { clearTimeout(saveT); saveT = setTimeout(function () { store(KEY, JSON.stringify({ html: f.html, css: f.css, js: f.js })); }, 400); },
      onReset: function () { if (confirm("Replace your code with the starter code?")) { store(KEY, null); studio.setFiles(cfg.files); } }
    });
    var list = el.querySelector(".st-list");
    list.innerHTML = cfg.checks.map(function (c) { return "<li>" + esc(c.text) + "</li>"; }).join("");
    el.querySelector(".st-go").addEventListener("click", function () {
      var btn = this; btn.disabled = true; btn.textContent = "Checking…";
      checks++;
      studio.checkContext().then(function (ctx) {
        return Promise.all(cfg.checks.map(function (c) { try { return Promise.resolve(c.test(ctx)).catch(function () { return false; }); } catch (e) { return false; } }))
          .then(function (res) { ctx.done(); return res; });
      }).then(function (res) {
        btn.disabled = false; btn.textContent = "✅ Check my work";
        list.innerHTML = cfg.checks.map(function (c, i) { return '<li class="' + (res[i] ? "ok" : "no") + '">' + esc(c.text) + "</li>"; }).join("");
        var n = res.filter(Boolean).length;
        if (n === res.length) {
          api.feedback(true, "Every requirement passes! " + (cfg.success || "Nice work."));
          if (!finished) { finished = true; api.done(Math.max(60, 100 - Math.max(0, checks - 1) * 5 - hints * 10)); }
        } else {
          api.feedback(false, n + " of " + res.length + " requirements pass. Look at the ones marked ✗" + (studio.showProblems().length ? ", and check the \"Things to fix\" list under the editor." : "."));
        }
      });
    });
    var hb = el.querySelector(".st-hint");
    if (hb) hb.addEventListener("click", function () { hints = 1; api.hint(cfg.hint); });
    window.__studioLab = { studio: studio, check: function () { el.querySelector(".st-go").click(); } };
  }

  /* ---------- free-play studio ---------- */
  function free(el, opts) {
    var KEY = "code-studio-free";
    var saved = null; try { saved = JSON.parse(store(KEY) || "null"); } catch (e) {}
    var T = opts.templates || [];
    var first = saved || (T[0] && T[0].files) || { html: "", css: "", js: "" };
    var bar = document.createElement("div");
    bar.className = "st-free";
    bar.innerHTML = '<label>Start from a project idea: <select class="st-tpl"><option value="">Choose a project…</option>' + T.map(function (t, i) { return '<option value="' + i + '">' + esc(t.name) + "</option>"; }).join("") + "</select></label>" +
      '<button type="button" class="btn small ghost st-load">Load it</button><p class="st-tdesc st-small"></p>';
    el.appendChild(bar);
    var holder = document.createElement("div"); el.appendChild(holder);
    var saveT = 0;
    var studio = makeStudio(holder, { files: first, downloadName: "my-website", onChange: function (f) { clearTimeout(saveT); saveT = setTimeout(function () { store(KEY, JSON.stringify(f)); }, 400); } });
    var sel = bar.querySelector(".st-tpl");
    sel.addEventListener("change", function () { var t = T[+sel.value]; bar.querySelector(".st-tdesc").innerHTML = t ? esc(t.desc) + (t.ideas ? "<br><b>Ideas to try:</b> " + esc(t.ideas) : "") : ""; });
    bar.querySelector(".st-load").addEventListener("click", function () {
      var t = T[+sel.value]; if (!t) return;
      if (!confirm("Load \"" + t.name + "\"? This replaces the code in the editor (download your work first if you want to keep it).")) return;
      studio.setFiles(t.files);
    });
    window.__studioLab = { studio: studio };
  }

  window.StudioCode = { activity: activity, free: free, buildDoc: buildDoc, guardLoops: guardLoops, htmlProblems: htmlProblems, cssProblems: cssProblems, jsFriendly: jsFriendly };
})();
