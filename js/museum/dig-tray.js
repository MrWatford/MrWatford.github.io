(function () {
  "use strict";
  const { specimens, tools, art } = window.DigCatalog;
  const model = window.DigState;
  const columns = 40, rows = 24, count = columns * rows;
  const width = 900, height = 500;
  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));

  function image(url, ready) {
    const asset = new Image();
    asset.addEventListener("load", ready, { once: true });
    asset.src = url;
    return asset;
  }

  function gridLabel(x, y) {
    return "Grid " + "ABCDE"[clamp(Math.floor(y * 5), 0, 4)] + (clamp(Math.floor(x * 8), 0, 7) + 1);
  }

  function makeFinds(site, run) {
    return site.finds.map(([specimen, x, y, angle, size], index) => {
      const offset = [0, -.08, .07, -.035][(run - 1) % 4];
      const cx = clamp(x + offset * (index % 2 ? 1 : -1), .14, .86);
      const cy = clamp(y + offset, .15, .83);
      return {
        specimen, x: cx, y: cy, angle: angle + offset, size,
        id: site.key + "-" + run + "-" + (index + 1),
        grid: gridLabel(cx, cy),
        number: site.key.slice(0, 3).toUpperCase() + "-" + run + "." + (index + 1)
      };
    });
  }

  function sampleMask(depth, find) {
    let sum = 0, fine = 0, samples = 0;
    const rx = Math.max(1.3, columns * find.size * .34);
    const ry = Math.max(1.3, columns * find.size * .22);
    const cx = find.x * columns, cy = find.y * rows;
    for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(rows, cy + ry); y++) {
      for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(columns, cx + rx); x++) {
        if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 > 1) continue;
        const value = depth[y * columns + x];
        sum += clamp((value - 70) / 112);
        fine += clamp((value - 168) / 70);
        samples++;
      }
    }
    return { exposure: samples ? sum / samples : 0, clean: samples ? fine / samples : 0 };
  }

  function mount(site, onChange) {
    const board = document.getElementById("dig-board");
    const canvas = document.getElementById("dig-surface");
    const cursor = document.getElementById("dig-pointer");
    const hint = document.getElementById("dig-hint");
    const progress = document.getElementById("dig-progress");
    const buttons = document.getElementById("dig-tools");
    const toolInfo = document.getElementById("dig-tool-info");
    const select = document.getElementById("dig-target");
    const replay = document.getElementById("dig-replay");
    const sound = document.getElementById("dig-sound");
    const context = canvas.getContext("2d");
    if (!context) { hint.textContent = "This browser cannot open the excavation canvas. Try the original fossil practice below."; return; }
    const surface = document.createElement("canvas");
    surface.width = width; surface.height = height;
    const layer = surface.getContext("2d");
    const mask = document.createElement("canvas");
    mask.width = columns; mask.height = rows;
    const maskContext = mask.getContext("2d");
    const alpha = maskContext.createImageData(columns, rows);
    const buffer = alpha.data;
    const assetCache = {};
    const particles = [];
    const stored = model.boardState(site.key, count);
    let depth = stored.depth, run = stored.run, finds = makeFinds(site, run);
    let records = model.read().records;
    let tool = "brush", point = { x: finds[0].x, y: finds[0].y };
    let frame = 0, saveTimer = 0, finishTimer = 0, last = 0, lastFeedback = 0, lastSound = 0;
    let activePointer = null, mousePoint, measured, focused = false, metrics = [];
    const fx = window.DigFX;
    const glows = [];
    const milestones = {};
    let visible = true, wasComplete = false;
    const textures = {};
    const soil = image(site.texture, schedule);
    const still = () => document.documentElement.hasAttribute("data-museum-static");
    const visibleImage = (asset) => asset?.complete && asset.naturalWidth;

    function setHint(message) {
      if (hint.textContent !== message) hint.textContent = message;
    }

    function drawTexture(ctx, filter, color) {
      if (!visibleImage(soil)) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        return;
      }
      if (!textures[filter]) {
        const texture = document.createElement("canvas");
        texture.width = width;
        texture.height = height;
        const painter = texture.getContext("2d");
        painter.filter = filter;
        painter.drawImage(soil, 0, 0, width, height);
        textures[filter] = texture;
      }
      ctx.drawImage(textures[filter], 0, 0);
    }
    function sediment(filter, color, opacity) {
      layer.globalCompositeOperation = "source-over";
      layer.clearRect(0, 0, width, height);
      drawTexture(layer, filter, color);
      for (let i = 0;i < count;i++) buffer[i * 4 + 3] = Math.round(opacity(depth[i]) * 255);
      maskContext.putImageData(alpha, 0, 0);
      layer.globalCompositeOperation = "destination-in";
      layer.drawImage(mask, 0, 0, width, height);
      context.drawImage(surface, 0, 0);
    }
    function drawFossils() {
      finds.forEach((find) => {
        if (records[find.id]?.collected) return;
        const fossil = specimens[find.specimen];
        assetCache[find.specimen] ||= image(fossil.image, schedule);
        const asset = assetCache[find.specimen];
        if (!visibleImage(asset)) return;
        const size = width * find.size;
        context.save();
        context.translate(width * find.x, height * find.y);
        context.rotate(find.angle);
        context.shadowColor = "#1c110da0";
        context.shadowBlur = 12;
        context.shadowOffsetY = 4;
        const imageHeight = size * asset.naturalHeight / asset.naturalWidth;
        context.drawImage(asset, -size / 2, -imageHeight / 2, size, imageHeight);
        context.restore();
      });
    }
    function drawGrid() {
      context.save();
      context.strokeStyle = "#f2d6a06b";
      context.fillStyle = "#fff0cb";
      context.lineWidth = 1;
      context.setLineDash([4,7]);
      context.beginPath();
      for (let x = 1; x < 8; x++) { context.moveTo(x * width / 8, 0); context.lineTo(x * width / 8, height); }
      for (let y = 1; y < 5; y++) { context.moveTo(0, y * height / 5); context.lineTo(width, y * height / 5); }
      context.stroke();
      context.font = "bold 13px system-ui";
      for (let x = 0; x < 8; x++) context.fillText(String(x + 1), (x + .5) * width / 8, 19);
      for (let y = 0; y < 5; y++) context.fillText("ABCDE"[y], 12, (y + .5) * height / 5);
      context.restore();
    }
    function drawMagnifier(at) {
      const r = 68, x = clamp(at.x * width, r, width-r), y = clamp(at.y * height, r, height-r);
      layer.globalCompositeOperation = "source-over";
      layer.clearRect(0, 0, width, height);
      layer.drawImage(canvas, 0, 0);
      context.save();
      context.beginPath();
      context.arc(x, y, r, 0, 2 * Math.PI);
      context.clip();
      context.drawImage(surface, x-r/2.1, y-r/2.1, r*2/2.1, r*2/2.1, x-r, y-r, r*2, r*2);
      context.restore();
      context.beginPath();
      context.arc(x, y, r, 0, 2 * Math.PI);
      context.strokeStyle = "#f0bd73";
      context.lineWidth = 5;
      context.stroke();
    }
    function draw(timestamp) {
      frame = 0;
      drawTexture(context, "brightness(.71) saturate(.78)", site.tone);
      drawFossils();
      sediment("brightness(.93) saturate(.81)", site.tone, (v) => clamp((184-v) / 95));
      sediment("brightness(1.17) saturate(1.12)", site.tone, (v) => clamp((82-v) / 82));
      sediment("brightness(1.43) saturate(.67)", site.tone, (v) => clamp((243-v) / 69) * .36);
      drawGrid();
      drawGlows(timestamp);
      const at = mousePoint || (focused ? point : null);
      const target = at ? closest(at, false) : measured;
      if (tool === "measure" && target && target.exposure >= .54) drawRuler(target);
      if (at) {
        if (tool === "lens") drawMagnifier(at);
        context.beginPath();
        context.arc(at.x * width, at.y * height, focused ? 10 : 5, 0, 2 * Math.PI);
        context.strokeStyle = "#ffe5a7";
        context.lineWidth = 2;
        context.stroke();
      }
      drawDust(timestamp);
    }
    function drawGlows(time) {
      const pulse = still() ? .6 : .5 + .5 * Math.sin((time || 0) / 260);
      metrics.forEach((find) => {
        if (find.record?.collected || find.exposure < .55) return;
        const ready = find.exposure >= .70 && find.clean >= .55;
        const rx = width * find.size * .62, ry = height * find.size * .78;
        context.save();
        context.translate(width * find.x, height * find.y);
        context.rotate(find.angle);
        context.shadowColor = ready ? "#ffe9a0" : "#f5c46a";
        context.shadowBlur = ready ? 22 + 10 * pulse : 10 + 6 * pulse;
        context.strokeStyle = ready ? "rgba(255,236,160," + (.55 + .4 * pulse) + ")" : "rgba(245,196,106," + (.25 + .3 * pulse) + ")";
        context.lineWidth = ready ? 3 : 2;
        context.setLineDash(ready ? [] : [7, 6]);
        context.beginPath();
        context.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        context.stroke();
        context.restore();
        if (ready && !still()) {
          context.fillStyle = "rgba(255,248,214," + pulse + ")";
          for (let i = 0; i < 3; i++) {
            const t = (time || 0) / 700 + i * 2.1;
            const sx = width * find.x + Math.cos(t) * rx * .8, sy = height * find.y + Math.sin(t * 1.3) * ry * .7;
            context.beginPath(); context.arc(sx, sy, 2.4, 0, Math.PI * 2); context.fill();
          }
        }
      });
      for (let i = glows.length - 1; i >= 0; i--) {
        const g = glows[i], age = ((time || 0) - g.time) / 900;
        if (age >= 1 || age < 0 || still()) { glows.splice(i, 1); continue; }
        const r = 20 + age * 120;
        const grad = context.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
        grad.addColorStop(0, "rgba(255,240,180," + (.7 * (1 - age)) + ")");
        grad.addColorStop(1, "rgba(255,240,180,0)");
        context.fillStyle = grad;
        context.beginPath(); context.arc(g.x, g.y, r, 0, Math.PI * 2); context.fill();
      }
    }
    function glowAt(find) {
      glows.push({ x: width * find.x, y: height * find.y, time: performance.now() });
    }
    function animating() {
      return visible && !document.hidden && !still() && (glows.length || metrics.some((f) => !f.record?.collected && f.exposure >= .55));
    }
    function milestone(find) {
      const level = find.record?.collected ? 4 : find.exposure >= .70 && find.clean >= .55 ? 3 : find.exposure >= .55 ? 2 : find.exposure >= .18 ? 1 : 0;
      const before = milestones[find.id] || 0;
      if (level <= before) return;
      milestones[find.id] = level;
      if (level === 1) {
        fx.beep("reveal");
        fx.say(board, ["Whoa, something's poking out of the dirt! Easy now, use a gentle tool near it.",
          "I see an edge! Slow down around it so we don't scratch it.",
          "There's something under there! Clear the soil around it, not on top of it."][Object.keys(milestones).length % 3], 4200);
      } else if (level === 2) {
        glowAt(find);
        fx.beep("reveal");
        const fossil = specimens[find.specimen];
        fx.say(board, "Look at that! It's a " + fossil.type.toLowerCase() + ". The glow marks the specimen. Brush or blow off the last dust.", 4800);
      } else if (level === 3) {
        glowAt(find);
        fx.beep("ready");
        fx.toast(board, { kicker: find.grid, title: "Ready to lift!", text: "Grab the collection tool and tap the glowing specimen." }, 3200);
      }
    }
    function drawRuler(find) {
      const x = width * find.x, y = height * find.y + 32, length = width * find.size * .73;
      context.save();
      context.fillStyle = "#f9d183";
      context.fillRect(x-length/2, y, length, 17);
      context.fillStyle = "#322218";
      for (let i = 0; i <= 12; i++) context.fillRect(x-length/2+i*length/12, y, 1.5, i % 3 ? 6 : 11);
      context.font = "bold 12px system-ui";
      context.fillText(specimens[find.specimen].cm + " cm", x-length/2+6, y+35);
      context.restore();
    }
    function burst(find, n, color) {
      if (still()) return;
      const time = performance.now();
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 140;
        particles.push({ x: width * find.x, y: height * find.y, time, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, radius: 1.5 + Math.random() * 2.5, color });
      }
      schedule();
    }
    function drawDust(time) {
      for (let i = particles.length-1; i >= 0; i--) {
        const dot = particles[i], age = (time - dot.time) / 480;
        if (age >= 1 || still()) { particles.splice(i, 1); continue; }
        context.globalAlpha = .7 * (1-age);
        context.fillStyle = dot.color || (dot.light ? "#f3dcae" : site.tone);
        context.beginPath();
        context.arc(dot.x + dot.vx*age, dot.y + dot.vy*age, dot.radius, 0, Math.PI*2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame((time) => {
        if (activePointer !== null && mousePoint) apply(mousePoint, Math.min(.035, (time - (last || time)) / 1000), time);
        last = time;
        draw(time);
        if (activePointer !== null || particles.length || animating()) { frame = 0; schedule(); }
      });
    }

    function refresh() {
      records = model.read().records;
      metrics = finds.map((find) => ({ ...find, ...sampleMask(depth, find), record: records[find.id] }));
      const collected = metrics.filter((find) => find.record?.collected).length;
      const text = collected + " of " + finds.length + " specimens collected";
      if (progress.textContent !== text) progress.textContent = text;
      metrics.forEach((find) => { if (milestones[find.id] === undefined) milestones[find.id] = find.record?.collected ? 4 : find.exposure >= .70 && find.clean >= .55 ? 3 : find.exposure >= .55 ? 2 : find.exposure >= .18 ? 1 : 0; });
      const complete = collected === finds.length;
      if (complete && !wasComplete && refresh.ready) {
        finishTimer = setTimeout(() => {
          fx.beep("finish");
          fx.toast(board, { kicker: site.name, title: "Site cleared!", text: "Every specimen is cataloged. Take them to the preparation lab.", stamp: true }, 4600);
          fx.say(board, "Great dig! Scroll down to the prep lab to clean, measure, and match each one.", 5600);
        }, 2600);
      }
      wasComplete = complete;
      refresh.ready = true;
      return metrics;
    }
    function closest(at, uncollected = true) {
      let best = null, distance = Infinity;
      metrics.forEach((find) => {
        if (uncollected && find.record?.collected) return;
        const r = Math.hypot((at.x-find.x)*1.45, at.y-find.y);
        if (r < distance && r < Math.max(.095, find.size*.72)) { best = find; distance = r; }
      });
      return best;
    }
    function queueSave() {
      if (!saveTimer) saveTimer = setTimeout(save, 360);
    }
    function save() {
      clearTimeout(saveTimer);
      saveTimer = 0;
      model.saveBoard(site.key, run, depth);
    }
    function maxDepth(value, fragile) {
      if (tool === "brush") return value < 78 ? 78 : value >= 174 ? 233 : value;
      if (tool === "trowel") return value < 78 && !fragile ? 78 : value;
      if (tool === "pick") return value >= 65 && !fragile ? 186 : value;
      if (tool === "chisel") return value >= 57 ? 193 : value;
      return value >= 172 ? 255 : value;
    }
    function play(toolName) { fx.scrape(site.sound, toolName); }

    function saveMeasurement(find, collected) {
      const fossil = specimens[find.specimen];
      const known = records[find.id];
      model.setRecord(find.id, {
        site: site.key, specimen: find.specimen, grid: find.grid, number: find.number, exposure: Math.round(find.exposure * 100),
        ...(tool === "measure" ? { measurement: fossil.cm } : {}),
        ...(collected ? { collected: true, labDust: known?.labDust ?? 100 } : {})
      }, run);
      refresh();
      onChange();
      schedule();
    }

    function special(at) {
      const found = closest(at);
      if (tool === "lens") {
        setHint(found?.exposure > .16 ? specimens[found.specimen].clue : "The magnifier shows the sediment and the areas you have uncovered.");
        schedule();
        return;
      }
      if (!found || found.exposure < .55) { setHint("Expose more of the specimen first. Start with loose soil, then clear the compact layer."); if (tool === "collect") fx.say(board, "Nothing to lift there yet. Dig until a specimen glows gold.", 3200); return; }
      if (tool === "measure") {
        measured = found;
        saveMeasurement(found, false);
        setHint("Recorded " + specimens[found.specimen].cm + " cm at " + found.grid + ". This is a simulated measurement.");
        fx.beep("measure");
      } else if (found.exposure >= .70 && found.clean >= .55) {
        saveMeasurement(found, true);
        save();
        setHint(found.number + " collected from " + found.grid + ". It is ready for the preparation lab.");
        fx.flash(board);
        fx.beep("collect");
        burst(found, 26, "#ffe6a6");
        fx.toast(board, { image: specimens[found.specimen].image, kicker: "Cataloged · " + found.grid, title: "Specimen " + found.number, text: specimens[found.specimen].type + ". Bagged, tagged, and off to the prep lab." }, 3600);
        milestone({ ...found, record: { collected: true } });
      } else {
        setHint("Expose and clean more of the specimen. Use the chisel on compact sediment and the air blower on loose dust.");
        fx.beep("nope");
        fx.say(board, "Not yet! If we pull it now it could crack. Clear more dust until the glow turns bright.", 3600);
      }
    }

    function apply(at, seconds, time, discrete = false) {
      if (seconds <= 0) return;
      const radius = tools[tool][2], rate = tools[tool][3];
      if (!radius) return;
      const cx = at.x * columns, cy = at.y * rows;
      const nearby = closest(at);
      const fragile = Boolean(nearby && nearby.exposure > .29);
      let changed = false;
      for (let y=Math.max(0, Math.floor(cy-radius)); y<Math.min(rows,cy+radius); y++) {
        for (let x=Math.max(0, Math.floor(cx-radius)); x<Math.min(columns,cx+radius); x++) {
          const index = y * columns + x;
          const value = depth[index];
          const distance = Math.hypot(x+.5-cx,y+.5-cy);
          if (distance >= radius) continue;
          const capped = maxDepth(value, fragile);
          if (capped <= value) continue;
          const taper = Math.pow(1-distance/radius,.7);
          const add = Math.floor(taper*rate*seconds/(value >= 70 && value <= 170 ? site.hardness : 1));
          if (!add) continue;
          depth[index] = Math.min(capped, value + add);
          changed = true;
        }
      }
      if (!changed && (discrete || time - lastFeedback > 470)) {
        lastFeedback = time;
        const v = depth[clamp(Math.floor(cy),0,rows-1)*columns + clamp(Math.floor(cx),0,columns-1)];
        setHint(v < 58 ? "Loosen the surface with the brush or trowel." :
          v < 170 ? (fragile && tool === "pick" ? "Switch to the precision chisel near this specimen." : "Try the pick or chisel on this compact layer.") :
          v < 243 ? "Brush gently or use the air blower to clear fine dust." : "This patch is clear. Try the measuring or collection tool near the find.");
      }
      if (!changed) return;
      queueSave();
      refresh();
      metrics.forEach(milestone);
      const emerging = closest(at);
      const exposed = Math.round((emerging?.exposure || 0) * 100);
      if (emerging && exposed >= (emerging.record?.exposure || 0) + 23) {
        model.setRecord(emerging.id, {
          site: site.key, specimen: emerging.specimen, grid: emerging.grid, number: emerging.number, exposure: exposed
        }, run);
        refresh();
        onChange();
      }
      if (discrete || time - lastFeedback > 270) {
        lastFeedback = time;
        const find = closest(at);
        if (find && find.exposure > .18) {
          setHint(find.grid + " · " + Math.round(find.exposure*100) + "% exposed · " + Math.round(find.clean*100) + "% dust cleared.");
        } else if (discrete) {
          setHint(gridLabel(at.x, at.y) + " · Sediment removed.");
        }
      }
      play(tool);
      if (!still() && particles.length < 70) {
        const n = tool === "air" ? 4 : tool === "pick" || tool === "chisel" ? 3 : 2;
        for (let i = 0; i < n; i++) particles.push({ x: at.x*width + (Math.random()-.5)*18, y: at.y*height + (Math.random()-.5)*12, time, vx: (Math.random()-.5)*(tool === "air" ? 220 : 110), vy: -14-Math.random()*(tool === "pick" ? 70 : 42), radius: tool === "pick" || tool === "chisel" ? 1.6+Math.random()*3.2 : 1+Math.random()*2.4, light: Math.random() < .4 });
      }
      schedule();
    }

    function locate(event) {
      const bounds = canvas.getBoundingClientRect();
      return { x: clamp((event.clientX-bounds.left)/bounds.width), y: clamp((event.clientY-bounds.top)/bounds.height) };
    }
    function pointer(start) {
      mousePoint = start;
      cursor.hidden = tool === "lens";
      cursor.style.left = canvas.offsetLeft + start.x * canvas.clientWidth + "px";
      cursor.style.top = canvas.offsetTop + start.y * canvas.clientHeight + "px";
      schedule();
    }
    function act(at) {
      point = at;
      if (!tools[tool][2]) special(at);
      else apply(at, .25, performance.now(), true);
      schedule();
    }
    function moveKeyboard(event) {
      const offsets = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0] };
      if (offsets[event.key]) {
        event.preventDefault();
        const [dx,dy] = offsets[event.key];
        point = { x: clamp(point.x+dx/columns), y: clamp(point.y+dy/rows) };
        mousePoint = null;
        setHint(gridLabel(point.x,point.y));
        schedule();
      } else if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) act(point);
      }
    }

    canvas.addEventListener("pointerdown", (event) => {
      if (activePointer !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
      canvas.setPointerCapture(event.pointerId);
      activePointer = event.pointerId;
      pointer(locate(event));
      act(mousePoint);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (activePointer !== null && event.pointerId !== activePointer) return;
      const previous = mousePoint;
      pointer(locate(event));
      if (activePointer === null || !previous) return;
      if (!tools[tool][2]) return;
      const steps = Math.min(10, Math.ceil(Math.hypot((mousePoint.x-previous.x)*columns,(mousePoint.y-previous.y)*rows)/1.9));
      const time = performance.now();
      for (let i=1;i<=steps;i++) apply({
        x: previous.x+(mousePoint.x-previous.x)*i/steps,
        y: previous.y+(mousePoint.y-previous.y)*i/steps
      }, .10, time);
    });
    function endPointer(event) {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      if (event.pointerType !== "mouse") {
        mousePoint = null;
        cursor.hidden = true;
      }
      save();
      schedule();
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("lostpointercapture", endPointer);
    canvas.addEventListener("pointerleave", () => {
      if (activePointer !== null) return;
      mousePoint = null;
      cursor.hidden = true;
      schedule();
    });
    canvas.addEventListener("keydown", moveKeyboard);
    canvas.addEventListener("focus", () => { focused = true; schedule(); });
    canvas.addEventListener("blur", () => { focused = false; schedule(); });

    function populateSurvey() {
      select.replaceChildren(...finds.map((find, index) => new Option("Survey " + (index+1) + " · " + find.grid, index)));
      point = {x: finds[0].x, y: finds[0].y};
    }
    select.addEventListener("change", () => {
      const find = finds[Number(select.value)];
      point = { x: find.x, y: find.y };
      mousePoint = null;
      setHint("Survey marker at " + find.grid + ".");
      schedule();
    });
    document.getElementById("dig-work-patch").addEventListener("click", () => {
      const find = finds[Number(select.value)];
      act({ x: find.x, y: find.y });
    });
    function showFreshTray(storedBoard) {
      clearTimeout(saveTimer);
      clearTimeout(finishTimer);
      saveTimer = 0;
      run = storedBoard.run;
      depth = storedBoard.depth;
      measured = null;
      activePointer = null;
      mousePoint = null;
      cursor.hidden = true;
      glows.length = 0;
      particles.length = 0;
      Object.keys(milestones).forEach((id) => delete milestones[id]);
      finds = makeFinds(site, run);
      populateSurvey();
      buttons.querySelector('[data-tool="brush"]').click();
      refresh();
      onChange();
      schedule();
      setHint("A fresh tray is ready. Your cataloged specimens are still in the journal.");
    }
    if (model.restartBoard) {
      replay.hidden = false;
      replay.addEventListener("click", () => {
        if (!window.confirm("Start a fresh tray at " + site.name + "? Specimens you’ve already collected will stay in your journal.")) return;
        const nextRun = model.restartBoard(site.key);
        if (nextRun > run) showFreshTray(model.boardState(site.key, count));
      });
      function syncTray() {
        const current = model.boardState(site.key, count);
        if (current.run > run) showFreshTray(current);
      }
      window.addEventListener("storage", (event) => {
        if (event.key === window.MuseumProgress.digStorageKey) syncTray();
      });
      window.addEventListener("pageshow", syncTray);
    }

    const supported = Boolean(window.AudioContext);
    sound.hidden = !supported;
    const paintSound = () => { const on = fx.soundOn(); sound.setAttribute("aria-pressed", String(on)); sound.textContent = on ? "🔊 Sound on" : "🔇 Sound off"; };
    paintSound();
    document.addEventListener("dig-sound", paintSound);
    sound.addEventListener("click", () => {
      fx.setSound(!fx.soundOn());
      if (fx.soundOn()) fx.beep("reveal");
    });
    Object.entries(tools).forEach(([id,[label, description]]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.tool = id;
      button.setAttribute("aria-pressed", String(id === tool));
      const icon = new Image();
      icon.src = art + "tool-" + id + ".png";
      icon.alt = "";
      button.append(icon, document.createTextNode(label));
      buttons.append(button);
      button.addEventListener("click", () => {
        tool = id;
        button.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        toolInfo.textContent = description;
        cursor.src = art + "tool-" + id + ".png";
        setHint("Selected " + label.toLowerCase() + ".");
        schedule();
      });
    });
    cursor.src = art + "tool-brush.png";
    toolInfo.textContent = tools.brush[1];
    board.style.setProperty("--dig-soil", site.tone);
    populateSurvey();
    refresh();
    window.addEventListener("pagehide", () => { if (saveTimer) save(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; if (visible) schedule(); }).observe(canvas);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });
    schedule();
    setTimeout(() => {
      const anyRecord = Object.values(model.read().records).length;
      fx.say(board, anyRecord ? "Welcome back to " + site.name + "! Pick a tool and keep digging." :
        "Welcome to " + site.name + "! Start with the brush or trowel, then switch tools when the dirt gets hard.", 5200);
    }, 700);
    /* test hook: window.__dig.work(x, y, tool, seconds) digs without animation frames */
    window.__dig = {
      site: site.key,
      finds: () => refresh().map((f) => ({ id: f.id, specimen: f.specimen, x: f.x, y: f.y, exposure: f.exposure, clean: f.clean, collected: Boolean(f.record?.collected) })),
      setTool(id) { buttons.querySelector('[data-tool="' + id + '"]')?.click(); return tool; },
      work(x, y, id, seconds) { if (id) this.setTool(id); apply({ x, y }, seconds || .5, performance.now() + Math.random() * 1000, true); return refresh().map((f) => [f.exposure, f.clean]); },
      act(x, y, id) { if (id) this.setTool(id); act({ x, y }); return refresh().map((f) => Boolean(f.record?.collected)); },
      draw(t) { draw(t || performance.now()); }
    };
  }

  window.DigTray = { mount };
})();
