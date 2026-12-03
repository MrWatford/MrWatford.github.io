/* Watford OS — a pretend computer desktop for practicing file management.
   It only changes a pretend file system (js/academy/watford-os/fs.js); it never touches real files.

   var os = WatfordOS.mount(element, { fs: WatfordFS.create(spec), showExt: true, onChange: fn })
   os.toast(text)  os.openFolder("Documents")  os.destroy()

   Things students can do: open/close/minimize/maximize/move windows, Start menu, taskbar search,
   File Explorer (new folder, rename, cut/copy/paste, delete, move to…, copy to…, sort, search,
   ZIP + extract, shortcuts, properties), Recycle Bin (restore / delete forever / empty),
   desktop icons (arrange, drag onto folders), file viewers, Settings (show file extensions, wallpaper),
   and keyboard shortcuts (Ctrl+C/X/V/A/Z, F2, Delete, Enter, arrows, Ctrl+Shift+N, Alt+Up).
   Every action is written to fs.log so lesson missions can check what happened. */
(function () {
  "use strict";

  /* ---------- icons ---------- */
  function icon(kind, size) {
    var s = size || 40, b;
    switch (kind) {
      case "folder": b = '<path d="M3 10a3 3 0 0 1 3-3h9l4 4h15a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#f2b531"/><path d="M3 15h34v16a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#ffd25e"/>'; break;
      case "doc": b = page("#2f6fc4") + '<path d="M11 17h18M11 22h18M11 27h12" stroke="#2f6fc4" stroke-width="2.4" stroke-linecap="round"/>'; break;
      case "pdf": b = page("#d93025") + '<rect x="9" y="19" width="22" height="10" rx="2" fill="#d93025"/><text x="20" y="27" font-size="8" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial">PDF</text>'; break;
      case "txt": b = page("#5f6368") + '<path d="M11 17h18M11 22h18M11 27h14" stroke="#9aa0a6" stroke-width="2" stroke-linecap="round"/>'; break;
      case "image": b = page("#1e8e3e") + '<rect x="9" y="15" width="22" height="16" rx="2" fill="#e6f4ea"/><path d="M10 30l7-8 5 5 3-3 6 6z" fill="#34a853"/><circle cx="26" cy="19" r="2.4" fill="#fbbc04"/>'; break;
      case "audio": b = page("#8430ce") + '<path d="M24 14v12.5a3.5 3.5 0 1 1-2-3.2V17l-6 1.5v9a3.5 3.5 0 1 1-2-3.2V16z" fill="#8430ce"/>'; break;
      case "video": b = page("#c5221f") + '<rect x="10" y="17" width="20" height="13" rx="2" fill="#c5221f"/><path d="M18 20.5v6l5-3z" fill="#fff"/>'; break;
      case "sheet": b = page("#188038") + '<rect x="10" y="16" width="20" height="14" fill="#fff" stroke="#188038" stroke-width="2"/><path d="M10 21h20M10 26h20M17 16v14" stroke="#188038" stroke-width="2"/>'; break;
      case "slides": b = page("#e37400") + '<rect x="10" y="17" width="20" height="13" rx="1.5" fill="#fbbc04"/><rect x="13" y="20" width="14" height="7" fill="#fff"/>'; break;
      case "code": b = page("#455a64") + '<path d="M16 19l-4 4 4 4M24 19l4 4-4 4" stroke="#455a64" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "zip": b = '<path d="M3 10a3 3 0 0 1 3-3h9l4 4h15a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#e8a317"/><path d="M3 15h34v16a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#ffd25e"/><path d="M20 15v19" stroke="#5f6368" stroke-width="5" stroke-dasharray="2.5 2.5"/>'; break;
      case "app": b = '<rect x="6" y="6" width="28" height="28" rx="6" fill="#5f6368"/><path d="M20 12v12M14 19l6 6 6-6M12 29h16" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "trash": b = '<path d="M10 12h20l-2 22H12z" fill="#b8c4d6"/><path d="M8 11h24M16 8h8" stroke="#5f6c80" stroke-width="2.6" stroke-linecap="round"/><path d="M16 16v14M20 16v14M24 16v14" stroke="#8592a6" stroke-width="2"/>'; break;
      case "trashfull": b = '<path d="M10 12h20l-2 22H12z" fill="#b8c4d6"/><path d="M12 12l3-6 5 4 4-5 4 7z" fill="#fff" stroke="#9aa0a6"/><path d="M8 11h24" stroke="#5f6c80" stroke-width="2.6" stroke-linecap="round"/><path d="M16 16v14M20 16v14M24 16v14" stroke="#8592a6" stroke-width="2"/>'; break;
      case "pc": b = '<rect x="5" y="7" width="30" height="20" rx="2" fill="#2b2f33"/><rect x="8" y="10" width="24" height="14" fill="#7fb7ff"/><path d="M15 33h10M20 27v6" stroke="#2b2f33" stroke-width="3"/>'; break;
      case "usb": b = '<rect x="12" y="4" width="16" height="10" rx="1" fill="#9aa0a6"/><rect x="9" y="13" width="22" height="22" rx="4" fill="#2f6fc4"/><rect x="15" y="7" width="3" height="3" fill="#fff"/><rect x="22" y="7" width="3" height="3" fill="#fff"/>'; break;
      case "settings": b = '<circle cx="20" cy="20" r="13" fill="#5f6368"/><circle cx="20" cy="20" r="5" fill="#fff"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M28 28l4 4M32 8l-4 4M8 32l4-4" stroke="#5f6368" stroke-width="4" stroke-linecap="round"/>'; break;
      case "help": b = '<circle cx="20" cy="20" r="15" fill="#2f6fc4"/><text x="20" y="27" font-size="20" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial">?</text>'; break;
      case "explorer": b = '<rect x="4" y="9" width="32" height="24" rx="3" fill="#f2b531"/><rect x="4" y="13" width="32" height="20" rx="3" fill="#ffd25e"/><rect x="9" y="18" width="22" height="3" rx="1.5" fill="#2f6fc4"/>'; break;
      case "shortcut": b = '<rect x="22" y="22" width="14" height="14" rx="2" fill="#fff" stroke="#2f6fc4" stroke-width="1.5"/><path d="M26 32c0-4 2-6 6-6M29 23.5l3 2.5-3 2.5" stroke="#2f6fc4" stroke-width="2" fill="none" stroke-linecap="round"/>'; break;
      default: b = page("#80868b");
    }
    return '<svg class="wos-ic" width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + b + "</svg>";
  }
  function page(c) { return '<path d="M8 3h17l8 8v24a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#fff" stroke="' + c + '" stroke-width="1.6"/><path d="M25 3v8h8" fill="#eef1f5" stroke="' + c + '" stroke-width="1.6"/>'; }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmtSize(kb) { return kb >= 1024 ? (kb / 1024).toFixed(kb >= 10240 ? 0 : 1) + " MB" : Math.max(1, Math.round(kb)) + " KB"; }

  function mount(container, opts) {
    var fs = opts.fs;
    var settings = { showExt: opts.showExt !== false, wallpaper: opts.wallpaper || "blue" };
    var clipboard = null;            // { ids, mode: "copy" | "cut" }
    var views = [];                  // live folder views (desktop + explorers)
    var wins = [], z = 10, winCount = 0;
    var destroyed = false;

    var root = h("div", "wos wp-" + settings.wallpaper);
    root.setAttribute("role", "application");
    root.setAttribute("aria-label", "Watford OS practice computer");
    root.innerHTML =
      '<div class="wos-desk"></div><div class="wos-wins"></div>' +
      '<div class="wos-start" hidden role="dialog" aria-label="Start menu"></div>' +
      '<div class="wos-ctx" hidden role="menu"></div>' +
      '<div class="wos-toasts" aria-live="polite"></div>' +
      '<div class="wos-modal" hidden></div>' +
      '<div class="wos-bar">' +
        '<button type="button" class="wos-startbtn" aria-label="Start menu" aria-expanded="false"><span class="wos-logo" aria-hidden="true"></span></button>' +
        '<label class="wos-search"><span class="sr">Search files</span><input type="search" placeholder="Search files" autocomplete="off"></label>' +
        '<button type="button" class="wos-pin" data-app="explorer" aria-label="File Explorer">' + icon("explorer", 26) + "</button>" +
        '<div class="wos-tasks" role="toolbar" aria-label="Open windows"></div>' +
        '<div class="wos-tray"><span class="wos-clock"></span></div>' +
      "</div>";
    container.innerHTML = "";
    container.appendChild(root);
    var deskEl = root.querySelector(".wos-desk"), winsEl = root.querySelector(".wos-wins"), startEl = root.querySelector(".wos-start"),
        ctxEl = root.querySelector(".wos-ctx"), toastEl = root.querySelector(".wos-toasts"), modalEl = root.querySelector(".wos-modal"),
        tasksEl = root.querySelector(".wos-tasks"), clockEl = root.querySelector(".wos-clock"), searchIn = root.querySelector(".wos-search input");

    function tick() { clockEl.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
    tick();
    var clockTimer = setInterval(tick, 15000);

    function toast(text, kind) {
      var t = h("div", "wos-toast " + (kind || ""), esc(text));
      toastEl.appendChild(t);
      setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 300); }, 3200);
      while (toastEl.children.length > 3) toastEl.firstChild.remove();
    }
    function displayName(n) {
      if (!n) return "";
      if (settings.showExt || n.type !== "file") return n.name;
      return fs.baseOf(n.name) || n.name;
    }
    function kindOf(n) { return n.type === "folder" ? "folder" : n.type === "shortcut" ? (fs.get(n.target) ? kindOf(fs.get(n.target)) : "unknown") : fs.typeOf(n).kind; }
    function nodeIcon(n, size) {
      var i = icon(n.isTrash ? (fs.trashList().length ? "trashfull" : "trash") : n.name === "USB Drive" && n.fixed ? "usb" : kindOf(n), size);
      return n.type === "shortcut" ? '<span class="wos-sc">' + i + icon("shortcut", size) + "</span>" : i;
    }

    /* ---------- dialogs (inside the pretend computer) ---------- */
    function modal(title, bodyHtml, buttons, onOpen) {
      modalEl.innerHTML = "";
      var box = h("div", "wos-dialog");
      box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", title);
      box.innerHTML = '<div class="wos-dtitle">' + esc(title) + '</div><div class="wos-dbody">' + bodyHtml + '</div><div class="wos-dbtns"></div>';
      var btns = box.querySelector(".wos-dbtns");
      buttons.forEach(function (b, i) {
        var e = h("button", "wos-btn" + (i === 0 ? " primary" : ""), esc(b.label));
        e.type = "button";
        e.addEventListener("click", function () { if (b.run && b.run(box) === false) return; close(); });
        btns.appendChild(e);
      });
      var prevFocus = document.activeElement;
      function close() { modalEl.hidden = true; modalEl.innerHTML = ""; if (prevFocus && prevFocus.focus) prevFocus.focus(); }
      box.addEventListener("keydown", function (e) {
        e.stopPropagation();
        if (e.key === "Escape") close();
        if (e.key === "Enter" && e.target.tagName === "INPUT") { btns.firstChild.click(); }
      });
      modalEl.appendChild(box);
      modalEl.hidden = false;
      if (onOpen) onOpen(box);
      (box.querySelector("input,select") || btns.firstChild).focus();
      return close;
    }
    function alertBox(title, text) { modal(title, "<p>" + esc(text) + "</p>", [{ label: "OK" }]); }
    function result(r) { if (!r.ok) alertBox("Can't do that", r.msg); return r.ok; }

    /* ---------- actions (shared by toolbar, menus, keyboard, drag-and-drop) ---------- */
    function refreshAll() {
      views.forEach(function (v) { v.render(); });
      wins.forEach(function (w) { if (w.refresh) w.refresh(); });
      if (opts.onChange) opts.onChange();
    }
    fs.onChange(function () { if (!destroyed) refreshAll(); });

    function openNode(id, via, nav) {
      var n = fs.get(id);
      if (!n) return;
      if (n.type === "shortcut") {
        var t = fs.get(n.target);
        if (!t || fs.inTrash(t.id)) { alertBox("Problem with shortcut", "The item this shortcut points to has been moved or deleted, so the shortcut can't open it."); return; }
        fs.note("open-shortcut", [id], via);
        return openNode(t.id, via, nav);
      }
      if (n.type === "folder") { fs.note("open", [id], via); if (nav) nav(id, via); else openExplorer(id); return; }
      fs.note("open", [id], via);
      openViewer(n);
    }
    function newFolder(view, via) {
      var name = freeDefault(view.folderId, "New folder");
      var r = fs.mkdir(view.folderId, name, via);
      if (r.ok) { view.select([r.node.id]); setTimeout(function () { view.startRename(r.node.id, via); }, 30); }
      else result(r);
    }
    function newTextFile(view, via) {
      var r = fs.newFile(view.folderId, freeDefault(view.folderId, "New text document.txt"), "", via);
      if (r.ok) { view.select([r.node.id]); setTimeout(function () { view.startRename(r.node.id, via); }, 30); }
    }
    function freeDefault(folderId, name) {
      var taken = fs.list(folderId).map(function (c) { return c.name.toLowerCase(); });
      if (taken.indexOf(name.toLowerCase()) === -1) return name;
      var e = fs.extOf(name), b = fs.baseOf(name), i = 2;
      while (taken.indexOf((b + " (" + i + ")" + (e ? "." + e : "")).toLowerCase()) !== -1) i++;
      return b + " (" + i + ")" + (e ? "." + e : "");
    }
    function doCopy(ids, via) { if (!ids.length) return; clipboard = { ids: ids.slice(), mode: "copy" }; fs.note("clip-copy", ids, via); toast(ids.length + (ids.length === 1 ? " item" : " items") + " copied. Now open a folder and Paste."); refreshAll(); }
    function doCut(ids, via) { if (!ids.length) return; clipboard = { ids: ids.slice(), mode: "cut" }; fs.note("clip-cut", ids, via); toast(ids.length + (ids.length === 1 ? " item" : " items") + " cut. Now open a folder and Paste."); refreshAll(); }
    function doPaste(folderId, via) {
      if (!clipboard || !clipboard.ids.length) { toast("Nothing to paste yet. Copy or cut something first."); return; }
      var ids = clipboard.ids.filter(function (id) { return fs.get(id) && !fs.inTrash(id); });
      if (!ids.length) { clipboard = null; toast("The copied items aren't there anymore."); return; }
      var r = clipboard.mode === "cut" ? fs.move(ids, folderId, via) : fs.copy(ids, folderId, via);
      if (result(r)) {
        toast((clipboard.mode === "cut" ? "Moved " : "Pasted ") + r.ids.length + (r.ids.length === 1 ? " item" : " items") + " into " + fs.get(folderId).name + ".");
        if (clipboard.mode === "cut") clipboard = null;
        refreshAll();
      }
    }
    function doDelete(ids, via) {
      if (!ids.length) return;
      var inBin = ids.filter(function (id) { return fs.get(id) && fs.get(id).parent === fs.TRASH; });
      if (inBin.length) { purgeAsk(inBin, via); return; }
      if (ids.some(function (id) { return fs.get(id) && fs.get(id).fixed; })) { alertBox("Can't delete", "Main folders like Desktop and Documents can't be deleted."); return; }
      var r = fs.trash(ids, via);
      if (result(r)) toast(r.ids.length === 1 ? "\"" + fs.get(r.ids[0]).name + "\" moved to the Recycle Bin." : r.ids.length + " items moved to the Recycle Bin.");
    }
    function purgeAsk(ids, via) {
      modal("Delete forever?", "<p>Permanently delete " + (ids.length === 1 ? "\"" + esc(fs.get(ids[0]).name) + "\"" : ids.length + " items") + "?</p><p><b>This can't be undone.</b> Items deleted from the Recycle Bin are gone for good.</p>",
        [{ label: "Delete forever", run: function () { result(fs.purge(ids, via)); } }, { label: "Cancel" }]);
    }
    function emptyAsk(via) {
      var n = fs.trashList().length;
      if (!n) { toast("The Recycle Bin is already empty."); return; }
      modal("Empty the Recycle Bin?", "<p>Permanently delete all " + n + " items in the Recycle Bin?</p><p><b>This can't be undone.</b> Check that nothing important is in there first.</p>",
        [{ label: "Empty Recycle Bin", run: function () { result(fs.emptyTrash(via)); toast("Recycle Bin emptied."); } }, { label: "Cancel" }]);
    }
    function doRestore(ids, via) { var r = fs.restore(ids, via); if (result(r)) toast("Restored " + r.ids.length + (r.ids.length === 1 ? " item" : " items") + " to where they came from."); }
    function doZip(ids, folderId, via) {
      if (!ids.length) { toast("Select the files to put in a ZIP folder first."); return; }
      var first = fs.get(ids[0]);
      modal("Create a ZIP folder", '<p>A ZIP folder packs files into one smaller file that is easy to email or turn in.</p><label class="wos-field">ZIP folder name<input type="text" value="' + esc(fs.baseOf(first.name)) + '"></label><p class="wos-small">' + ids.length + (ids.length === 1 ? " item" : " items") + " will go inside.</p>",
        [{ label: "Create", run: function (box) {
          var r = fs.zip(ids, folderId, box.querySelector("input").value, via);
          if (!r.ok) { alertBox("Can't do that", r.msg); return false; }
          toast("Created " + r.node.name + ".");
        } }, { label: "Cancel" }], function (box) { box.querySelector("input").select(); });
    }
    function doShortcut(id, via) {
      var r = fs.shortcut(id, fs.find("Desktop").id, via);
      if (result(r)) toast("Shortcut to \"" + fs.get(id).name + "\" added to the desktop.");
    }
    function folderPicker(title, ids, verb, via) {
      var opts2 = [];
      (function add(id, depth) {
        fs.list(id).forEach(function (c) {
          if (c.type !== "folder" || ids.indexOf(c.id) !== -1) return;
          opts2.push('<option value="' + c.id + '">' + "&nbsp;&nbsp;&nbsp;".repeat(depth) + (depth ? "└ " : "") + esc(c.name) + "</option>");
          add(c.id, depth + 1);
        });
      })(fs.ROOT, 0);
      modal(title, '<label class="wos-field">Choose a folder<select size="8">' + opts2.join("") + "</select></label>",
        [{ label: verb, run: function (box) {
          var to = box.querySelector("select").value;
          if (!to) { alertBox("Pick a folder", "Choose the folder first."); return false; }
          var r = verb === "Copy here" ? fs.copy(ids, to, via) : fs.move(ids, to, via);
          if (!r.ok) { alertBox("Can't do that", r.msg); return false; }
          toast((verb === "Copy here" ? "Copied " : "Moved ") + r.ids.length + (r.ids.length === 1 ? " item" : " items") + " to " + fs.get(to).name + ".");
        } }, { label: "Cancel" }], function (box) { var s = box.querySelector("select"); if (s.options.length) s.selectedIndex = 0; });
    }
    function properties(id) {
      var n = fs.get(id); if (!n) return;
      var t = fs.typeOf(n), e = fs.extOf(n.name);
      var count = n.type === "folder" ? fs.allFiles(id).length : 0;
      modal("Properties: " + n.name,
        '<table class="wos-props"><tr><th>Name</th><td>' + esc(n.name) + "</td></tr>" +
        "<tr><th>Type</th><td>" + esc(t.label) + (n.type === "file" && e ? " (." + esc(e) + ")" : "") + "</td></tr>" +
        "<tr><th>Location</th><td>" + esc(n.parent === fs.TRASH ? "Recycle Bin (from " + n.originPath + ")" : fs.path(n.parent) || "This PC") + "</td></tr>" +
        (n.type === "folder" ? "<tr><th>Contains</th><td>" + count + " items</td></tr>" : "<tr><th>Size</th><td>" + fmtSize(n.size) + "</td></tr>") +
        "<tr><th>Modified</th><td>" + esc(n.modified) + "</td></tr></table>" +
        (n.type === "file" && e ? '<p class="wos-small">The letters after the last dot (.' + esc(e) + ") are the <b>file extension</b>. They tell the computer which app opens the file.</p>" : ""),
        [{ label: "OK" }]);
      fs.note("properties", [id], "mouse");
    }

    /* ---------- context menu ---------- */
    function showMenu(x, y, items) {
      ctxEl.innerHTML = "";
      items.forEach(function (it) {
        if (it === "-") { ctxEl.appendChild(h("div", "wos-sep")); return; }
        var b = h("button", "wos-mi", esc(it.label) + (it.key ? '<span class="k">' + esc(it.key) + "</span>" : ""));
        b.type = "button"; b.setAttribute("role", "menuitem");
        if (it.disabled) b.disabled = true;
        b.addEventListener("click", function () { hideMenu(); it.run(); });
        ctxEl.appendChild(b);
      });
      ctxEl.hidden = false;
      var r = root.getBoundingClientRect();
      var w = ctxEl.offsetWidth, ht = ctxEl.offsetHeight;
      ctxEl.style.left = Math.max(4, Math.min(x - r.left, r.width - w - 4)) + "px";
      ctxEl.style.top = Math.max(4, Math.min(y - r.top, r.height - ht - 4)) + "px";
      var first = ctxEl.querySelector("button:not(:disabled)"); if (first) first.focus();
    }
    function hideMenu() { ctxEl.hidden = true; }
    ctxEl.addEventListener("keydown", function (e) {
      var items = Array.prototype.slice.call(ctxEl.querySelectorAll("button:not(:disabled)")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === "Escape") { hideMenu(); }
      e.stopPropagation();
    });

    function itemMenu(view, x, y) {
      var ids = view.selected(), one = ids.length === 1 ? fs.get(ids[0]) : null;
      if (view.isTrash) {
        showMenu(x, y, [
          { label: "Restore", run: function () { doRestore(ids, "menu"); } },
          { label: "Delete forever", run: function () { purgeAsk(ids, "menu"); } }, "-",
          { label: "Properties", disabled: !one, run: function () { properties(one.id); } }
        ]);
        return;
      }
      var fixed = ids.some(function (id) { return fs.get(id).fixed; });
      showMenu(x, y, [
        { label: "Open", key: "Enter", disabled: !one, run: function () { openNode(one.id, "menu", view.nav); } }, "-",
        { label: "Cut", key: "Ctrl+X", disabled: fixed, run: function () { doCut(ids, "menu"); } },
        { label: "Copy", key: "Ctrl+C", disabled: fixed, run: function () { doCopy(ids, "menu"); } },
        { label: "Paste into this folder", key: "Ctrl+V", disabled: !(one && one.type === "folder" && clipboard), run: function () { doPaste(one.id, "menu"); } }, "-",
        { label: "Move to…", disabled: fixed, run: function () { folderPicker("Move to…", ids, "Move here", "menu"); } },
        { label: "Copy to…", disabled: fixed, run: function () { folderPicker("Copy to…", ids, "Copy here", "menu"); } },
        { label: "Rename", key: "F2", disabled: !one || fixed, run: function () { view.startRename(one.id, "menu"); } },
        { label: "Delete", key: "Delete", disabled: fixed, run: function () { doDelete(ids, "menu"); } }, "-",
        { label: "Compress to ZIP folder", disabled: fixed, run: function () { doZip(ids, view.folderId, "menu"); } },
        one && one.zip ? { label: "Extract all", run: function () { var r = fs.unzip(one.id, view.folderId, "menu"); if (result(r)) toast("Extracted into the folder \"" + r.node.name + "\"."); } } : null,
        { label: "Create desktop shortcut", disabled: !one, run: function () { doShortcut(one.id, "menu"); } }, "-",
        { label: "Properties", disabled: !one, run: function () { properties(one.id); } }
      ].filter(Boolean));
    }
    function bgMenu(view, x, y) {
      if (view.isTrash) {
        showMenu(x, y, [{ label: "Empty Recycle Bin", run: function () { emptyAsk("menu"); } }]);
        return;
      }
      showMenu(x, y, [
        { label: "New folder", key: "Ctrl+Shift+N", run: function () { newFolder(view, "menu"); } },
        { label: "New text document", run: function () { newTextFile(view, "menu"); } }, "-",
        { label: "Paste", key: "Ctrl+V", disabled: !clipboard, run: function () { doPaste(view.folderId, "menu"); } },
        { label: "Undo", key: "Ctrl+Z", disabled: !fs.canUndo(), run: function () { if (result(fs.undo("menu"))) toast("Undone."); } }, "-",
        { label: "Sort by name", run: function () { view.setSort("name", "menu"); } },
        { label: "Sort by type", run: function () { view.setSort("type", "menu"); } },
        { label: "Sort by size", run: function () { view.setSort("size", "menu"); } },
        { label: "Sort by date modified", run: function () { view.setSort("modified", "menu"); } }
      ]);
    }

    /* ---------- a folder view (used by the desktop and by File Explorer) ---------- */
    function FolderView(el, o) {
      var v = { nav: o.onOpenFolder, folderId: o.folderId, isDesktop: !!o.desktop, isTrash: false, sort: { key: o.desktop ? "manual" : "name", dir: 1 }, query: "" };
      var sel = [], focusId = null, anchor = null, renaming = null;
      el.classList.add("wos-view");
      el.setAttribute("role", "listbox");
      el.setAttribute("aria-multiselectable", "true");
      el.tabIndex = 0;

      function items() {
        var folder = fs.get(v.folderId);
        if (!folder) { v.folderId = fs.find("Desktop").id; folder = fs.get(v.folderId); }
        v.isTrash = !!folder.isTrash;
        var list = v.query ? fs.search(v.query, v.folderId) : fs.list(v.folderId);
        if (v.sort.key !== "manual") {
          list = list.slice().sort(function (a, b) {
            if ((a.type === "folder") !== (b.type === "folder")) return a.type === "folder" ? -1 : 1;
            var x, y;
            if (v.sort.key === "type") { x = fs.typeOf(a).label; y = fs.typeOf(b).label; }
            else if (v.sort.key === "size") { x = a.size || 0; y = b.size || 0; return (x - y) * v.sort.dir || a.name.localeCompare(b.name); }
            else if (v.sort.key === "modified") { x = a.modified; y = b.modified; }
            else { x = a.name.toLowerCase(); y = b.name.toLowerCase(); }
            return (x < y ? -1 : x > y ? 1 : a.name.localeCompare(b.name)) * v.sort.dir;
          });
        }
        return list;
      }
      v.items = items;
      v.selected = function () { return sel.filter(function (id) { return fs.get(id); }); };
      v.select = function (ids, focus) { sel = ids.slice(); focusId = focus || ids[ids.length - 1] || null; anchor = focusId; paintSel(); if (o.onSelect) o.onSelect(); };
      v.setSort = function (key, via) { v.sort = { key: key, dir: v.sort.key === key ? -v.sort.dir : 1 }; fs.note("sort", [], via || "mouse", { key: key, folder: v.folderId }); v.render(); };
      v.go = function (id) { v.folderId = id; v.query = ""; sel = []; focusId = null; v.render(); };

      function paintSel() {
        Array.prototype.forEach.call(el.querySelectorAll(".wos-item"), function (it) {
          var on = sel.indexOf(it.dataset.id) !== -1;
          it.classList.toggle("sel", on);
          it.setAttribute("aria-selected", on ? "true" : "false");
          it.classList.toggle("cut", !!(clipboard && clipboard.mode === "cut" && clipboard.ids.indexOf(it.dataset.id) !== -1));
          it.tabIndex = it.dataset.id === (focusId || (sel[0])) ? 0 : -1;
        });
      }

      v.render = function () {
        var list = items();
        var hadFocus = el.contains(document.activeElement);
        var details = !v.isDesktop && o.mode !== "icons";
        var html = "";
        if (details) {
          var cols = v.isTrash ? ["Name", "Original location", "Type", "Size"] : v.query ? ["Name", "Location", "Type", "Size"] : ["Name", "Date modified", "Type", "Size"];
          var keys = ["name", v.isTrash || v.query ? "" : "modified", "type", "size"];
          html += '<div class="wos-head" role="presentation">' + cols.map(function (c, i) {
            return keys[i] ? '<button type="button" class="wos-col" data-sort="' + keys[i] + '">' + c + (v.sort.key === keys[i] ? (v.sort.dir > 0 ? " ▲" : " ▼") : "") + "</button>" : '<span class="wos-col">' + c + "</span>";
          }).join("") + "</div>";
        }
        list.forEach(function (n) {
          var t = fs.typeOf(n);
          if (details) {
            html += '<div class="wos-item row" role="option" data-id="' + n.id + '" draggable="true" aria-label="' + esc(displayName(n) + ", " + t.label) + '">' +
              '<span class="nm">' + nodeIcon(n, 22) + '<span class="lbl">' + esc(displayName(n)) + "</span></span>" +
              "<span>" + esc(v.isTrash ? n.originPath : v.query ? fs.path(n.parent) : n.modified) + "</span><span>" + esc(t.label) + "</span>" +
              "<span>" + (n.type === "folder" ? "" : fmtSize(n.size)) + "</span></div>";
          } else {
            html += '<div class="wos-item tile" role="option" data-id="' + n.id + '" draggable="true" aria-label="' + esc(displayName(n) + ", " + t.label) + '">' +
              nodeIcon(n, v.isDesktop ? 40 : 44) + '<span class="lbl">' + esc(displayName(n)) + "</span></div>";
          }
        });
        if (!list.length) html += '<p class="wos-empty">' + (v.query ? "No files match \"" + esc(v.query) + "\"." : v.isTrash ? "The Recycle Bin is empty." : "This folder is empty.") + "</p>";
        if (v.isDesktop) {
          html = '<div class="wos-item tile sys" role="option" data-sys="pc" aria-label="This PC" tabindex="-1">' + icon("pc", 40) + '<span class="lbl">This PC</span></div>' +
                 '<div class="wos-item tile sys" role="option" data-sys="trash" aria-label="Recycle Bin" tabindex="-1">' + nodeIcon(fs.get(fs.TRASH), 40) + '<span class="lbl">Recycle Bin</span></div>' + html.replace(/<p class="wos-empty">.*?<\/p>/, "");
        }
        el.innerHTML = html;
        el.classList.toggle("details", details);
        sel = sel.filter(function (id) { return list.some(function (n) { return n.id === id; }); });
        paintSel();
        if (hadFocus && !renaming) {
          var f = el.querySelector('.wos-item[tabindex="0"]') || el.querySelector(".wos-item");
          if (f) f.focus(); else el.focus();
        }
        if (o.onRender) o.onRender();
      };

      function idOf(t) { var it = t.closest && t.closest(".wos-item"); return it ? (it.dataset.id || "sys:" + it.dataset.sys) : null; }
      function sysOpen(kind, via) {
        if (kind === "pc") { fs.note("open-app", [], via, { app: "explorer" }); openExplorer(fs.find("Documents").id); }
        else { fs.note("open-app", [], via, { app: "trash" }); openExplorer(fs.TRASH); }
      }

      el.addEventListener("mousedown", function (e) {
        if (e.button !== 0 && e.button !== 2) return;
        var id = idOf(e.target);
        if (!id) { if (e.target.closest(".wos-head")) return; if (e.button === 0 && !e.ctrlKey && !e.metaKey) v.select([]); return; }
        if (id.indexOf("sys:") === 0) { v.select([]); return; }
        if (e.button === 2 && sel.indexOf(id) !== -1) return;
        if (e.shiftKey && anchor) {
          var list = items().map(function (n) { return n.id; }), a = list.indexOf(anchor), b = list.indexOf(id);
          sel = list.slice(Math.min(a, b), Math.max(a, b) + 1); focusId = id; paintSel();
        } else if (e.ctrlKey || e.metaKey) {
          sel = sel.indexOf(id) === -1 ? sel.concat(id) : sel.filter(function (x) { return x !== id; });
          focusId = id; anchor = id; paintSel();
        } else if (sel.indexOf(id) === -1 || sel.length > 1) {
          v.select([id]);
        }
      });
      el.addEventListener("click", function (e) {
        var c = e.target.closest(".wos-col[data-sort]");
        if (c) v.setSort(c.dataset.sort, "mouse");
      });
      el.addEventListener("dblclick", function (e) {
        var id = idOf(e.target); if (!id || renaming) return;
        if (id.indexOf("sys:") === 0) sysOpen(id.slice(4), "mouse");
        else openNode(id, "mouse", o.onOpenFolder);
      });
      el.addEventListener("contextmenu", function (e) {
        e.preventDefault();
        var id = idOf(e.target);
        if (id && id.indexOf("sys:") === 0) {
          var k = id.slice(4);
          showMenu(e.clientX, e.clientY, k === "trash" ? [{ label: "Open", run: function () { sysOpen("trash", "menu"); } }, { label: "Empty Recycle Bin", run: function () { emptyAsk("menu"); } }]
                                                       : [{ label: "Open", run: function () { sysOpen("pc", "menu"); } }]);
          return;
        }
        if (id) itemMenu(v, e.clientX, e.clientY); else bgMenu(v, e.clientX, e.clientY);
      });

      el.addEventListener("keydown", function (e) {
        if (renaming || e.target.tagName === "INPUT") return;
        var ctrl = e.ctrlKey || e.metaKey, k = e.key;
        var list = items().map(function (n) { return n.id; });
        var cur = focusId && list.indexOf(focusId) !== -1 ? list.indexOf(focusId) : -1;
        var sysEl = e.target.closest && e.target.closest(".wos-item.sys");
        if (sysEl && (k === "Enter" || k === " ")) { e.preventDefault(); sysOpen(sysEl.dataset.sys, "keyboard"); return; }
        function moveTo(i) {
          i = Math.max(0, Math.min(list.length - 1, i));
          if (!list.length) return;
          if (e.shiftKey && anchor) { var a = list.indexOf(anchor); sel = list.slice(Math.min(a, i), Math.max(a, i) + 1); focusId = list[i]; paintSel(); }
          else if (ctrl) { focusId = list[i]; paintSel(); }
          else v.select([list[i]]);
          var it = el.querySelector('.wos-item[data-id="' + list[i] + '"]'); if (it) { it.focus(); it.scrollIntoView({ block: "nearest" }); }
        }
        var cols = !el.classList.contains("details") ? Math.max(1, Math.floor(el.clientWidth / 96)) : 1;
        if (k === "ArrowDown") { e.preventDefault(); moveTo(cur + cols); }
        else if (k === "ArrowUp") { e.preventDefault(); moveTo(cur - cols); }
        else if (k === "ArrowRight" && cols > 1) { e.preventDefault(); moveTo(cur + 1); }
        else if (k === "ArrowLeft" && cols > 1) { e.preventDefault(); moveTo(cur - 1); }
        else if (k === "Home") { e.preventDefault(); moveTo(0); }
        else if (k === "End") { e.preventDefault(); moveTo(list.length - 1); }
        else if (k === " " && ctrl && focusId) { e.preventDefault(); sel = sel.indexOf(focusId) === -1 ? sel.concat(focusId) : sel.filter(function (x) { return x !== focusId; }); paintSel(); }
        else if (k === "Enter") { e.preventDefault(); if (sel.length === 1) openNode(sel[0], "keyboard", o.onOpenFolder); }
        else if (k === "F2") { e.preventDefault(); if (sel.length === 1 && !v.isTrash) v.startRename(sel[0], "keyboard"); }
        else if (k === "Delete" || (k === "Backspace" && (e.metaKey))) { e.preventDefault(); doDelete(v.selected(), "keyboard"); }
        else if (ctrl && k.toLowerCase() === "a") { e.preventDefault(); sel = list.slice(); paintSel(); fs.note("select-all", sel, "keyboard"); }
        else if (ctrl && k.toLowerCase() === "c") { e.preventDefault(); if (!v.isTrash) doCopy(v.selected(), "keyboard"); }
        else if (ctrl && k.toLowerCase() === "x") { e.preventDefault(); if (!v.isTrash) doCut(v.selected(), "keyboard"); }
        else if (ctrl && k.toLowerCase() === "v") { e.preventDefault(); if (!v.isTrash && !v.query) doPaste(v.folderId, "keyboard"); }
        else if (ctrl && k.toLowerCase() === "z") { e.preventDefault(); if (result(fs.undo("keyboard"))) toast("Undone."); }
        else if (ctrl && e.shiftKey && k.toLowerCase() === "n") { e.preventDefault(); if (!v.isTrash) newFolder(v, "keyboard"); }
        else if (k === "ContextMenu" || (e.shiftKey && k === "F10")) {
          e.preventDefault();
          var it = el.querySelector('.wos-item[data-id="' + focusId + '"]'), r = (it || el).getBoundingClientRect();
          if (sel.length) itemMenu(v, r.left + 20, r.top + 20); else bgMenu(v, r.left + 20, r.top + 20);
        } else if (o.onKey) o.onKey(e);
      });
      el.addEventListener("focus", function () {
        if (!el.querySelector('.wos-item[tabindex="0"]')) { var f = el.querySelector(".wos-item"); if (f) f.tabIndex = 0; }
      });

      /* drag and drop: drop on a folder (or the Recycle Bin) to move; hold Ctrl to copy */
      el.addEventListener("dragstart", function (e) {
        var id = idOf(e.target); if (!id || id.indexOf("sys:") === 0) { e.preventDefault(); return; }
        if (sel.indexOf(id) === -1) v.select([id]);
        e.dataTransfer.setData("text/wos", JSON.stringify(v.selected()));
        e.dataTransfer.effectAllowed = "copyMove";
      });
      function dropTarget(t) {
        var it = t.closest && t.closest(".wos-item");
        if (it && it.dataset.sys === "trash") return "trash";
        if (it && it.dataset.id) { var n = fs.get(it.dataset.id); if (n && n.type === "folder") return n.id; return null; }
        return v.isTrash || v.query ? null : v.folderId;
      }
      el.addEventListener("dragover", function (e) {
        if (Array.prototype.indexOf.call(e.dataTransfer.types, "text/wos") === -1) return;
        var t = dropTarget(e.target);
        if (!t) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = e.ctrlKey ? "copy" : "move";
        Array.prototype.forEach.call(el.querySelectorAll(".drop"), function (x) { x.classList.remove("drop"); });
        var it = e.target.closest(".wos-item"); if (it) it.classList.add("drop");
      });
      el.addEventListener("dragleave", function (e) { var it = e.target.closest && e.target.closest(".wos-item"); if (it) it.classList.remove("drop"); });
      el.addEventListener("drop", function (e) {
        var raw = e.dataTransfer.getData("text/wos"); if (!raw) return;
        e.preventDefault();
        var ids = JSON.parse(raw), t = dropTarget(e.target);
        Array.prototype.forEach.call(el.querySelectorAll(".drop"), function (x) { x.classList.remove("drop"); });
        if (!t) return;
        if (t === "trash") { doDelete(ids, "drag"); return; }
        if (ids.indexOf(t) !== -1) return;
        if (!e.ctrlKey && ids.every(function (id) { return fs.get(id) && fs.get(id).parent === t; })) return;
        var r = e.ctrlKey ? fs.copy(ids, t, "drag") : fs.move(ids, t, "drag");
        if (result(r)) toast((e.ctrlKey ? "Copied " : "Moved ") + r.ids.length + (r.ids.length === 1 ? " item" : " items") + " to " + fs.get(t).name + ".");
      });

      /* inline rename */
      v.startRename = function (id, via) {
        var it = el.querySelector('.wos-item[data-id="' + id + '"]'), n = fs.get(id);
        if (!it || !n || n.fixed) return;
        renaming = id;
        var lbl = it.querySelector(".lbl");
        var showFull = settings.showExt || n.type !== "file";
        var input = h("input", "wos-rename");
        input.type = "text";
        input.value = showFull ? n.name : fs.baseOf(n.name);
        input.setAttribute("aria-label", "New name for " + n.name);
        lbl.replaceWith(input);
        input.focus();
        var dot = n.type === "file" && showFull ? input.value.lastIndexOf(".") : -1;
        input.setSelectionRange(0, dot > 0 ? dot : input.value.length);
        var done = false;
        function finish(save) {
          if (done) return; done = true; renaming = null;
          var val = input.value.trim();
          if (!save || !val) { v.render(); return; }
          if (!showFull && fs.extOf(n.name)) val += "." + fs.extOf(n.name);
          var oldExt = fs.extOf(n.name), newExt = fs.extOf(val);
          var go = function () {
            var r = fs.rename(id, val, via);
            v.render();
            if (!r.ok) alertBox("Can't rename", r.msg);
            else { var x = el.querySelector('.wos-item[data-id="' + id + '"]'); if (x) x.focus(); }
          };
          if (n.type === "file" && oldExt !== newExt) {
            v.render();
            modal("Change the file extension?",
              "<p>You're changing the extension from <b>." + esc(oldExt || "(none)") + "</b> to <b>." + esc(newExt || "(none)") + "</b>.</p>" +
              "<p>Renaming does <b>not</b> turn the file into a different kind of file. A " + esc(fs.typeOf(n).label.toLowerCase()) + " stays the same inside, and it might not open correctly with a new extension.</p>",
              [{ label: "Keep ." + (oldExt || "(none)"), run: function () { fs.note("ext-kept", [id], via); } },
               { label: "Change it anyway", run: go }]);
            return;
          }
          go();
        }
        input.addEventListener("keydown", function (e) {
          e.stopPropagation();
          if (e.key === "Enter") { e.preventDefault(); finish(true); }
          if (e.key === "Escape") { e.preventDefault(); finish(false); }
        });
        input.addEventListener("blur", function () { finish(true); });
        input.addEventListener("mousedown", function (e) { e.stopPropagation(); });
        input.addEventListener("dblclick", function (e) { e.stopPropagation(); });
      };

      views.push(v);
      v.render();
      v.destroy = function () { views = views.filter(function (x) { return x !== v; }); };
      return v;
    }

    /* ---------- windows ---------- */
    function makeWindow(o) {
      winCount++;
      var w = { id: "w" + winCount, app: o.app, title: o.title, icon: o.icon, min: false, max: false };
      var el = h("section", "wos-win");
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-label", o.title);
      var off = (wins.length % 6) * 26;
      var rw = root.clientWidth, rh = root.clientHeight - 44;
      var ww = Math.min(o.width || 640, rw - 20), wh = Math.min(o.height || 400, rh - 20);
      el.style.width = ww + "px"; el.style.height = wh + "px";
      el.style.left = Math.max(6, Math.min(rw - ww - 6, (rw - ww) / 2 - 60 + off)) + "px";
      el.style.top = Math.max(6, Math.min(rh - wh - 6, (rh - wh) / 2 - 30 + off)) + "px";
      el.innerHTML = '<header class="wos-title"><span class="wos-tic">' + o.icon + '</span><span class="wos-ttl">' + esc(o.title) + "</span>" +
        '<button type="button" class="wos-tb min" aria-label="Minimize">' + '<svg viewBox="0 0 12 12"><path d="M2 6.5h8" stroke="currentColor" stroke-width="1.4"/></svg></button>' +
        '<button type="button" class="wos-tb max" aria-label="Maximize"><svg viewBox="0 0 12 12"><rect x="2.5" y="2.5" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button>' +
        '<button type="button" class="wos-tb close" aria-label="Close"><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.4"/></svg></button></header><div class="wos-wbody"></div>';
      w.el = el; w.body = el.querySelector(".wos-wbody");
      winsEl.appendChild(el);
      var tb = h("button", "wos-task", o.icon + '<span>' + esc(o.title) + "</span>");
      tb.type = "button";
      tb.addEventListener("click", function () {
        if (w.min) { restore(); } else if (el.classList.contains("top")) { minimize("mouse"); } else { focusWin(); }
      });
      tasksEl.appendChild(tb);
      w.task = tb;
      function focusWin() {
        z++; el.style.zIndex = z;
        wins.forEach(function (x) { x.el.classList.remove("top"); x.task.classList.remove("on"); });
        el.classList.add("top"); tb.classList.add("on");
      }
      function minimize(via) { w.min = true; el.hidden = true; tb.classList.remove("on"); el.classList.remove("top"); fs.note("minimize", [], via, { app: w.app }); }
      function restore() { w.min = false; el.hidden = false; focusWin(); var f = el.querySelector(".wos-view,button,input"); if (f) f.focus(); }
      function toggleMax(via) { w.max = !w.max; el.classList.toggle("maxed", w.max); el.querySelector(".max").setAttribute("aria-label", w.max ? "Restore down" : "Maximize"); fs.note(w.max ? "maximize" : "unmaximize", [], via, { app: w.app }); if (w.onResize) w.onResize(); }
      function close(via) {
        el.remove(); tb.remove();
        wins = wins.filter(function (x) { return x !== w; });
        if (w.onClose) w.onClose();
        fs.note("close", [], via, { app: w.app });
        var next = wins.filter(function (x) { return !x.min; }).pop();
        if (next) next.focus();
      }
      el.querySelector(".min").addEventListener("click", function () { minimize("mouse"); });
      el.querySelector(".max").addEventListener("click", function () { toggleMax("mouse"); });
      el.querySelector(".close").addEventListener("click", function () { close("mouse"); });
      el.querySelector(".wos-title").addEventListener("dblclick", function (e) { if (!e.target.closest("button")) toggleMax("mouse"); });
      el.addEventListener("mousedown", focusWin, true);
      el.addEventListener("focusin", function () { if (!el.classList.contains("top")) focusWin(); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && o.escCloses) { close("keyboard"); return; }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "w") { e.preventDefault(); close("keyboard"); }
      });
      // drag the window by its title bar
      var titleBar = el.querySelector(".wos-title");
      titleBar.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button") || w.max) return;
        var sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop, moved = false;
        titleBar.setPointerCapture(e.pointerId);
        function mv(ev) {
          var nx = ox + ev.clientX - sx, ny = oy + ev.clientY - sy;
          nx = Math.max(-el.offsetWidth + 80, Math.min(root.clientWidth - 80, nx));
          ny = Math.max(0, Math.min(root.clientHeight - 80, ny));
          el.style.left = nx + "px"; el.style.top = ny + "px"; moved = true;
        }
        function up() { titleBar.removeEventListener("pointermove", mv); titleBar.removeEventListener("pointerup", up); if (moved) fs.note("move-window", [], "mouse", { app: w.app }); }
        titleBar.addEventListener("pointermove", mv);
        titleBar.addEventListener("pointerup", up);
      });
      if (root.clientWidth < 620) toggleMaxSilent();
      function toggleMaxSilent() { w.max = true; el.classList.add("maxed"); }
      w.focus = function () { if (w.min) restore(); else focusWin(); };
      w.close = close; w.minimize = minimize; w.toggleMax = toggleMax;
      wins.push(w);
      focusWin();
      fs.note("open-window", [], o.via || "mouse", { app: w.app });
      return w;
    }

    /* ---------- File Explorer ---------- */
    function openExplorer(folderId) {
      var existing = null;
      var w = makeWindow({ app: folderId === fs.TRASH ? "trash" : "explorer", title: "File Explorer", icon: icon(folderId === fs.TRASH ? "trash" : "explorer", 18), width: 700, height: 430 });
      var hist = [], fwd = [];
      w.body.innerHTML =
        '<div class="wos-tools" role="toolbar" aria-label="File Explorer tools"></div>' +
        '<div class="wos-addr"><button type="button" class="wos-nav back" aria-label="Back">←</button><button type="button" class="wos-nav fwd" aria-label="Forward">→</button><button type="button" class="wos-nav up" aria-label="Up one folder">↑</button>' +
        '<div class="wos-crumbs" aria-label="Location"></div><label class="wos-fsearch"><span class="sr">Search this folder</span><input type="search" placeholder="Search"></label></div>' +
        '<div class="wos-split"><nav class="wos-side" aria-label="Places"></nav><div class="wos-main"></div></div><div class="wos-status"></div>';
      var tools = w.body.querySelector(".wos-tools"), crumbs = w.body.querySelector(".wos-crumbs"), side = w.body.querySelector(".wos-side"),
          main = w.body.querySelector(".wos-main"), status = w.body.querySelector(".wos-status"), fsearch = w.body.querySelector(".wos-fsearch input");
      var view = FolderView(main, { folderId: folderId, onOpenFolder: function (id, via) { go(id, via); }, onSelect: paintTools, onRender: paint, onKey: function (e) {
        if ((e.altKey && e.key === "ArrowUp") || e.key === "Backspace") { e.preventDefault(); goUp("keyboard"); }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); fsearch.focus(); }
      } });
      function go(id, via, noHist) {
        if (!noHist && view.folderId !== id) { hist.push(view.folderId); fwd = []; }
        fsearch.value = "";
        view.go(id);
        fs.note("navigate", [id], via || "mouse", { path: fs.path(id) || (id === fs.TRASH ? "Recycle Bin" : "This PC") });
      }
      function goUp(via) { var n = fs.get(view.folderId); if (n && n.parent && fs.get(n.parent) && !fs.get(n.parent).isRoot) go(n.parent, via); }
      w.body.querySelector(".back").addEventListener("click", function () { if (hist.length) { fwd.push(view.folderId); go(hist.pop(), "mouse", true); } });
      w.body.querySelector(".fwd").addEventListener("click", function () { if (fwd.length) { hist.push(view.folderId); go(fwd.pop(), "mouse", true); } });
      w.body.querySelector(".up").addEventListener("click", function () { goUp("mouse"); });
      fsearch.addEventListener("input", function () { view.query = fsearch.value.trim(); view.render(); });
      fsearch.addEventListener("change", function () { if (fsearch.value.trim()) fs.note("search", [], "mouse", { q: fsearch.value.trim(), where: "explorer" }); });
      fsearch.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "ArrowDown") { var f = main.querySelector(".wos-item"); if (f) { view.select([f.dataset.id]); f.focus(); } } });

      function btn(label, ic, run, disabled, title) {
        var b = h("button", "wos-tool", '<span aria-hidden="true">' + ic + "</span>" + esc(label));
        b.type = "button"; b.disabled = !!disabled; if (title) b.title = title;
        b.addEventListener("click", run);
        tools.appendChild(b);
        return b;
      }
      function paintTools() {
        if (!view) return;   // still being built
        tools.innerHTML = "";
        var ids = view.selected(), one = ids.length === 1 ? fs.get(ids[0]) : null;
        var fixed = ids.some(function (id) { return fs.get(id) && fs.get(id).fixed; });
        if (view.isTrash) {
          btn("Restore", "↩", function () { doRestore(view.selected(), "mouse"); }, !ids.length, "Put the selected items back where they came from");
          btn("Delete forever", "✖", function () { purgeAsk(view.selected(), "mouse"); }, !ids.length);
          btn("Empty Recycle Bin", "🗑", function () { emptyAsk("mouse"); }, !fs.trashList().length);
        } else {
          btn("New folder", "📁", function () { newFolder(view, "mouse"); }, !!view.query);
          btn("Cut", "✂", function () { doCut(view.selected(), "mouse"); }, !ids.length || fixed);
          btn("Copy", "⧉", function () { doCopy(view.selected(), "mouse"); }, !ids.length || fixed);
          btn("Paste", "📋", function () { doPaste(view.folderId, "mouse"); }, !clipboard || !!view.query);
          btn("Rename", "✎", function () { view.startRename(one.id, "mouse"); }, !one || fixed);
          btn("Delete", "🗑", function () { doDelete(view.selected(), "mouse"); }, !ids.length || fixed);
          btn("ZIP", "🗜", function () { doZip(view.selected(), view.folderId, "mouse"); }, !ids.length || fixed || !!view.query, "Compress to a ZIP folder");
          if (one && one.zip) btn("Extract all", "📂", function () { var r = fs.unzip(one.id, view.folderId, "mouse"); if (result(r)) toast("Extracted into \"" + r.node.name + "\"."); });
          var s = h("label", "wos-sort", "Sort: ");
          var sel2 = h("select");
          [["name", "Name"], ["type", "Type"], ["size", "Size"], ["modified", "Date"]].forEach(function (p) { var op = h("option", null, p[1]); op.value = p[0]; if (view.sort.key === p[0]) op.selected = true; sel2.appendChild(op); });
          sel2.addEventListener("change", function () { view.sort = { key: sel2.value, dir: 1 }; fs.note("sort", [], "mouse", { key: sel2.value, folder: view.folderId }); view.render(); });
          s.appendChild(sel2); tools.appendChild(s);
        }
        var undoB = btn("Undo", "↶", function () { if (result(fs.undo("mouse"))) toast("Undone."); }, !fs.canUndo());
        undoB.classList.add("right");
        var n = view.items().length;
        status.textContent = n + (n === 1 ? " item" : " items") + (ids.length ? " • " + ids.length + " selected" : "") + (clipboard ? " • " + clipboard.ids.length + (clipboard.mode === "cut" ? " cut" : " copied") + ", ready to paste" : "");
      }
      function paint() {
        if (!view) return;
        var cur = fs.get(view.folderId);
        w.el.querySelector(".wos-ttl").textContent = cur.isTrash ? "Recycle Bin" : cur.name;
        w.task.querySelector("span").textContent = cur.isTrash ? "Recycle Bin" : cur.name;
        w.el.setAttribute("aria-label", "File Explorer: " + (cur.isTrash ? "Recycle Bin" : cur.name));
        // breadcrumbs
        var chain = [], n = cur;
        while (n && !n.isRoot) { chain.unshift(n); n = fs.get(n.parent); }
        crumbs.innerHTML = (cur.isTrash ? "" : '<button type="button" data-go="pc">This PC</button>') + chain.map(function (c) { return '<span aria-hidden="true">›</span><button type="button" data-go="' + c.id + '">' + esc(c.name) + "</button>"; }).join("") + (view.query ? '<span aria-hidden="true">›</span><em>Search results</em>' : "");
        // sidebar
        side.innerHTML = fs.roots().map(function (r) { return '<button type="button" class="wos-place' + (r.id === view.folderId ? " on" : "") + '" data-go="' + r.id + '">' + nodeIcon(r, 18) + esc(r.name) + "</button>"; }).join("") +
          '<button type="button" class="wos-place' + (cur.isTrash ? " on" : "") + '" data-go="' + fs.TRASH + '">' + nodeIcon(fs.get(fs.TRASH), 18) + "Recycle Bin</button>";
        paintTools();
      }
      w.body.addEventListener("click", function (e) {
        var b = e.target.closest("[data-go]"); if (!b) return;
        var to = b.dataset.go === "pc" ? fs.find("Documents").id : b.dataset.go;
        go(to, "mouse");
      });
      // drag files onto a sidebar place
      side.addEventListener("dragover", function (e) { var b = e.target.closest("[data-go]"); if (b && Array.prototype.indexOf.call(e.dataTransfer.types, "text/wos") !== -1) { e.preventDefault(); b.classList.add("drop"); } });
      side.addEventListener("dragleave", function (e) { var b = e.target.closest("[data-go]"); if (b) b.classList.remove("drop"); });
      side.addEventListener("drop", function (e) {
        var b = e.target.closest("[data-go]"), raw = e.dataTransfer.getData("text/wos"); if (!b || !raw) return;
        e.preventDefault(); b.classList.remove("drop");
        var ids = JSON.parse(raw);
        if (b.dataset.go === fs.TRASH) { doDelete(ids, "drag"); return; }
        var r = e.ctrlKey ? fs.copy(ids, b.dataset.go, "drag") : fs.move(ids, b.dataset.go, "drag");
        if (result(r)) toast((e.ctrlKey ? "Copied " : "Moved ") + r.ids.length + (r.ids.length === 1 ? " item" : " items") + " to " + fs.get(b.dataset.go).name + ".");
      });
      w.refresh = function () { view.render(); };
      w.onClose = function () { view.destroy(); };
      w.go = go;
      paint();
      setTimeout(function () { main.focus(); }, 30);
      return w;
    }

    /* ---------- file viewers ---------- */
    function openViewer(n) {
      var kind = fs.typeOf(n).kind, body;
      if (n.zip) {
        var list = (function flat(arr, pre) { return arr.reduce(function (out, c) { return c.folder ? out.concat([pre + c.name + "/"]).concat(flat(c.folder, pre + c.name + "/")) : out.concat([pre + c.name]); }, []); })(n.zip, "");
        body = '<div class="wos-doc"><h3>Inside ' + esc(n.name) + "</h3><ul class=\"wos-ziplist\">" + list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="wos-small">To work with these files, choose <b>Extract all</b>. That copies them out of the ZIP into a normal folder.</p><button type="button" class="wos-btn primary wos-extract">Extract all</button></div>';
      } else if (kind === "image") {
        var hue = 0; for (var i = 0; i < n.name.length; i++) hue = (hue * 31 + n.name.charCodeAt(i)) % 360;
        body = '<div class="wos-pic"><svg viewBox="0 0 320 200" role="img" aria-label="Practice picture: ' + esc(n.name) + '"><rect width="320" height="200" fill="hsl(' + hue + ',55%,82%)"/><circle cx="250" cy="55" r="24" fill="#fbbc04"/><path d="M0 200l90-100 60 60 40-40 130 80z" fill="hsl(' + ((hue + 120) % 360) + ',40%,45%)"/></svg><p>' + esc(n.text || "A practice picture.") + "</p></div>";
      } else if (kind === "audio" || kind === "video") {
        body = '<div class="wos-media"><div class="wos-screen">' + icon(kind, 64) + '</div><p><b>' + esc(n.name) + "</b></p><p class=\"wos-small\">This is a practice file, so there is nothing to play. " + esc(n.text || "") + "</p></div>";
      } else if (kind === "app") {
        body = '<div class="wos-doc"><h3>Program installer</h3><p>' + esc(n.text || "This file installs a program.") + '</p><p class="wos-warn">Only install programs when a parent, teacher, or IT person says it\'s OK. This practice computer never installs anything.</p></div>';
      } else if (kind === "unknown") {
        body = '<div class="wos-doc"><h3>How do you want to open this file?</h3><p>The computer doesn\'t know which app opens "<b>' + esc(n.name) + '</b>". Files need the right extension (like .docx or .png) so the computer knows what they are.</p></div>';
      } else {
        body = '<div class="wos-doc ' + kind + '"><pre>' + esc(n.text || "(This file is empty.)") + "</pre></div>";
      }
      var app = { doc: "Document Viewer", pdf: "PDF Viewer", txt: "Notes", image: "Photo Viewer", audio: "Music Player", video: "Video Player", sheet: "Spreadsheet Viewer", slides: "Presentation Viewer", code: "Code Viewer", zip: "ZIP Viewer", app: "Installer", unknown: "Open with…" }[kind] || "Viewer";
      var w = makeWindow({ app: "viewer", title: n.name + " – " + app, icon: icon(kind, 18), width: 520, height: 360, escCloses: true });
      w.body.innerHTML = body;
      var ex = w.body.querySelector(".wos-extract");
      if (ex) ex.addEventListener("click", function () { var r = fs.unzip(n.id, n.parent, "mouse"); if (result(r)) { toast("Extracted into \"" + r.node.name + "\"."); w.close("mouse"); } });
      w.body.tabIndex = 0;
      setTimeout(function () { w.body.focus(); }, 30);
    }

    /* ---------- other apps ---------- */
    function openSettings() {
      var w = makeWindow({ app: "settings", title: "Settings", icon: icon("settings", 18), width: 460, height: 330 });
      w.body.innerHTML = '<div class="wos-doc wos-settings"><h3>Files</h3><label class="wos-check"><input type="checkbox" class="se-ext"' + (settings.showExt ? " checked" : "") + '> Show file extensions (like .docx and .png)</label>' +
        '<p class="wos-small">Most computers hide extensions at first. Showing them helps you see what kind of file each one is.</p>' +
        '<h3>Desktop background</h3><div class="wos-wps">' + ["blue", "sunrise", "forest", "night"].map(function (k) { return '<button type="button" class="wos-wp wp-' + k + (settings.wallpaper === k ? " on" : "") + '" data-wp="' + k + '" aria-label="' + k + ' background"></button>'; }).join("") + "</div></div>";
      w.body.querySelector(".se-ext").addEventListener("change", function (e) { settings.showExt = e.target.checked; fs.note("setting", [], "mouse", { showExt: settings.showExt }); refreshAll(); });
      w.body.addEventListener("click", function (e) {
        var b = e.target.closest("[data-wp]"); if (!b) return;
        root.classList.remove("wp-" + settings.wallpaper); settings.wallpaper = b.dataset.wp; root.classList.add("wp-" + settings.wallpaper);
        w.body.querySelectorAll(".wos-wp").forEach(function (x) { x.classList.toggle("on", x === b); });
        fs.note("setting", [], "mouse", { wallpaper: settings.wallpaper });
      });
    }
    function openHelp() {
      var w = makeWindow({ app: "help", title: "Watford OS Guide", icon: icon("help", 18), width: 520, height: 380, escCloses: true });
      w.body.innerHTML = '<div class="wos-doc"><h3>Keyboard shortcuts</h3><table class="wos-props">' +
        [["Ctrl + C", "Copy"], ["Ctrl + X", "Cut (to move)"], ["Ctrl + V", "Paste"], ["Ctrl + Z", "Undo"], ["Ctrl + A", "Select all"], ["F2", "Rename"], ["Delete", "Move to the Recycle Bin"], ["Enter", "Open"], ["Ctrl + Shift + N", "New folder"], ["Alt + ↑ or Backspace", "Go up one folder"], ["Ctrl + F", "Search this folder"], ["Ctrl + W", "Close the window"], ["Shift + F10", "Right-click menu"], ["Ctrl + click", "Select several items"], ["Shift + click", "Select a range of items"]]
          .map(function (r) { return "<tr><th><kbd>" + r[0] + "</kbd></th><td>" + r[1] + "</td></tr>"; }).join("") +
        '</table><p class="wos-small">On a Mac keyboard, use Cmd in place of Ctrl.</p><h3>Tips</h3><ul><li>Drag a file onto a folder to move it. Hold Ctrl while you drop to copy it instead.</li><li>Right-click anything to see what you can do with it.</li><li>Deleted files wait in the Recycle Bin until you empty it.</li></ul></div>';
      w.body.tabIndex = 0;
    }

    /* ---------- Start menu ---------- */
    var APPS = [
      { id: "explorer", name: "File Explorer", ic: "explorer", run: function (via) { openExplorer(fs.find("Documents").id); } },
      { id: "documents", name: "Documents", ic: "folder", run: function () { openExplorer(fs.find("Documents").id); } },
      { id: "downloads", name: "Downloads", ic: "folder", run: function () { openExplorer(fs.find("Downloads").id); } },
      { id: "pictures", name: "Pictures", ic: "image", run: function () { openExplorer(fs.find("Pictures").id); } },
      { id: "trash", name: "Recycle Bin", ic: "trash", run: function () { openExplorer(fs.TRASH); } },
      { id: "settings", name: "Settings", ic: "settings", run: openSettings },
      { id: "help", name: "Watford OS Guide", ic: "help", run: openHelp }
    ];
    function launch(id, via) {
      var a = APPS.filter(function (x) { return x.id === id; })[0];
      if (!a) return;
      fs.note("open-app", [], via, { app: id });
      a.run(via);
    }
    function toggleStart(open, via) {
      var btnS = root.querySelector(".wos-startbtn");
      if (open === undefined) open = startEl.hidden;
      startEl.hidden = !open;
      btnS.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        startEl.innerHTML = '<p class="wos-sh">Apps</p><div class="wos-apps">' + APPS.map(function (a) { return '<button type="button" class="wos-app" data-app="' + a.id + '">' + icon(a.ic, 30) + "<span>" + esc(a.name) + "</span></button>"; }).join("") +
          '</div><p class="wos-sh">Recent files</p><div class="wos-recent">' + recentFiles().map(function (n) { return '<button type="button" class="wos-rf" data-open="' + n.id + '">' + nodeIcon(n, 20) + esc(displayName(n)) + "</button>"; }).join("") + "</div>";
        fs.note("start-menu", [], via || "mouse");
        startEl.querySelector("button").focus();
      }
    }
    function recentFiles() {
      var seen = {}, out = [];
      for (var i = fs.log.length - 1; i >= 0 && out.length < 4; i--) {
        var e = fs.log[i];
        if (e.op === "open") e.ids.forEach(function (id) { var n = fs.get(id); if (n && n.type === "file" && !seen[id] && !fs.inTrash(id)) { seen[id] = 1; out.push(n); } });
      }
      if (!out.length) out = fs.list(fs.find("Documents").id).filter(function (n) { return n.type === "file"; }).slice(0, 3);
      return out;
    }
    root.querySelector(".wos-startbtn").addEventListener("click", function () { toggleStart(undefined, "mouse"); });
    startEl.addEventListener("click", function (e) {
      var a = e.target.closest("[data-app]"), f = e.target.closest("[data-open]");
      if (a) { toggleStart(false); launch(a.dataset.app, "mouse"); }
      if (f) { toggleStart(false); openNode(f.dataset.open, "mouse"); }
    });
    startEl.addEventListener("keydown", function (e) {
      var items = Array.prototype.slice.call(startEl.querySelectorAll("button")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === "Escape") { toggleStart(false); root.querySelector(".wos-startbtn").focus(); }
      e.stopPropagation();
    });
    root.querySelector(".wos-pin").addEventListener("click", function () { launch("explorer", "mouse"); });

    // taskbar search: shows matching files in a pop-up list
    var resultsEl = h("div", "wos-sresults"); resultsEl.hidden = true; root.appendChild(resultsEl);
    searchIn.addEventListener("input", function () {
      var q = searchIn.value.trim();
      if (!q) { resultsEl.hidden = true; return; }
      var hits = fs.search(q).slice(0, 8);
      resultsEl.innerHTML = '<p class="wos-sh">Files matching "' + esc(q) + '"</p>' + (hits.length ? hits.map(function (n) {
        return '<button type="button" class="wos-rf" data-open="' + n.id + '">' + nodeIcon(n, 20) + "<span>" + esc(displayName(n)) + "<small>" + esc(fs.path(n.parent)) + "</small></span></button>";
      }).join("") : '<p class="wos-small">No files found. Try fewer letters, or check the Recycle Bin.</p>');
      resultsEl.hidden = false;
    });
    searchIn.addEventListener("change", function () { if (searchIn.value.trim()) fs.note("search", [], "mouse", { q: searchIn.value.trim(), where: "taskbar" }); });
    searchIn.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "ArrowDown") { var b = resultsEl.querySelector("button"); if (b) b.focus(); } if (e.key === "Escape") { searchIn.value = ""; resultsEl.hidden = true; } });
    resultsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-open]"); if (!b) return;
      var n = fs.get(b.dataset.open);
      fs.note("search-open", [n.id], "mouse");
      resultsEl.hidden = true; searchIn.value = "";
      // open the folder that holds the file, with the file selected
      var w = openExplorer(n.parent);
      var v = views[views.length - 1]; v.select([n.id]);
      var it = w.body.querySelector('.wos-item[data-id="' + n.id + '"]'); if (it) it.focus();
    });
    resultsEl.addEventListener("keydown", function (e) {
      var items = Array.prototype.slice.call(resultsEl.querySelectorAll("button")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); if (items[i + 1]) items[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); if (i > 0) items[i - 1].focus(); else searchIn.focus(); }
      if (e.key === "Escape") { resultsEl.hidden = true; searchIn.focus(); }
      e.stopPropagation();
    });

    // close pop-ups when clicking elsewhere
    root.addEventListener("mousedown", function (e) {
      if (!ctxEl.hidden && !ctxEl.contains(e.target)) hideMenu();
      if (!startEl.hidden && !startEl.contains(e.target) && !e.target.closest(".wos-startbtn")) toggleStart(false);
      if (!resultsEl.hidden && !resultsEl.contains(e.target) && !e.target.closest(".wos-search")) resultsEl.hidden = true;
    });

    /* ---------- the desktop ---------- */
    var desk = FolderView(deskEl, { folderId: fs.find("Desktop").id, desktop: true, mode: "icons" });
    deskEl.setAttribute("aria-label", "Desktop icons");

    var api = {
      fs: fs, toast: toast, settings: settings,
      openFolder: function (p) { var n = fs.find(p); if (n) openExplorer(n.id); },
      openApp: function (id) { launch(id, "script"); },
      windows: function () { return wins.slice(); },
      desktop: desk,
      destroy: function () { destroyed = true; clearInterval(clockTimer); container.innerHTML = ""; views = []; wins = []; }
    };
    return api;
  }

  window.WatfordOS = { mount: mount, icon: icon };
})();
