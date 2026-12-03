/* Watford OS — pretend file system (lives only in this web page, never touches real files).

   var fs = WatfordFS.create(spec)
   spec example:
     { "Desktop": { "notes.txt": "text inside", "Old Stuff": { "a.png": "" } },
       "Documents": {}, "USB Drive": {},           // optional extra drive
       "_trash": ["Desktop/Old Stuff/a.png"] }      // put these in the Recycle Bin at the start
   A string value is a file (its text is what the file "contains"); an object is a folder.

   Every change goes through these functions so missions can check the result:
     mkdir(parentId, name)  rename(id, name)  move(ids, parentId)  copy(ids, parentId)
     trash(ids)  restore(ids)  emptyTrash()  purge(ids)  zip(ids, parentId, name)  unzip(id, parentId)
     newFile(parentId, name, text)  shortcut(id, parentId)  undo()
   Lookups: get(id) list(id) path(id) find("Documents/School") search(text) roots() trashList()
   Each change is written to fs.log ({ op, ids, names, via, at }) and listeners are told. */
(function () {
  "use strict";

  var TYPES = {
    folder: { label: "File folder", kind: "folder" },
    docx: { label: "Word document", kind: "doc" }, pdf: { label: "PDF document", kind: "pdf" },
    txt: { label: "Text document", kind: "txt" }, png: { label: "PNG image", kind: "image" },
    jpg: { label: "JPG image", kind: "image" }, jpeg: { label: "JPG image", kind: "image" }, gif: { label: "GIF image", kind: "image" },
    mp3: { label: "MP3 audio", kind: "audio" }, wav: { label: "WAV audio", kind: "audio" },
    mp4: { label: "MP4 video", kind: "video" }, mov: { label: "MOV video", kind: "video" },
    xlsx: { label: "Spreadsheet", kind: "sheet" }, csv: { label: "CSV spreadsheet data", kind: "sheet" },
    pptx: { label: "Presentation", kind: "slides" },
    html: { label: "Web page (HTML)", kind: "code" }, css: { label: "Style sheet (CSS)", kind: "code" }, js: { label: "JavaScript file", kind: "code" },
    zip: { label: "Compressed (ZIP) folder", kind: "zip" }, exe: { label: "Program installer", kind: "app" },
    lnk: { label: "Shortcut", kind: "shortcut" }
  };
  // Rough pretend sizes in KB per kilobyte of text, so file sizes look realistic.
  var SIZE = { image: 1800, audio: 3500, video: 42000, pdf: 240, doc: 28, slides: 1600, sheet: 22, zip: 0, app: 52000, code: 3, txt: 1, shortcut: 1 };
  var ROOT_ORDER = ["Desktop", "Documents", "Downloads", "Pictures", "Music", "Videos", "USB Drive"];

  function extOf(name) {
    var m = /\.([a-z0-9]{1,5})$/i.exec(name || "");
    return m ? m[1].toLowerCase() : "";
  }
  function baseOf(name) { var e = extOf(name); return e ? name.slice(0, -(e.length + 1)) : name; }
  function typeOf(node) {
    if (!node) return TYPES.txt;
    if (node.type === "folder") return TYPES.folder;
    if (node.type === "shortcut") return TYPES.lnk;
    return TYPES[extOf(node.name)] || { label: (extOf(node.name) ? extOf(node.name).toUpperCase() + " file" : "File"), kind: "unknown" };
  }
  var BAD_CHARS = /[\\/:*?"<>|]/;

  function create(spec, opts) {
    opts = opts || {};
    var nodes = {}, nextId = 1, undoStack = [], listeners = [];
    var today = opts.today || new Date().toLocaleDateString(undefined, { month: "numeric", day: "numeric", year: "numeric" });
    var api = { log: [] };

    function add(parent, name, type, extra) {
      var id = "n" + (nextId++);
      var n = { id: id, name: name, type: type, parent: parent, modified: today, children: type === "folder" ? [] : undefined };
      if (extra) Object.keys(extra).forEach(function (k) { n[k] = extra[k]; });
      if (type === "file" && n.size == null) {
        var kind = typeOf(n).kind;
        n.size = Math.max(1, Math.round(((n.text || "").length / 1024 + 1) * (SIZE[kind] || 4)));
      }
      nodes[id] = n;
      if (parent) nodes[parent].children.push(id);
      return n;
    }
    function build(parentId, obj) {
      Object.keys(obj).forEach(function (name) {
        var v = obj[name];
        if (typeof v === "string") add(parentId, name, "file", { text: v });
        else if (v && v._zip) add(parentId, name, "file", { text: "", zip: v._zip, size: v.size || 900 });
        else if (v && typeof v === "object") { var f = add(parentId, name, "folder"); build(f.id, v); }
      });
    }

    // ----- load a spec or saved state -----
    function loadSpec(s) {
      nodes = {}; nextId = 1;
      add(null, "This PC", "folder", { id0: true });
      var root = "n1";
      nodes[root].isRoot = true;
      ROOT_ORDER.forEach(function (r) {
        if (r === "USB Drive" && !(s && s["USB Drive"])) return;
        var f = add(root, r, "folder", { fixed: true });
        if (s && s[r]) build(f.id, s[r]);
      });
      var trash = add(null, "Recycle Bin", "folder", { fixed: true, isTrash: true });
      api.TRASH = trash.id;
      api.ROOT = root;
      (s && s._trash || []).forEach(function (p) { var n = find(p); if (n) doTrash([n.id], true); });
    }

    function get(id) { return nodes[id] || null; }
    function list(id) { var n = nodes[id]; return n && n.children ? n.children.map(get).filter(Boolean) : []; }
    function roots() { return list(api.ROOT); }
    function path(id) {
      var parts = [], n = nodes[id];
      while (n && !n.isRoot) { parts.unshift(n.name); n = nodes[n.parent]; }
      return parts.join("/");
    }
    function find(p) {
      var parts = String(p).split("/").filter(Boolean), cur = nodes[api.ROOT];
      if (parts[0] === "Recycle Bin") { cur = nodes[api.TRASH]; parts.shift(); }
      for (var i = 0; i < parts.length; i++) {
        var want = parts[i].toLowerCase();
        var next = list(cur.id).filter(function (c) { return c.name.toLowerCase() === want; })[0];
        if (!next) return null;
        cur = next;
      }
      return cur;
    }
    function inTrash(id) {
      var n = nodes[id];
      while (n) { if (n.isTrash) return true; n = nodes[n.parent]; }
      return false;
    }
    function isInside(id, folderId) {
      var n = nodes[id];
      while (n) { if (n.id === folderId) return true; n = nodes[n.parent]; }
      return false;
    }
    function walk(id, fn) { list(id).forEach(function (c) { fn(c); if (c.type === "folder") walk(c.id, fn); }); }
    function allFiles(underId) { var out = []; walk(underId || api.ROOT, function (c) { out.push(c); }); return out; }
    function search(text, underId) {
      text = String(text || "").trim().toLowerCase();
      if (!text) return [];
      return allFiles(underId).filter(function (n) { return n.name.toLowerCase().indexOf(text) !== -1; });
    }
    function nameTaken(parentId, name, exceptId) {
      return list(parentId).some(function (c) { return c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase(); });
    }
    function freeName(parentId, name) {
      if (!nameTaken(parentId, name)) return name;
      var e = extOf(name), b = baseOf(name), i = 2, n;
      do { n = b + " (" + i + ")" + (e ? "." + e : ""); i++; } while (nameTaken(parentId, n));
      return n;
    }
    function checkName(name) {
      name = String(name || "").trim();
      if (!name) return "A name can't be empty.";
      if (BAD_CHARS.test(name)) return "File names can't use any of these characters: \\ / : * ? \" < > |";
      if (/^\.+$/.test(name)) return "That name isn't allowed.";
      if (name.length > 80) return "That name is too long. Keep it under 80 characters.";
      return "";
    }

    // ----- changes -----
    function snapshot() {
      undoStack.push(JSON.stringify({ nodes: nodes, nextId: nextId }));
      if (undoStack.length > 40) undoStack.shift();
    }
    function record(op, ids, via, extra) {
      var e = { op: op, ids: ids.slice(), names: ids.map(function (i) { return nodes[i] ? nodes[i].name : ""; }), via: via || "mouse", at: Date.now() };
      if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
      api.log.push(e);
      if (api.log.length > 400) api.log.shift();
      listeners.forEach(function (fn) { try { fn(e); } catch (x) { if (window.console) console.error(x); } });
      return e;
    }
    function fail(msg) { return { ok: false, msg: msg }; }

    function mkdir(parentId, name, via) {
      var err = checkName(name); if (err) return fail(err);
      var p = nodes[parentId];
      if (!p || p.type !== "folder" || inTrash(parentId)) return fail("You can't make a folder here.");
      name = name.trim();
      if (nameTaken(parentId, name)) return fail("There's already something named \"" + name + "\" here.");
      snapshot();
      var n = add(parentId, name, "folder");
      record("mkdir", [n.id], via);
      return { ok: true, node: n };
    }
    function newFile(parentId, name, text, via) {
      var err = checkName(name); if (err) return fail(err);
      if (nameTaken(parentId, name.trim())) return fail("There's already something named \"" + name + "\" here.");
      snapshot();
      var n = add(parentId, name.trim(), "file", { text: text || "" });
      record("newfile", [n.id], via);
      return { ok: true, node: n };
    }
    function rename(id, name, via) {
      var n = nodes[id];
      if (!n || n.fixed) return fail("This folder's name can't be changed.");
      var err = checkName(name); if (err) return fail(err);
      name = name.trim();
      if (name === n.name) return { ok: true, node: n, same: true };
      if (nameTaken(n.parent, name, id)) return fail("There's already something named \"" + name + "\" here.");
      snapshot();
      var old = n.name;
      n.name = name; n.modified = today;
      record("rename", [id], via, { from: old, to: name, extChanged: n.type === "file" && extOf(old) !== extOf(name) });
      return { ok: true, node: n };
    }
    function move(ids, parentId, via) {
      var dest = nodes[parentId];
      if (!dest || dest.type !== "folder" || dest.isTrash) return fail("You can't move things there.");
      var moved = [], skipped = [];
      ids = ids.filter(function (id) { return nodes[id] && !nodes[id].fixed; });
      for (var i = 0; i < ids.length; i++) if (isInside(parentId, ids[i])) return fail("A folder can't be moved inside itself.");
      if (!ids.length) return fail("Nothing to move.");
      snapshot();
      ids.forEach(function (id) {
        var n = nodes[id];
        if (n.parent === parentId) { skipped.push(id); return; }
        if (nameTaken(parentId, n.name)) { n.name = freeName(parentId, n.name); }
        var from = n.parent;
        nodes[from].children = nodes[from].children.filter(function (c) { return c !== id; });
        n.parent = parentId; dest.children.push(id);
        moved.push(id);
      });
      if (!moved.length) { undoStack.pop(); return fail("Those items are already in this folder."); }
      record("move", moved, via, { to: parentId });
      return { ok: true, ids: moved };
    }
    function cloneInto(id, parentId) {
      var n = nodes[id];
      var copy = add(parentId, freeName(parentId, n.name), n.type, { text: n.text, size: n.size, zip: n.zip, target: n.target, orig: n.orig });
      if (n.type === "folder") list(id).forEach(function (c) { cloneInto(c.id, copy.id); });
      return copy;
    }
    function copy(ids, parentId, via) {
      var dest = nodes[parentId];
      if (!dest || dest.type !== "folder" || dest.isTrash) return fail("You can't paste things there.");
      ids = ids.filter(function (id) { return nodes[id] && !nodes[id].fixed; });
      for (var i = 0; i < ids.length; i++) if (isInside(parentId, ids[i])) return fail("A folder can't be copied inside itself.");
      if (!ids.length) return fail("Nothing to copy.");
      snapshot();
      var made = ids.map(function (id) { return cloneInto(id, parentId).id; });
      record("copy", made, via, { to: parentId, from: ids });
      return { ok: true, ids: made };
    }
    function doTrash(ids, quiet) {
      ids.forEach(function (id) {
        var n = nodes[id];
        if (!n || n.fixed || inTrash(id)) return;
        n.origin = n.parent;
        n.originPath = path(n.parent);
        nodes[n.parent].children = nodes[n.parent].children.filter(function (c) { return c !== id; });
        n.parent = api.TRASH; nodes[api.TRASH].children.push(id);
      });
    }
    function trash(ids, via) {
      ids = ids.filter(function (id) { return nodes[id] && !nodes[id].fixed && !inTrash(id); });
      if (!ids.length) return fail("Nothing to delete.");
      snapshot();
      doTrash(ids);
      record("trash", ids, via);
      return { ok: true, ids: ids };
    }
    function restore(ids, via) {
      ids = ids.filter(function (id) { return nodes[id] && nodes[id].parent === api.TRASH; });
      if (!ids.length) return fail("Choose something in the Recycle Bin to restore.");
      snapshot();
      ids.forEach(function (id) {
        var n = nodes[id];
        var dest = nodes[n.origin] && !inTrash(n.origin) ? n.origin : (find(n.originPath) || {}).id || find("Desktop").id;
        nodes[api.TRASH].children = nodes[api.TRASH].children.filter(function (c) { return c !== id; });
        n.name = freeName(dest, n.name);
        n.parent = dest; nodes[dest].children.push(id);
        delete n.origin; delete n.originPath;
      });
      record("restore", ids, via);
      return { ok: true, ids: ids };
    }
    function purge(ids, via) {
      ids = ids.filter(function (id) { return nodes[id] && nodes[id].parent === api.TRASH; });
      if (!ids.length) return fail("Nothing to delete.");
      snapshot();
      var names = ids.map(function (id) { return nodes[id].name; });
      ids.forEach(function rm(id) {
        var n = nodes[id]; if (!n) return;
        (n.children || []).slice().forEach(rm);
        if (nodes[n.parent]) nodes[n.parent].children = nodes[n.parent].children.filter(function (c) { return c !== id; });
        delete nodes[id];
      });
      record("purge", [], via, { names: names });
      return { ok: true };
    }
    function emptyTrash(via) { return purge(nodes[api.TRASH].children.slice(), via); }

    function zip(ids, parentId, name, via) {
      ids = ids.filter(function (id) { return nodes[id] && !nodes[id].fixed; });
      if (!ids.length) return fail("Select the files to put in the ZIP folder first.");
      name = (name || baseOf(nodes[ids[0]].name)).trim();
      if (extOf(name) !== "zip") name += ".zip";
      var err = checkName(name); if (err) return fail(err);
      snapshot();
      function pack(id) {
        var n = nodes[id];
        return n.type === "folder" ? { name: n.name, folder: list(id).map(function (c) { return pack(c.id); }) } : { name: n.name, size: n.size, text: n.text };
      }
      var contents = ids.map(pack);
      var total = 0;
      (function sum(arr) { arr.forEach(function (c) { if (c.folder) sum(c.folder); else total += c.size || 1; }); })(contents);
      var n = add(parentId, freeName(parentId, name), "file", { text: "", zip: contents, size: Math.max(1, Math.round(total * 0.62)) });
      record("zip", [n.id], via, { from: ids });
      return { ok: true, node: n };
    }
    function unzip(id, parentId, via) {
      var z = nodes[id];
      if (!z || !z.zip) return fail("That isn't a ZIP folder.");
      snapshot();
      var folder = add(parentId, freeName(parentId, baseOf(z.name)), "folder");
      (function unpack(arr, into) {
        arr.forEach(function (c) {
          if (c.folder) { var f = add(into, c.name, "folder"); unpack(c.folder, f.id); }
          else add(into, c.name, "file", { text: c.text || "", size: c.size });
        });
      })(z.zip, folder.id);
      record("unzip", [folder.id], via, { from: id });
      return { ok: true, node: folder };
    }
    function shortcut(id, parentId, via) {
      var t = nodes[id];
      if (!t) return fail("Choose something to make a shortcut to.");
      snapshot();
      var n = add(parentId, freeName(parentId, t.name + " - Shortcut"), "shortcut", { target: id, size: 1 });
      record("shortcut", [n.id], via, { target: id });
      return { ok: true, node: n };
    }
    function undo(via) {
      if (!undoStack.length) return fail("There's nothing to undo.");
      var s = JSON.parse(undoStack.pop());
      nodes = s.nodes; nextId = s.nextId;
      record("undo", [], via);
      return { ok: true };
    }
    function note(op, ids, via, extra) { return record(op, ids || [], via, extra); }   // for UI events (open, select, etc.)

    function serialize() { return JSON.stringify({ v: 1, nodes: nodes, nextId: nextId, ROOT: api.ROOT, TRASH: api.TRASH, log: api.log.slice(-200) }); }
    function restoreState(json) {
      try {
        var s = JSON.parse(json);
        if (!s || s.v !== 1 || !s.nodes || !s.nodes[s.ROOT] || !s.nodes[s.TRASH]) return false;
        nodes = s.nodes; nextId = s.nextId; api.ROOT = s.ROOT; api.TRASH = s.TRASH; api.log = s.log || [];
        undoStack = [];
        return true;
      } catch (e) { return false; }
    }

    loadSpec(spec || {});
    Object.assign(api, {
      TYPES: TYPES, extOf: extOf, baseOf: baseOf, typeOf: typeOf,
      get: get, list: list, roots: roots, path: path, find: find, search: search, allFiles: allFiles,
      inTrash: inTrash, isInside: isInside, trashList: function () { return list(api.TRASH); },
      mkdir: mkdir, newFile: newFile, rename: rename, move: move, copy: copy, trash: trash, restore: restore,
      purge: purge, emptyTrash: emptyTrash, zip: zip, unzip: unzip, shortcut: shortcut, undo: undo, note: note,
      canUndo: function () { return undoStack.length > 0; },
      resetHistory: function () { api.log = []; undoStack = []; },   // after a mission's setup steps
      serialize: serialize, restoreState: restoreState,
      onChange: function (fn) { listeners.push(fn); }
    });
    return api;
  }

  window.WatfordFS = { create: create, extOf: extOf, baseOf: baseOf };
})();
