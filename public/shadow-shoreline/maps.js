// Coordinates, reference elevations and worksheet values come from the
// Phase 7 research package. The first map visit creates one shared renderer.
export function initializeMaps({
  gWater: gCrossings,
  gmodel: corridorData,
  fin: finance,
  roadMesh,
  roadPhoto,
  tides: tideData,
  shoal,
  front,
  profiles: study,
  shots,
  data,
  heights,
  maps: images,
  centers,
  windows: scenes,
  record,
  pastHeight,
  papers,
}) {
  const staged = new Map();
  function stageImage(img, src) {
    staged.set(img, src);
  }
  function displayImage(img) {
    if (!staged.has(img)) return;
    img.onerror = () => {
      document.getElementById("mapWait").textContent =
        "An image could not load. Refresh to try again.";
    };
    img.src = staged.get(img);
    staged.delete(img);
  }
  function loadImages(key) {
    if (key === "adapt") return;
    if (key === "highway") {
      [planImg[13], planImg[14], gAerial].forEach(displayImage);
    } else if (key === "historic") {
      [...planImg.slice(8, 12), ...zoomArchive, ...papersLoaded].forEach(displayImage);
    } else if (key === "recent") {
      [...planImg.slice(0, 8), ...zoomPhotos.flat()].forEach(displayImage);
    } else {
      [planImg[11], planImg[12], ...zoomArchive, ...zoomPhotos[6]].forEach(displayImage);
    }
  }
  const $ = (id) => document.getElementById(id),
    canvas = $("map"),
    plot = $("plot"),
    overlay = $("overlay"),
    pins = $("pins");
  const coords = data.sites,
    colors = ["#ffc747", "#59ffff"],
    visible = [true, true],
    planImg = images.map((src) => {
      let im = new Image();
      stageImage(im, src);
      im.onload = () => {
        detail();
        paint();
      };
      return im;
    });
  const grids = [heights, pastHeight, shoal, roadMesh].map(
    (src) => new Int16Array(Uint8Array.from(atob(src), (c) => c.charCodeAt(0)).buffer),
  );
  let corridor = false,
    future = false,
    profiling = true,
    archive = true,
    edition = 0,
    era = 0,
    period = 0,
    uncertainty = false;
  let h, x0, n0, W, D, gx, gz;
  function bounds() {
    if (corridor) {
      h = grids[3];
      x0 = 543150;
      n0 = 4177575;
      W = 2700;
      D = 5250;
      gx = 180;
      gz = 350;
      return;
    }
    h = grids[future ? 2 : +archive];
    W = archive ? 3450 : 5700;
    D = archive ? 6000 : 9600;
    x0 = archive ? 543225 : 542850;
    n0 = archive ? 4178700 : 4177800;
    gx = W / 15;
    gz = D / 15;
  }
  bounds();
  let idx = 1,
    mode = 0,
    topdown = false,
    az = -1.12,
    el = 0.59,
    zoom = 1,
    ex = 6,
    w = 0,
    H = 0,
    s = 1,
    renderer,
    scene,
    cam,
    block,
    tex = [],
    focus = [0, 0],
    lastRender = 0;
  const zoomPhotos = shots.map((row) =>
    row.map((src) => {
      let im = new Image();
      stageImage(im, src);
      im.onload = () => detail();
      return im;
    }),
  );
  const order = [2012, 2014, 2016, 2018, 2020, 2022, 2024];
  let split = true,
    frame = 6,
    base = 0,
    timer = null;
  const stamp = (f) => data.dates[f];
  const play = $("play");
  function pause() {
    clearTimeout(timer);
    timer = null;
    play.setAttribute("aria-pressed", false);
    play.setAttribute("aria-label", "Play aerial timeline");
  }
  function selectYear(k) {
    frame = k;
    $("right").value = String(k);
    document.querySelector("aside").classList.toggle("single", base === frame);
    $("hint").textContent = base === frame ? "Same photo" : "Drag to compare";
    $("ref").value = String(base);
    for (let i = 0; i < 7; i++) {
      const b = $("timeline").children[i];
      b.setAttribute("aria-pressed", i === frame);
      b.classList.toggle("past", i < frame);
    }
    $("when").textContent = stamp(frame).slice(3);
    $("timeline").style.setProperty("--progress", frame / 6);
    $("backdrop").textContent = "Fixed terrain · " + order[frame] + " aerial imagery";
    mode = 0;
    $("air").setAttribute("aria-pressed", true);
    $("rel").setAttribute("aria-pressed", false);
    detail();
    paint();
  }
  function switchMode(v) {
    split = v;
    document.querySelector("aside").classList.toggle("split", v);
    $("photoTab").setAttribute("aria-pressed", v);
    $("lineTab").setAttribute("aria-pressed", !v);
    detail();
    paint();
  }
  function playFrom(k) {
    selectYear(k);
    if (k === 6) {
      pause();
      return;
    }
    play.setAttribute("aria-label", "Pause aerial timeline");
    play.setAttribute("aria-pressed", true);
    timer = setTimeout(() => playFrom(k + 1), 1800);
  }
  for (let i = 0; i < 7; i++) {
    const b = document.createElement("button");
    b.className = "year";
    b.innerHTML = "<span>" + order[i] + "</span>";
    b.title = stamp(i);
    b.onclick = () => {
      pause();
      selectYear(i);
    };
    $("timeline").append(b);
    for (const id of ["ref", "right"]) $(id).add(new Option(order[i], String(i)));
  }
  play.onclick = () => {
    if (timer) pause();
    else playFrom(frame === 6 ? 0 : frame);
  };
  $("swipe").oninput = () => {
    pause();
    detail();
  };
  $("ref").onchange = (e) => {
    pause();
    base = +e.target.value;
    selectYear(frame);
  };
  $("right").onchange = (e) => {
    pause();
    selectYear(+e.target.value);
  };
  $("photoTab").onclick = () => switchMode(true);
  $("lineTab").onclick = () => switchMode(false);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") pause();
  });
  document.querySelectorAll("[data-doc]").forEach((b) => b.addEventListener("click", pause));

  function world(E, N) {
    return [E - x0, n0 - N];
  }
  function height(x, z) {
    let a = Math.min(gx - 0.0001, Math.max(0, (x + W / 2) / 15)),
      b = Math.min(gz - 0.0001, Math.max(0, (z + D / 2) / 15));
    let i = Math.floor(a) + (gx + 1) * Math.floor(b),
      u = a % 1,
      v = b % 1;
    return (
      ((1 - v) * (h[i] * (1 - u) + h[i + 1] * u) +
        v * (h[i + gx + 1] * (1 - u) + h[i + gx + 2] * u)) *
      0.01
    );
  }
  let fullMesh,
    dragMesh,
    drawnKey = "";
  function init() {
    drawnKey = "";
    const T = window.THREE;
    if (scene) {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      fullMesh.dispose();
      dragMesh.dispose();
      tex.forEach((t) => t.dispose());
    }
    if (!renderer)
      renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 60000);
    const plane = new T.PlaneGeometry(W, D, gx, gz);
    plane.rotateX(-Math.PI / 2);
    let pos = plane.attributes.position;
    for (let i = 0; i < h.length; i++) pos.setY(i, h[i] / 100);
    fullMesh = plane;
    dragMesh = new T.PlaneGeometry(W, D, Math.ceil(gx / 4), Math.ceil(gz / 4));
    dragMesh.rotateX(-Math.PI / 2);
    const dp = dragMesh.attributes.position;
    for (let i = 0; i < dp.count; i++) dp.setY(i, height(dp.getX(i), dp.getZ(i)));
    tex = planImg.map((img) => {
      const t = new T.Texture(img);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      return t;
    });
    block = new T.Mesh(plane, new T.MeshBasicMaterial({ map: tex[0] }));
    scene.add(block);
    const corners = [0, gx, h.length - 1, h.length - gx - 1, 0],
      step = [1, gx + 1, -1, -gx - 1];
    for (let k = 0; k < 4; k++) {
      let v = [],
        c = [],
        faces = [];
      const levels = [0, 0.07, 0.18, 0.45, 0.8, 1],
        layers = ["#926e45", "#b0966e", "#826d55", "#6c5b4b", "#594c41", "#493f36"],
        blue = ["#32697b", "#2b5c6a", "#255461", "#1c4253", "#173a4a", "#112f40"];
      for (let j = corners[k]; ; j += step[k]) {
        const a = pos.getX(j),
          b = pos.getZ(j),
          m = pos.getY(j),
          start = v.length / 3;
        for (let r = 0; r < levels.length; r++) {
          const wave = 1.4 * Math.sin((a + b) * 0.006 + r) + 0.6 * Math.sin((a + b) * 0.026);
          v.push(a, m - (m + 100) * levels[r] + (r > 0 && r < 5 ? wave : 0), b);
          const tint = new T.Color(layers[r]).lerp(
            new T.Color(blue[r]),
            Math.min(1, Math.max(0, (3 - m) * 0.5)),
          );
          tint.multiplyScalar((k === 3 ? 0.91 : 0.74) * (1 + 0.06 * Math.sin(j * 13)));
          c.push(tint.r, tint.g, tint.b);
          if (start && r > 0) {
            const p = start + r;
            faces.push(p, p - 6, p - 7, p - 7, p - 1, p);
          }
        }
        if (j === corners[k + 1]) break;
      }
      let wall = new T.BufferGeometry();
      wall.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      wall.setAttribute("color", new T.Float32BufferAttribute(c, 3));
      wall.setIndex(faces);
      block.add(
        new T.Mesh(wall, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })),
      );
    }
  }
  function fit() {
    const A = Math.abs(Math.cos(az)),
      B = Math.abs(Math.sin(az)),
      a = W * A + D * B,
      b = (W * B + D * A) * Math.sin(el) + 215 * ex * Math.cos(el);
    s = Math.min((w - 26) / a, (H - 28) / b) * zoom;
    if (topdown) s = Math.min((w - 26) / W, (H - 16) / D) * zoom;
    const u = corridor
        ? world(activeRoad()[3], activeRoad()[1])
        : world(coords[idx].E, coords[idx].N),
      t = Math.min(1, Math.max(0, (zoom - 1) * 0.9));
    focus = u.map((v) => v * t);
  }
  function project(E, N, zWater) {
    const [xx, zz] = world(E, N),
      x = xx - focus[0],
      z = zz - focus[1];
    if (topdown) return [w / 2 + x * s, H / 2 + z * s];
    return [
      w / 2 + (x * Math.cos(az) - z * Math.sin(az)) * s,
      H / 2 +
        ((x * Math.sin(az) + z * Math.cos(az)) * Math.sin(el) -
          (zWater ?? height(xx, zz)) * ex * Math.cos(el)) *
          s,
    ];
  }
  function paths(lines, point, sw) {
    let str = "";
    for (let j = 0; j < 2; j++) {
      if (!visible[j] || !lines[j].length) continue;
      const d = lines[j]
        .map(
          (l) =>
            "M" +
            l
              .map((pt) =>
                point(...pt)
                  .map((n) => n.toFixed(2))
                  .join(","),
              )
              .join("L"),
        )
        .join("");
      str +=
        '<path d="' +
        d +
        '" stroke="#122b39" opacity=".75" stroke-width="' +
        (sw + 1.4) +
        '"/><path d="' +
        d +
        '" stroke="' +
        colors[j] +
        '" stroke-width="' +
        sw +
        '"/>';
    }
    return str;
  }
  function draw() {
    if (!w || !H) return;
    fit();
    const surface = corridor
      ? roadRelief
        ? 14
        : 13
      : future
        ? seaRelief
          ? 12
          : 11
        : profiling
          ? reliefOn
            ? 12
            : 11
          : archive
            ? 8 + edition
            : mode
              ? 7
              : frame;
    if (renderer) {
      let t = tex[surface];
      if (!t.image.naturalWidth) return;
      if (!t.userData.ready) {
        t.needsUpdate = true;
        t.userData.ready = true;
      }
      const prev = block.material.map;
      if (prev !== t && prev.userData.ready) {
        prev.dispose();
        prev.userData.ready = false;
      }
      block.material.map = t;
      block.scale.y = ex;
      if (future) setSeaSurface();
      const a = topdown ? 0 : az,
        e = topdown ? Math.PI / 2 - 0.00001 : el;
      cam.left = -w / (2 * s);
      cam.right = -cam.left;
      cam.top = H / (2 * s);
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
      cam.position.set(
        focus[0] + Math.sin(a) * Math.cos(e) * 20000,
        Math.sin(e) * 20000,
        focus[1] + Math.cos(a) * Math.cos(e) * 20000,
      );
      cam.lookAt(focus[0], 0, focus[1]);
      const key = [
        w,
        H,
        az,
        el,
        topdown,
        zoom,
        ex,
        mode,
        frame,
        surface,
        future ? seaLevel() : -1,
        ...focus,
        moving,
      ].join("/");
      if (key !== drawnKey) {
        block.geometry = moving ? dragMesh : fullMesh;
        renderer.render(scene, cam);
        drawnKey = key;
      }
    } else {
      const img = planImg[surface];
      if (!img.naturalWidth) return;
      let ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, w, H);
      ctx.drawImage(img, ...project(x0 - W / 2, n0 + D / 2), W * s, D * s);
    }
    const compass = topdown
      ? 0
      : (Math.atan2(Math.sin(az), Math.cos(az) * Math.sin(el)) * 180) / Math.PI;
    $("north").setAttribute("transform", "rotate(" + compass + ")");
    const R = window.innerWidth <= 710 ? 23 : 30;
    $("N").style.marginLeft = R * Math.sin((compass * Math.PI) / 180) + "px";
    $("N").style.marginTop = -R * Math.cos((compass * Math.PI) / 180) + "px";
    const length = s > 0.15 ? 500 : 1000;
    document.querySelector(".scale div").style.width = s * length + "px";
    document.querySelector(".scale span").textContent = length === 500 ? "500 m" : "1 km";
    if (corridor) {
      overlay.innerHTML = roadOverlay();
      return;
    }
    if (moving) overlay.innerHTML = "";
    else if (future) overlay.innerHTML = seaOverlay();
    else if (profiling) overlay.innerHTML = sectionOverlay();
    else if (archive) overlay.innerHTML = archiveOverlay();
    else if (split) overlay.innerHTML = "";
    else overlay.innerHTML = paths(data.lines, project, Math.min(2, 1.15 + s * 1.1));
    coords.forEach((site, i) => {
      const [px, py] = project(site.E, site.N),
        b = pins.children[i];
      const lab = b.querySelector("strong"),
        mw = 72;
      const side = topdown || py < 93;
      b.classList.toggle("side", side);
      b.classList.toggle("westLabel", side && px > w - 156);
      lab.style.marginLeft = side ? "0" : (Math.min(w - mw, Math.max(mw, px)) - px) * 2 + "px";
      b.style.left = px + "px";
      b.style.top = py + "px";
      b.hidden = px < 0 || py < 0 || px > w || py > H;
      b.style.display = b.hidden ? "none" : "grid";
    });
  }
  function paint() {
    if (!lastRender)
      lastRender = requestAnimationFrame(() => {
        lastRender = 0;
        draw();
      });
  }
  function resize() {
    if (document.body.classList.contains("adaptation")) return;
    w = plot.clientWidth;
    H = plot.clientHeight;
    drawnKey = "";
    if (renderer) {
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, H, false);
    } else {
      canvas.width = w;
      canvas.height = H;
    }
    paint();
  }
  const num = (i) => String(i).padStart(2, "0");
  function detail() {
    if (corridor) return roadDetail();
    if (future) return seaDetail();
    if (profiling) return drawCloseup();
    if (archive) return renderZoom();
    const item = coords[idx],
      im = zoomPhotos[frame][idx],
      photo = $("photo"),
      ctx = photo.getContext("2d");
    const span = 220,
      tall = (span * photo.clientHeight) / photo.clientWidth;
    if (!im.naturalWidth || !tall) return;
    const E = item.E - span / 2,
      N = item.N + tall / 2;
    ctx.drawImage(im, 0, 150 - tall, 440, 2 * tall, 0, 0, 660, 330);
    $("lateDate").textContent = stamp(frame);
    $("photo").setAttribute(
      "aria-label",
      item.name +
        ", north up. " +
        (split ? stamp(base) + " on the left and " : "") +
        stamp(frame) +
        (split ? " on the right." : " with selected lidar contours."),
    );
    if (split) {
      if (base === frame) {
        $("detail").innerHTML = "";
        $("lateDate").style.visibility = "visible";
        $("photo").setAttribute(
          "aria-label",
          item.name + ", north up. Both photos show " + stamp(frame),
        );
        return;
      }
      const earlier = zoomPhotos[base][idx];
      if (!earlier.naturalWidth) return;
      const ratio = +$("swipe").value;
      $("earlyDate").textContent = stamp(base);
      $("earlyDate").style.visibility = ratio < 34 ? "hidden" : "visible";
      $("lateDate").style.visibility = ratio > 66 ? "hidden" : "visible";
      $("divider").style.left = ratio + "%";
      $("swipe").setAttribute(
        "aria-valuetext",
        ratio + " percent " + order[base] + ", " + (100 - ratio) + " percent " + order[frame],
      );
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, ratio * 6.6, 330);
      ctx.clip();
      ctx.drawImage(earlier, 0, 150 - tall, 440, 2 * tall, 0, 0, 660, 330);
      ctx.restore();
      $("detail").innerHTML = "";
      return;
    }
    $("lateDate").style.visibility = "visible";
    ctx.fillStyle = "rgba(7,22,37,.22)";
    const offset = 165 - (25 * 330) / tall;
    ctx.fillRect(0, 0, 660, offset);
    ctx.fillRect(0, 330 - offset, 660, offset);
    ctx.strokeStyle = "rgba(255,255,255,.64)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    [offset, 330 - offset].forEach((y) => {
      ctx.moveTo(0, y);
      ctx.lineTo(660, y);
    });
    ctx.stroke();
    $("detail").setAttribute("viewBox", "0 0 " + span + " " + tall);
    $("detail").innerHTML =
      paths(item.lines, (e, n) => [e - E, N - n], 1.65) +
      '<path d="M173 ' +
      (tall - 10) +
      'h25m0-2v4m-25-4v4" stroke="black" stroke-width="3"/><path d="M173 ' +
      (tall - 10) +
      'h25m0-2v4m-25-4v4" stroke="white" stroke-width="1"/><text x="185" y="' +
      (tall - 16) +
      '" text-anchor="middle" stroke="#112c43" fill="white" stroke-width="2" paint-order="stroke" font-size="8" font-family="Plex">25 m</text>';
  }
  function select(i) {
    idx = (i + coords.length) % coords.length;
    if (corridor) {
      showRoad();
      return;
    }
    if (future) {
      showSea();
      return;
    }
    if (profiling) {
      updateProfiles();
      return;
    }
    if (archive) {
      renderHistory();
      return;
    }
    const st = coords[idx],
      m = Math.round(Math.abs(st.d)),
      sign = st.d > 0 ? "inland" : "seaward";
    $("name").textContent = st.name;
    $("count").textContent = num(idx + 1) + " / 07";
    $("last").disabled = idx === 6;
    $("last").innerHTML = idx === 6 ? "2016 · withheld" : "<i></i>2016 · USGS";
    $("last").setAttribute("aria-pressed", idx !== 6 && visible[1]);
    $("metric").innerHTML = idx === 6 ? "Shift withheld" : "<b>≈ " + m + " m</b> " + sign;
    $("metric").style.color = idx === 6 ? "#596477" : st.d > 0 ? "var(--rust)" : "var(--green)";
    $("metric").innerHTML += "<small>2010 – 2016</small>";
    $("explain").textContent =
      idx === 6
        ? "None of the 50 later crossings passed the ground check. Most nearby laser points were classified as water."
        : idx === 5
          ? "This small shift can reverse when the reference height changes."
          : idx === 2
            ? "We compared 49 pairs. Changing the reference height left too few pairs to check this result."
            : "The shift comes from " +
              st.pairs +
              " pairs of elevation profiles. The photo dates do not change this measurement.";
    for (const set of [pins, $("rows")])
      Array.from(set.children).forEach((node, j) => node.setAttribute("aria-pressed", j === idx));
    detail();
    paint();
  }
  coords.forEach((st, i) => {
    let b = document.createElement("button");
    b.className = "pin";
    b.setAttribute("aria-label", "Near " + st.name);
    b.innerHTML = "<i></i><strong>" + st.name + "</strong>";
    b.onclick = () => select(i);
    pins.append(b);
    b = document.createElement("button");
    b.className = "row";
    const d = st.d,
      dir = d > 0 ? "inland" : "seaward",
      q = (Math.abs(d) / 30) * 50;
    b.setAttribute("aria-label", st.name + ", about " + Math.round(Math.abs(d)) + " meters " + dir);
    b.innerHTML =
      "<span>" +
      st.name.replace(" Street", " St").replace(" Boulevard", " Blvd") +
      '</span><span class="lane"><i class="' +
      (d < 0 ? "west" : "") +
      '" style="width:' +
      q +
      "%;" +
      (d < 0 ? "right" : "left") +
      ':50%"></i></span><em>' +
      Math.round(Math.abs(d)) +
      "</em>";
    if (i === 6) {
      b.innerHTML = '<span>Sloat Blvd</span><span class="nodata">Withheld</span>';
      b.setAttribute("aria-label", "Sloat Boulevard. Shift withheld");
    }
    b.onclick = () => select(i);
    $("rows").append(b);
  });
  let moving = false;
  function view(a) {
    topdown = a;
    $("plan").setAttribute("aria-pressed", a);
    $("plan").textContent = a && renderer ? "3D view" : "Top view";
    paint();
  }
  function zoomBy(q) {
    zoom = Math.max(0.74, Math.min(6, q * zoom));
    paint();
  }
  function reset() {
    zoom = 1;
    az = corridor ? -1.38 : profiling || future ? -1.36 : -1.12;
    el = corridor ? 0.54 : profiling || future ? 0.53 : 0.59;
    ex = 6;
    $("ex").selectedIndex = 2;
    view(!renderer);
  }
  $("plan").onclick = () => view(!topdown);
  $("turn").onclick = () => {
    az -= 0.36;
    view(false);
  };
  $("reset").onclick = reset;
  $("out").onclick = () => zoomBy(1 / 1.4);
  $("in").onclick = () => zoomBy(1.4);
  $("prev").onclick = () => select(idx - 1);
  $("next").onclick = () => select(idx + 1);
  $("ex").onchange = (e) => {
    ex = parseInt(e.target.value);
    view(false);
  };
  ["air", "rel"].forEach(
    (id, i) =>
      ($(id).onclick = () => {
        pause();
        mode = i;
        $("backdrop").textContent = i
          ? "NOAA terrain · NAVD88"
          : "Fixed terrain · " + order[frame] + " aerial imagery";
        $("air").setAttribute("aria-pressed", !i);
        $("rel").setAttribute("aria-pressed", i === 1);
        paint();
      }),
  );
  ["first", "last"].forEach(
    (id, i) =>
      ($(id).onclick = () => {
        visible[i] = !visible[i];
        $(id).setAttribute("aria-pressed", visible[i]);
        detail();
        paint();
      }),
  );

  const pointers = new Map();
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  canvas.onpointermove = (e) => {
    const pos = pointers.get(e.pointerId);
    if (!pos) return;
    const next = [e.clientX, e.clientY];
    pointers.set(e.pointerId, next);
    if (pointers.size > 1) {
      const other = Array.from(pointers.values()).find((v) => v !== next);
      const gap = (t) => Math.hypot(t[0] - other[0], t[1] - other[1]);
      zoomBy(gap(next) / Math.max(2, gap(pos)));
    } else if (renderer) {
      az -= (next[0] - pos[0]) * 0.008;
      el = Math.max(0.24, Math.min(1.5, el + (next[1] - pos[1]) * 0.006));
      view(false);
    }
    moving = true;
    paint();
  };
  canvas.onpointercancel =
    canvas.onpointerup =
    canvas.onlostpointercapture =
      (e) => {
        pointers.delete(e.pointerId);
        moving = false;
        paint();
      };
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey || window.innerWidth < 910) return;
      e.preventDefault();
      zoomBy(Math.exp(-Math.min(100, Math.max(-100, e.deltaY)) * 0.0019));
    },
    { passive: false },
  );
  canvas.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key) && renderer) {
      az += e.key === "ArrowRight" ? 0.18 : e.key === "ArrowLeft" ? -0.18 : 0;
      el = Math.min(
        1.49,
        Math.max(0.24, el + (e.key === "ArrowUp" ? 0.1 : e.key === "ArrowDown" ? -0.1 : 0)),
      );
      view(false);
    } else if (e.key === "+" || e.key === "=") zoomBy(1.25);
    else if (e.key === "-") zoomBy(0.8);
    else if (e.key === "Home") reset();
    else return;
    e.preventDefault();
  };
  const zoomArchive = scenes.map((src) => {
    const im = new Image();
    im.onload = () => detail();
    stageImage(im, src);
    return im;
  });
  const labels = ["1899", "1915", "1947", "2024"];
  let linesShown = [true, true];
  const gold = "#ffc747",
    cyan = "#52eeff";
  const gr = (key) => record.sites[key];
  const at = (key) => gr(key).pairs[era * 3 + period];
  const spanText = (item, p) => item.years[p.a] + "–" + item.years[p.b];
  const shortName = (name) => name.replace(" Street", " St").replace(" Boulevard", " Blvd");
  const signWord = (d) => (d > 0 ? "inland" : d < 0 ? "seaward" : "apart");
  const measure = (d) => Math.round(Math.abs(d)) + " m " + signWord(d);
  function layerPath(list, point) {
    return list
      .filter((l) => l.length > 1)
      .map(
        (l) =>
          "M" +
          l
            .map((pt) =>
              point(...pt)
                .map((n) => n.toFixed(2))
                .join(","),
            )
            .join("L"),
      )
      .join("");
  }
  function twoLayers(a, b, point, width, spread) {
    let under = "",
      over = "";
    [a, b].forEach((lines, i) => {
      if (!linesShown[i] || !lines.length) return;
      const d = layerPath(lines, point),
        col = i ? cyan : gold;
      if (spread)
        under +=
          '<path d="' +
          d +
          '" stroke="' +
          col +
          '" opacity=".39" stroke-width="' +
          spread[i] +
          '"/>';
      over +=
        '<path d="' +
        d +
        '" stroke="#172c37" opacity=".95" stroke-width="' +
        (width + 1.35) +
        '"/><path d="' +
        d +
        '" stroke="' +
        col +
        '" stroke-width="' +
        width +
        '"/>';
    });
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + under + over + "</g>";
  }
  function archiveOverlay() {
    const p = at(idx);
    return twoLayers(record.lines[p.a], record.lines[p.b], project, Math.min(3, 1.85 + s * 1.35));
  }
  function renderZoom() {
    const site = coords[idx],
      item = gr(idx),
      p = at(idx),
      im = zoomArchive[idx],
      photo = $("photo");
    const ctx = photo.getContext("2d"),
      tall = (220 * photo.clientHeight) / photo.clientWidth;
    if (!tall || !isFinite(tall) || !im.naturalWidth) return;
    ctx.drawImage(im, 0, 150 - tall, 440, 2 * tall, 0, 0, 660, 330);
    ctx.fillStyle = "rgba(10,28,43,.33)";
    const d = 165 - (25 * 330) / tall;
    ctx.fillRect(0, 0, 660, d);
    ctx.fillRect(0, 330 - d, 660, d);
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.beginPath();
    for (const y of [d, 330 - d]) {
      ctx.moveTo(0, y);
      ctx.lineTo(660, y);
    }
    ctx.stroke();
    ctx.restore();
    const local = (e, n) => [e - centers[idx] + 110, tall / 2 + site.N - n];
    const graphic = $("detail");
    graphic.setAttribute("viewBox", "0 0 220 " + tall);
    const textY = tall - 14,
      barY = tall - 8;
    const margin = uncertainty && !era ? [p.a === 2 ? 35.6 : 27.8, p.b === 2 ? 35.6 : 27.8] : null;
    graphic.innerHTML =
      twoLayers(item.lines[p.a], item.lines[p.b], local, 1.8, margin) +
      '<g stroke="#183443" fill="none"><path d="M179 ' +
      barY +
      'h25m0-2v4m-25-4v4" stroke-width="3"/><path d="M179 ' +
      barY +
      'h25m0-2v4m-25-4v4" stroke="white" stroke-width="1"/><text x="191" y="' +
      textY +
      '" text-anchor="middle" fill="white" stroke-width="2" paint-order="stroke" font-size="8" font-family="Plex">25 m</text></g>';
    photo.setAttribute(
      "aria-label",
      site.name +
        ", north up. On the 2024 photo, " +
        [p.a, p.b]
          .map(
            (i, j) =>
              item.years[i] +
              (item.counts[i] < 35
                ? " unavailable"
                : linesShown[j]
                  ? j
                    ? " in cyan"
                    : " in gold"
                  : " hidden"),
          )
          .join(", "),
    );
  }
  const previousRows = Array.from($("rows").children).map((b) => [
    b.innerHTML,
    b.getAttribute("aria-label"),
  ]);
  const noteMap = "Stripes mark differences close to map error.";
  function renderHistory() {
    const item = gr(idx),
      p = at(idx);
    $("name").textContent = coords[idx].name;
    $("count").textContent = num(idx + 1) + " / 07";
    $("marks").setAttribute("aria-pressed", era === 0);
    $("contours").setAttribute("aria-pressed", era === 1);
    $("limits").disabled = !!era;
    $("limits").textContent = uncertainty ? "Hide map error" : "Show map error";
    $("limits").setAttribute("aria-pressed", uncertainty);
    $("tableLabel").textContent = era ? "Lidar comparison" : "Mapped difference";
    $("sourceYear").textContent = era ? "1.46 m · NAVD88" : "High-water marks";
    $("stripeText").textContent = era
      ? "Stripes flag a sensitive or incomplete height test."
      : noteMap;
    Array.from($("datePairs").children).forEach((btn, j) => {
      const k = item.pairs[3 * era + j];
      btn.textContent = spanText(item, k);
      btn.setAttribute("aria-pressed", period === j);
      btn.title =
        "Show " +
        btn.textContent +
        " at " +
        coords[idx].name +
        (k.d === null ? " · incomplete coverage" : "");
    });
    [p.a, p.b].forEach((k, j) => {
      const b = $(j ? "cyan" : "gold");
      b.disabled = item.counts[k] < 35;
      b.setAttribute("aria-pressed", !b.disabled && linesShown[j]);
      b.innerHTML = "<i></i>" + item.years[k] + (b.disabled ? " · gap" : "");
      b.setAttribute(
        "aria-label",
        item.years[k] + (b.disabled ? " unavailable" : " " + (j ? "cyan" : "gold") + " line"),
      );
    });
    const m = $("metric"),
      d = p.d;
    m.innerHTML =
      (d === null
        ? "Shift withheld"
        : "<b>≈ " + Math.round(Math.abs(d)) + " m</b> " + signWord(d)) +
      "<small>" +
      p.n +
      " / 50 pairs</small>";
    m.style.color = d === null || p.note ? "#475569" : d > 0 ? "var(--rust)" : "var(--green)";
    let copy;
    if (d === null) copy = p.note + " Missing coverage does not mean the beach stayed still.";
    else if (p.note)
      copy = era
        ? p.note + " Read the direction with caution."
        : "The lines are close enough that mapping error could explain the gap. Show map error to see why.";
    else if (!era && period === 0)
      copy =
        "The 1929 high-water mark lies closer to the ocean. Try the next pair of years. Did it keep moving that way?";
    else if (!era)
      copy =
        "The " +
        item.years[p.b] +
        " mark sits farther " +
        (d < 0 ? "toward the ocean" : "inland") +
        " than the " +
        item.years[p.a] +
        " mark. The maps show two moments in time.";
    else
      copy =
        "Both lines trace the same height above a fixed reference. Their distance tells us how the beach profile changed.";
    if (d !== null && uncertainty && !era)
      copy =
        "Shading shows approximate map error. " +
        (p.note
          ? "The difference is small relative to those allowances."
          : "The gap is larger than the two map allowances combined.");
    $("explain").textContent = copy;
    for (let j = 0; j < 7; j++) {
      const row = $("rows").children[j],
        a = at(j),
        d = a.d;
      const desc = spanText(gr(j), a);
      row.setAttribute(
        "aria-label",
        coords[j].name + " " + desc + ", " + (d === null ? "withheld" : measure(d)) + " " + a.note,
      );
      row.setAttribute("aria-pressed", idx === j);
      pins.children[j].setAttribute("aria-pressed", idx === j);
      row.classList.toggle("caution", !!a.note && d !== null);
      row.title = a.note || desc;
      row.innerHTML =
        "<span>" +
        shortName(coords[j].name) +
        "</span><small>" +
        desc +
        "</small>" +
        (d === null
          ? '<span class="nodata">Withheld</span>'
          : '<span class="lane"><i class="' +
            (d < 0 ? "west" : "") +
            '" style="width:' +
            (Math.abs(d) / 115) * 50 +
            "%;" +
            (d < 0 ? "right" : "left") +
            ':50%"></i></span><em>' +
            Math.round(Math.abs(d)) +
            "</em>");
    }
    detail();
    paint();
  }
  function changeEdition(i) {
    edition = i;
    Array.from($("editions").children).forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    $("backdrop").textContent =
      "Fixed terrain · " + labels[i] + (i < 3 ? " USGS map" : " USDA aerial");
    if (archive)
      $("tip").textContent = (renderer ? "Drag to rotate" : "2D view") + " · Pick a beach section";
    paint();
  }
  const papersLoaded = papers.map((src, i) => {
    const im = new Image(),
      b = document.createElement("button");
    b.innerHTML =
      '<canvas width="108" height="76" aria-hidden="true"></canvas><span><b>' +
      labels[i] +
      "</b><small>" +
      (i === 3 ? "Aerial" : "Map") +
      "</small></span>";
    b.onclick = () => changeEdition(i);
    b.title =
      "Show " +
      labels[i] +
      (i === 3 ? " aerial backdrop" : " USGS map backdrop") +
      " on the same terrain";
    b.setAttribute("aria-label", b.title);
    $("editions").append(b);
    im.onload = () => {
      b.firstElementChild.getContext("2d").drawImage(im, 400, 470, 535, 376, 0, 0, 108, 76);
      if ($("swipeMaps").open) renderPaper();
    };
    stageImage(im, src);
    return im;
  });
  function changeStudy(v) {
    if (v === archive) return;
    pause();
    archive = v;
    bounds();
    linesShown = [true, true];
    $("historic").setAttribute("aria-pressed", v);
    $("recent").setAttribute("aria-pressed", !v);
    document.body.classList.toggle("archive", v);
    if (renderer) init();
    if (v) {
      changeEdition(edition);
    } else {
      previousRows.forEach(([html, label], i) => {
        const b = $("rows").children[i];
        b.innerHTML = html;
        b.setAttribute("aria-label", label);
        b.classList.remove("caution");
        b.title = "";
      });
      $("tip").textContent = renderer
        ? "Drag to rotate · Pick a dot to compare"
        : "2D fallback · WebGL unavailable";
      $("tableLabel").textContent = "Survey change";
      $("sourceYear").textContent = "2010 – 2016";
      switchMode(split);
      selectYear(frame);
    }
    reset();
    resize();
    select(idx);
  }
  $("historic").onclick = () => openView("historic");
  $("recent").onclick = () => openView("recent");
  function choosePair(k, j) {
    era = k;
    period = j;
    linesShown = [true, true];
    renderHistory();
  }
  $("marks").onclick = () => choosePair(0, era ? 0 : period);
  $("contours").onclick = () => choosePair(1, era ? period : 2);
  Array.from($("datePairs").children).forEach(
    (b, j) =>
      (b.onclick = () => {
        if (profiling) {
          pairIndex = j;
          linesShown = [true, true];
          updateProfiles();
        } else choosePair(era, j);
      }),
  );
  $("limits").onclick = () => {
    uncertainty = !uncertainty;
    renderHistory();
  };
  ["gold", "cyan"].forEach(
    (id, j) =>
      ($(id).onclick = () => {
        linesShown[j] = !linesShown[j];
        if (profiling) updateProfiles();
        else renderHistory();
      }),
  );
  coords.forEach((p, i) => $("paperPlace").add(new Option(p.name, String(i))));
  function renderPaper() {
    const sheet = $("paperCanvas"),
      p = coords[+$("paperPlace").value];
    const ratio = +$("cut").value,
      left = +$("paperYear").selectedIndex;
    const old = papersLoaded[left],
      late = papersLoaded[3];
    if (!old.naturalWidth || !late.naturalWidth) return;
    const c = sheet.getContext("2d"),
      wide = 480,
      tall = Math.min(385, (wide * sheet.clientHeight) / sheet.clientWidth);
    if (!tall || !Number.isFinite(tall)) return;
    const x = (p.E - 541500 - 187) / 3,
      y = (4181700 - p.N) / 3 - tall / 2;
    c.drawImage(late, x, y, wide, tall, 0, 0, 1500, 750);
    c.save();
    c.beginPath();
    c.rect(0, 0, 15 * ratio, 750);
    c.clip();
    c.drawImage(old, x, y, wide, tall, 0, 0, 1500, 750);
    c.restore();
    $("grip").style.left = ratio + "%";
    $("paperOld").textContent = labels[left] + " map";
    $("paperOld").style.visibility = ratio < 24 ? "hidden" : "visible";
    $("paperNew").style.visibility = ratio > 76 ? "hidden" : "visible";
    $("cut").setAttribute(
      "aria-valuetext",
      ratio + "% " + labels[left] + " map, " + (100 - ratio) + "% 2024 photograph",
    );
  }
  $("mapSwipe").onclick = () => {
    $("paperYear").selectedIndex = edition === 3 ? 0 : edition;
    $("paperPlace").value = String(idx);
    $("cut").value = 50;
    $("swipeMaps").showModal();
    renderPaper();
  };
  $("paperPlace").onchange = () => {
    select(+$("paperPlace").value);
    renderPaper();
  };
  $("paperYear").onchange = renderPaper;
  $("cut").oninput = renderPaper;
  new ResizeObserver(renderPaper).observe($("paper"));

  const campaigns = [2010, 2016, 2023],
    pairsShown = [
      [0, 1],
      [1, 2],
      [0, 2],
    ],
    levels = study.h;
  let pairIndex = 1,
    levelNo = levels.indexOf(1619),
    reliefOn = false;
  const cur = () => study.s[idx],
    pair = () => pairsShown[pairIndex],
    yearsOf = (p) => p.map((k) => campaigns[k]).join("–");
  const valM = (n) => (Math.abs(n) < 0.5 ? "less than 1 m" : Math.round(Math.abs(n)) + " m");
  function openView(key) {
    loadImages(key);
    document.body.classList.toggle("adaptation", key === "adapt");
    $("adapt").setAttribute("aria-pressed", key === "adapt");
    if (key === "adapt") {
      pause();
      stopSea();
      for (const e of document.querySelectorAll("#modeNav button:not(#adapt)"))
        e.setAttribute("aria-pressed", false);
      return;
    }
    const old = profiling,
      wasFuture = future,
      wasRoad = corridor;
    corridor = key === "highway";
    document.body.classList.toggle("highway", corridor);
    future = key === "future";
    document.body.classList.toggle("future", future);
    stopSea();
    if (archive && key !== "recent" && (wasFuture !== future || wasRoad !== corridor)) {
      bounds();
      if (renderer) init();
    }
    profiling = key === "shape";
    document.body.classList.toggle("profiles", profiling);
    linesShown = [true, true];
    document.querySelector(".barhead span:nth-child(2)").textContent = profiling
      ? "Pairs"
      : "Years";
    if (!profiling) {
      $("limits").disabled = !!era;
      $("gold").title = "Toggle earlier line";
      $("cyan").title = "Toggle later line";
    }
    changeStudy(key !== "recent");
    for (const k of ["historic", "recent", "shape", "future", "highway"])
      $(k).setAttribute("aria-pressed", key === k);
    if (profiling) {
      $("tip").textContent = renderer
        ? "Drag to rotate · Pick a section"
        : "2D view · Pick a section";
      $("backdrop").textContent = reliefOn
        ? "Fixed terrain · NOAA relief"
        : "Fixed terrain · 2024 USDA aerial";
    } else if (key === "historic") changeEdition(edition);
    if (old !== profiling || profiling || future || wasFuture || corridor || wasRoad) reset();
    select(idx);
    resize();
  }
  $("shape").onclick = () => openView("shape");
  $("terrainMode").onclick = () => {
    reliefOn = !reliefOn;
    $("terrainMode").setAttribute("aria-pressed", reliefOn);
    $("terrainCredit").textContent = reliefOn
      ? "NOAA relief · Fixed terrain"
      : "2024 aerial · Fixed terrain";
    $("backdrop").textContent = reliefOn
      ? "Fixed terrain · NOAA relief"
      : "Fixed terrain · 2024 USDA aerial";
    paint();
  };
  function atHeight(j) {
    levelNo = j;
    $("level").value = String(j);
    linesShown = [true, true];
    updateProfiles();
  }
  $("level").max = levels.length - 1;
  $("level").value = levelNo;
  $("level").oninput = (e) => atHeight(+e.target.value);
  document
    .querySelectorAll("[data-height]")
    .forEach((b) => (b.onclick = () => atHeight(levels.indexOf(+b.dataset.height))));
  function contour(i, y) {
    const points = study.s[i].c[y].x[levelNo],
      result = [];
    let seg = [];
    for (let k = 0; k <= points.length; k++) {
      const d = points[k];
      if (
        d == null ||
        (seg.length && Math.abs(coords[i].E + d / 100 - seg[seg.length - 1][0]) > 5)
      ) {
        if (seg.length > 1) result.push(seg);
        seg = [];
      }
      if (d != null) seg.push([coords[i].E + d / 100, coords[i].N + 24.5 - k]);
    }
    return result;
  }
  function sectionOverlay() {
    const a = pair().map((y) => coords.flatMap((_, i) => contour(i, y)));
    const st = coords[idx],
      b = project(st.E - 115, st.N),
      e = project(st.E + 115, st.N);
    return (
      twoLayers(a[0], a[1], project, 2.25) +
      '<path d="M' +
      b.join(" ") +
      "L" +
      e.join(" ") +
      '" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>'
    );
  }
  function drawCloseup() {
    const photo = $("photo"),
      g = $("detail"),
      st = coords[idx],
      im = zoomPhotos[6][idx];
    const tall = (220 * photo.clientHeight) / photo.clientWidth;
    if (!im.naturalWidth || !Number.isFinite(tall) || !tall) return;
    const c = photo.getContext("2d"),
      mid = 165 - 8250 / tall;
    c.drawImage(im, 0, 150 - tall, 440, 2 * tall, 0, 0, 660, 330);
    c.fillStyle = "rgba(5,22,38,.31)";
    c.fillRect(0, 0, 660, mid);
    c.fillRect(0, 330 - mid, 660, mid);
    c.beginPath();
    c.setLineDash([7, 7]);
    c.lineWidth = 2;
    c.strokeStyle = "#ffffffc9";
    for (const y of [mid, 330 - mid]) {
      c.moveTo(0, y);
      c.lineTo(660, y);
    }
    c.stroke();
    c.setLineDash([]);
    const pl = (x, y) => [110 + x - st.E, tall / 2 + st.N - y],
      p = pair(),
      y = tall - 8;
    g.setAttribute("viewBox", "0 0 220 " + tall);
    const scale = "M180 " + y + "h25m-25 -2v4m25-4v4";
    g.innerHTML =
      twoLayers(contour(idx, p[0]), contour(idx, p[1]), pl, 2, null) +
      '<path d="' +
      scale +
      '" stroke="#0a2637" stroke-width="3"/><path d="' +
      scale +
      '" stroke="white" stroke-width="1"/><text x="192" y="' +
      (y - 5) +
      '" fill="white" text-anchor="middle" stroke="#122333" paint-order="stroke" font-size="8" font-family="Plex">25 m</text>';
    photo.setAttribute(
      "aria-label",
      "North-up 2024 aerial at " +
        st.name +
        ", with the ocean to the left. " +
        p
          .map(
            (v, i) =>
              campaigns[v] +
              (cur().c[v].m[levelNo] == null
                ? " unavailable"
                : linesShown[i]
                  ? i
                    ? " cyan"
                    : " gold"
                  : " hidden"),
          )
          .join(", "),
    );
  }
  const chartY = (h, H) => 9 + ((H - 34) * (2250 - h)) / 1300;
  function scaleFor(i) {
    const xs = study.s[i].c.flatMap((c) => c.m).filter((x) => x != null);
    return [
      Math.floor((Math.min(...xs) - 4) / 10) * 10,
      Math.ceil((Math.max(...xs) + 4) / 10) * 10,
    ];
  }
  function drawProfile() {
    if (!profiling) return;
    const svg = $("cross"),
      W = svg.clientWidth,
      H = svg.clientHeight;
    if (!W || !H) return;
    const [u, v] = scaleFor(idx),
      x0 = 41,
      x1 = W - 12,
      q = x0 + ((x1 - x0) * -u) / (v - u),
      lim = H - 25;
    const size = (x1 - x0) / (v - u),
      x = (a) => q + a * size,
      y = (h) => chartY(h, H);
    const hand = y(levels[levelNo]),
      ls = pair();
    let grid = "",
      traces = "",
      dots = "",
      shades = "";
    const tick = W < 530 ? 20 : 10;
    for (let d = u; d <= v; d += 10)
      grid +=
        '<path d="M' +
        x(d) +
        " 8V" +
        lim +
        '" stroke="' +
        (d === 0 ? "#88aabe7a" : "#86aac225") +
        '"/>';
    for (const h of [1000, 1500, 2000]) {
      grid +=
        '<path d="M' +
        x0 +
        " " +
        y(h) +
        "H" +
        x1 +
        '" stroke="#91b5ce38"/><text x="0" y="' +
        (y(h) + 3) +
        '">' +
        (h / 1000).toFixed(1) +
        " m</text>";
    }
    grid +=
      '<text x="' +
      x0 +
      '" y="' +
      (H - 6) +
      '">OCEAN</text><text x="' +
      x1 +
      '" text-anchor="end" y="' +
      (H - 6) +
      '">LAND</text>';
    const bar = tick * size > W * 0.24 ? 5 : tick;
    grid +=
      '<path d="M' +
      (W / 2 - (bar * size) / 2) +
      " " +
      (H - 8) +
      "h" +
      bar * size +
      "m0-3v6m-" +
      bar * size +
      '-6v6" stroke="#bcd0db"/><text x="' +
      (W / 2 + (bar * size) / 2 + 6) +
      '" y="' +
      (H - 5) +
      '">' +
      bar +
      " m</text>";
    ls.forEach((yr, i) => {
      if (!linesShown[i]) return;
      const c = cur().c[yr],
        color = i ? cyan : gold;
      let pts = [];
      for (let k = 0; k <= levels.length; k++) {
        const a = c.m[k];
        if (a == null) {
          if (pts.length > 1) {
            const path = "M" + pts.map((p) => p.join(" ")).join(" L");
            traces +=
              '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="2.65"/>';
            shades +=
              '<path d="' +
              path +
              " V" +
              lim +
              "H" +
              pts[0][0] +
              'Z" stroke="none" fill="' +
              color +
              '" opacity=".065"/>';
          }
          pts = [];
        } else pts.push([x(a), y(levels[k])]);
      }
      const d = c.m[levelNo];
      if (d != null)
        dots +=
          '<path d="M' +
          x(d) +
          " " +
          hand +
          "V" +
          lim +
          '" stroke="' +
          color +
          '" stroke-dasharray="2 4"/><circle cx="' +
          x(d) +
          '" cy="' +
          hand +
          '" r="' +
          (i ? 4.6 : 5.1) +
          '" fill="' +
          color +
          '" stroke="#092333" stroke-width="1.8"/>';
    });
    const available = ls.filter((z, i) => linesShown[i] && cur().c[z].m[levelNo] != null);
    let shade = available.length
      ? '<rect x="' +
        x0 +
        '" y="' +
        hand +
        '" width="' +
        (x(Math.min(...available.map((z) => cur().c[z].m[levelNo]))) - x0) +
        '" height="' +
        Math.max(0, lim - hand) +
        '" fill="#50c1f11a" stroke="none"/>'
      : "";
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML =
      shade +
      grid +
      shades +
      traces +
      '<path d="M' +
      x0 +
      " " +
      hand +
      "H" +
      x1 +
      '" stroke="#fff" opacity=".88" stroke-width="1.15" stroke-dasharray="4 4"/>' +
      dots;
    svg.setAttribute(
      "aria-label",
      coords[idx].name +
        ". Median position at " +
        (levels[levelNo] / 1000).toFixed(3) +
        " meters. " +
        ls
          .map((k, j) => {
            const d = cur().c[k].m[levelNo];
            return (
              campaigns[k] +
              " " +
              (!linesShown[j]
                ? "hidden"
                : d == null
                  ? "no supported crossing"
                  : Math.abs(d).toFixed(1) +
                    " meters " +
                    (d < 0 ? "west" : "east") +
                    " of the section center")
            );
          })
          .join(". "),
    );
  }
  new ResizeObserver(drawProfile).observe($("cross"));
  function describe(i) {
    const [d] = study.s[i].p[pairIndex][levelNo];
    if (d == null) {
      const missing = pair()
        .filter((k) => study.s[i].c[k].m[levelNo] == null)
        .map((k) => campaigns[k]);
      if (i === 6 && missing.includes(2016))
        return "Too few ground returns support the 2016 line. Try 2010–2023 to compare this section.";
      return (
        (missing.length
          ? missing.join(" and ") +
            " lack" +
            (missing.length === 1 ? "s" : "") +
            " enough crossings. "
          : "") + "We need 35 paired rows at this height. Try another level."
      );
    }
    if (levels[levelNo] === 1619 && i === 1) {
      if (pairIndex === 1)
        return "At Fulton, the line moved inland from 2010 to 2016, then seaward by 2023. Compare the full 13 years.";
      if (pairIndex === 0)
        return "The line was farther inland in 2016. Select 2016–2023 to see whether it kept moving that way.";
      return "The 2023 line lies seaward of its 2010 position, even after an inland shift during the first six years.";
    }
    if (levels[levelNo] === 1619 && i === 6 && pairIndex === 2)
      return "Both dates have enough ground coverage. The gap in 2016 leaves the path between them unknown.";
    if (Math.abs(d) < 3)
      return "These lines are close together. Small changes in height or survey alignment can affect the answer.";
    const ref = study.s[i].p[pairIndex][levels.indexOf(1619)][0];
    if (levels[levelNo] !== 1619 && ref != null)
      return (
        "At local high water, these surveys differ by about " +
        valM(ref) +
        " " +
        signWord(ref) +
        ". Moving the height changes which part of the beach we measure."
      );
    return (
      "The " +
      campaigns[pair()[1]] +
      " line sits farther " +
      (d < 0 ? "toward the ocean" : "inland") +
      " than the " +
      campaigns[pair()[0]] +
      " line. These two dates give a snapshot of change."
    );
  }
  function updateProfiles() {
    const st = coords[idx],
      p = pair(),
      title = yearsOf(p),
      mm = levels[levelNo],
      heightText = (mm / 1000).toFixed(3) + " m";
    $("name").textContent = st.name;
    $("count").textContent = num(idx + 1) + " / 07";
    $("placeTitle").textContent = shortName(st.name) + " · Beach profile";
    $("limits").disabled = true;
    $("value").textContent = heightText;
    $("level").setAttribute("aria-valuetext", heightText + " NAVD88");
    $("level").style.setProperty("--pct", (100 * levelNo) / (levels.length - 1) + "%");
    document
      .querySelectorAll("[data-height]")
      .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.height === mm));
    Array.from($("datePairs").children).forEach((b, j) => {
      b.textContent = yearsOf(pairsShown[j]);
      b.title = b.textContent + " at " + st.name;
      b.setAttribute("aria-pressed", pairIndex === j);
    });
    p.forEach((k, j) => {
      const b = $(j ? "cyan" : "gold"),
        missing = cur().c[k].m[levelNo] == null;
      const msg = campaigns[k] + (missing ? " · gap" : "");
      $(j ? "labelB" : "labelA").textContent = msg;
      $(j ? "labelB" : "labelA").style.opacity = linesShown[j] ? "1" : ".45";
      b.disabled = missing;
      b.innerHTML = "<i></i>" + msg;
      b.setAttribute("aria-pressed", !missing && linesShown[j]);
      b.title = missing ? "No supported line at this height" : "Toggle " + campaigns[k] + " line";
      b.setAttribute("aria-label", b.title);
    });
    $("sourceYear").textContent = title;
    $("tableLabel").textContent = "Along the beach";
    $("stripeText").textContent = "We show a shift when at least 35 rows match.";
    const [d, n] = cur().p[pairIndex][levelNo],
      m = $("metric");
    m.innerHTML =
      (d == null
        ? "Shift withheld"
        : d === 0
          ? "No median shift"
          : "<b>" + (Math.abs(d) < 0.5 ? "&lt; 1 m" : "≈ " + valM(d)) + "</b> " + signWord(d)) +
      "<small>" +
      n +
      " / 50 pairs</small>";
    m.style.color = d == null ? "#475569" : d > 0 ? "var(--rust)" : "var(--green)";
    $("explain").textContent = describe(idx);
    coords.forEach((t, i) => {
      const row = $("rows").children[i],
        [d, n] = study.s[i].p[pairIndex][levelNo];
      row.setAttribute("aria-pressed", i === idx);
      pins.children[i].setAttribute("aria-pressed", i === idx);
      row.classList.remove("caution");
      row.title = d == null ? "Shift withheld" : Math.abs(d).toFixed(1) + " m " + signWord(d);
      row.setAttribute(
        "aria-label",
        t.name + " " + title + ", " + n + " paired rows, " + row.title,
      );
      row.innerHTML =
        "<span>" +
        shortName(t.name) +
        "</span><small>" +
        n +
        "/50</small>" +
        (d == null
          ? '<span class="nodata">Withheld</span>'
          : '<span class="lane"><i class="' +
            (d < 0 ? "west" : "") +
            '" style="width:' +
            (Math.abs(d) / 65) * 50 +
            "%;" +
            (d < 0 ? "right" : "left") +
            ':50%"></i></span><em>' +
            (Math.abs(d) < 0.5 ? "&lt;1" : Math.round(Math.abs(d))) +
            "</em>");
    });
    drawProfile();
    detail();
    paint();
  }
  // One survey and one section, with two different heights.
  function experiment(answer) {
    const label = coords[idx].name,
      low = levels.indexOf(1619),
      high = levels.indexOf(1769);
    const profile = cur().c[2].m,
      left = profile[low],
      right = profile[high],
      shown = answer != null;
    const xs = profile.filter((a) => a != null),
      min = Math.min(...xs) - 1,
      max = Math.max(...xs) + 1;
    const px = (d) => 16 + (350 * (d - min)) / (max - min),
      py = (h) => 16 + (115 * (2250 - h)) / 1300;
    const a = px(left),
      b = px(right),
      y = py(1619),
      z = py(1769),
      delta = (right - left).toFixed(1);
    const path = profile
      .map((d, i) =>
        d == null ? "" : (i && profile[i - 1] != null ? "L" : "M") + px(d) + " " + py(levels[i]),
      )
      .join("");
    $("setup").textContent =
      "Keep the 2023 beach at " +
      label +
      " fixed. Raise the measuring line by 15 cm. Which way will the point on the sand move?";
    const svg = $("sketch");
    svg.setAttribute("viewBox", "0 0 382 159");
    svg.setAttribute(
      "aria-label",
      "One 2023 profile. Ocean to the left. " +
        (shown
          ? "Raising the reference by 15 cm moves the crossing " + delta + " meters inland."
          : "The first crossing marks local mean high water."),
    );
    svg.innerHTML =
      '<path d="' +
      path +
      'L366 132H16Z" fill="#eee0c8" stroke="none"/><path d="' +
      path +
      '" stroke="#78603d" stroke-width="2.2"/>' +
      '<path d="M16 ' +
      y +
      'H366" stroke="#1e458e" stroke-dasharray="4 3"/><circle cx="' +
      a +
      '" cy="' +
      y +
      '" r="4" fill="#1e458e"/>' +
      '<text x="17" y="' +
      (y + 15) +
      '" fill="#1e458e">1.619 m</text>' +
      (shown
        ? '<path d="M16 ' +
          z +
          'H366" stroke="#b8452b" stroke-dasharray="4 3"/><circle cx="' +
          b +
          '" cy="' +
          z +
          '" r="4" fill="#b8452b"/><text x="16" y="' +
          (z - 6) +
          '" fill="#b8452b">1.769 m</text><path d="M' +
          a +
          " " +
          (y + 6) +
          "V114h" +
          (b - a) +
          "V" +
          (z + 6) +
          '" stroke="#6b4a32" stroke-width="1.2"/><text x="' +
          (a + b) / 2 +
          '" y="128" fill="#623710" text-anchor="middle">' +
          delta +
          " m</text>"
        : "") +
      '<text x="16" y="149">OCEAN</text><text x="366" y="149" text-anchor="end">LAND</text>';
    $("actions").hidden = !shown;
    Array.from($("choices").children).forEach((el, i) => {
      el.classList.toggle("solution", shown && i === 2);
      el.setAttribute("aria-pressed", answer === i);
    });
    $("insight").textContent = shown
      ? (answer === 2 ? "Exactly. " : "Look at the two dots. ") +
        "The higher line meets the same sloping beach about " +
        delta +
        " m farther inland. Only the measuring height changed. This is why we compare surveys at the same height."
      : "Choose a prediction to reveal both crossings.";
  }
  $("predict").onclick = () => {
    experiment(null);
    $("lesson").showModal();
  };
  Array.from($("choices").children).forEach((el, i) => (el.onclick = () => experiment(i)));
  $("retry").onclick = () => {
    experiment(null);
    $("choices").firstElementChild.focus();
  };
  $("applyLevel").onclick = () => {
    $("lesson").close();
    if (pairIndex === 0) pairIndex = 1;
    atHeight(levels.indexOf(1769));
    $("level").focus();
  };
  // Grab the height line directly. The range input is the keyboard equivalent.
  const cross = $("cross");
  function setFromY(e) {
    const bounds = cross.getBoundingClientRect();
    const mm = 2250 - (1300 * (e.clientY - bounds.top - 9)) / (bounds.height - 34);
    const j = levels.reduce(
      (best, h, k) => (Math.abs(h - mm) < Math.abs(levels[best] - mm) ? k : best),
      0,
    );
    if (j !== levelNo) atHeight(j);
  }
  cross.onpointerdown = (e) => {
    if (e.isPrimary && e.button === 0) {
      cross.setPointerCapture(e.pointerId);
      setFromY(e);
    }
  };
  cross.onpointermove = (e) => {
    if (cross.hasPointerCapture(e.pointerId)) setFromY(e);
  };

  // Phase 5. The plotted anchor values all come directly from the published decadal table.
  let seaFrame = 3,
    seaCase = 2,
    seaTide = 0,
    seaRelief = false,
    seaTimer = null;
  const seaRows = tideData.table,
    seaNames = tideData.names;
  const seaEdges = new Int16Array(Uint8Array.from(atob(front), (c) => c.charCodeAt(0)).buffer);
  const seaRow = () => seaRows[seaFrame],
    seaFt = () => seaRow()[seaCase + 1],
    seaYr = () => seaRow()[0];
  const seaResult = (v = seaFt()) =>
    tideData.sections[idx].results[seaTide][tideData.ft.indexOf(v)];
  const seaLevel = () => seaResult()[0],
    seaNumber = (v) => "+" + v.toFixed(1) + " ft";
  function edge(k, j) {
    return 542500 + seaEdges[k * 1200 + j] / 10;
  }
  function setSeaSurface() {
    const k = seaLevel(),
      T = window.THREE;
    if (block.userData.level === k) return;
    block.userData.level = k;
    let water = block.userData.water;
    if (!water) {
      const g = new T.BufferGeometry(),
        tri = [];
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(1202 * 6), 3));
      for (let j = 0; j < 1201; j++) {
        const a = j * 2;
        tri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
      g.setIndex(tri);
      water = new T.Mesh(
        g,
        new T.MeshBasicMaterial({
          color: 0x58d3ef,
          transparent: true,
          opacity: 0.24,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      block.add(water);
      block.userData.water = water;
    }
    const p = water.geometry.attributes.position,
      Y = tideData.z[k];
    for (let i = 0; i < 1202; i++) {
      const j = Math.max(0, Math.min(i - 1, 1199)),
        z = i === 0 ? -3000 : i === 1201 ? 3000 : -2997.5 + j * 5;
      p.setXYZ(2 * i, -1725, Y, z);
      p.setXYZ(2 * i + 1, edge(k, j) - x0, Y, z);
    }
    p.needsUpdate = true;
    water.geometry.computeBoundingSphere();
  }
  function seaOverlay() {
    const line = (k) => {
      const step = s > 0.4 ? 1 : 2;
      let d = "";
      for (let i = 0; i < 1200; i += step) {
        const [x, y] = project(edge(k, i), 4181697.5 - i * 5, tideData.z[k]);
        d += (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
      }
      return d;
    };
    const b = line(seaLevel()),
      a = line(seaResult(0)[0]);
    let out = renderer
      ? ""
      : '<path fill="#58d3ef" opacity=".24" d="' +
        b +
        "L" +
        project(541500, 4175700) +
        "L" +
        project(541500, 4181700) +
        'Z"/>';
    for (const [i, d] of [a, b].entries()) {
      out +=
        '<path fill="none" stroke="#153547" stroke-width="2.7" stroke-opacity=".68" d="' +
        d +
        '"/><path fill="none" stroke="' +
        colors[i] +
        '" stroke-width="1.6" d="' +
        d +
        '"/>';
    }
    const way = tideData.roads
      .map(
        (r) =>
          "M" +
          r
            .filter((p) => p[1] > 4175700)
            .map((p) =>
              project(...p)
                .map((n) => n.toFixed(1))
                .join(","),
            )
            .join("L"),
      )
      .join("");
    out +=
      '<path d="' +
      way +
      '" fill="none" stroke="#162e37" stroke-width="2.5" opacity=".68"/><path d="' +
      way +
      '" fill="none" stroke="white" stroke-width="1.3" stroke-dasharray="4 3"/>';
    const [x, y] = project(543302.494, 4178070.928),
      [sx, sy] = project(coords[idx].E, coords[idx].N);
    const dx = x + 174 < w - 12 ? 1 : -1,
      tx = x + dx * 25,
      ty = y - 63;
    if (
      !topdown &&
      w > 510 &&
      tx + dx * 135 > 10 &&
      tx + dx * 135 < w - 10 &&
      ty > 22 &&
      ty < H - 16 &&
      x > 20 &&
      x < w - 20 &&
      (Math.abs(tx + dx * 65 - sx) > 142 || Math.abs(ty - sy + 65) > 28)
    ) {
      out +=
        '<g stroke="#10253a" stroke-opacity=".62" stroke-width="3" paint-order="stroke"><path fill="none" stroke="white" stroke-width="1" stroke-opacity="1" d="M' +
        x +
        " " +
        y +
        "v-63h" +
        dx * 18 +
        '"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="2.4" fill="white"/><text text-anchor="' +
        (dx > 0 ? "start" : "end") +
        '" fill="white" x="' +
        tx +
        '" y="' +
        (ty + 4) +
        '" font-family="Inter" font-size="12" font-weight="600">Great Highway · 2023</text></g>';
    }
    return out;
  }
  // A section keeps the same framing across all scenarios, even if a result is withheld.
  const seaFrames = tideData.sections.map((site) => {
    const points = site.px
      .flat()
      .filter((x) => x !== null)
      .map((x) => x / 100);
    const lo = Math.min(...points),
      hi = Math.max(...points);
    const span = Math.min(220, Math.max(148, hi - lo + 54));
    const center = Math.max(span / 2 - 110, Math.min(110 - span / 2, (hi + lo) / 2));
    return { span, center };
  });
  function seaDetail() {
    if (!future) return;
    const photo = $("localPhoto"),
      im = zoomPhotos[6][idx],
      ctx = photo.getContext("2d");
    if (!im.naturalWidth || !photo.clientWidth) return;
    const [k, delta] = seaResult(),
      ps = tideData.sections[idx].px;
    const pairX = [ps[seaResult(0)[0]], ps[k]];
    const good = (i) => pairX.every((ar) => ar[i] != null);
    const { span, center } = seaFrames[idx],
      tall = (span * photo.clientHeight) / photo.clientWidth;
    const left = center - span / 2,
      uu = photo.width / span,
      vv = photo.height / tall;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(
      im,
      220 + left * 2,
      150 - tall,
      span * 2,
      2 * tall,
      0,
      0,
      photo.width,
      photo.height,
    );
    ctx.scale(uu, vv);
    if (delta !== null) {
      ctx.fillStyle = "rgba(6,20,42,.28)";
      for (const y of [0, tall / 2 + 25]) ctx.fillRect(0, y, span, tall / 2 - 25);
      ctx.fillStyle = "rgba(78,232,243,.33)";
      for (let j = 0; j < 50; j++)
        if (good(j))
          ctx.fillRect(
            pairX[0][j] / 100 - left,
            tall / 2 + j - 25,
            (pairX[1][j] - pairX[0][j]) / 100,
            1.07,
          );
      pairX.forEach((arr, i) => {
        ctx.beginPath();
        for (let j = 0; j < 50; j++)
          if (good(j)) {
            const x = arr[j] / 100 - left,
              y = tall / 2 + j - 24.5;
            if (!j || !good(j - 1) || Math.abs(arr[j] - arr[j - 1]) > 500) ctx.moveTo(x, y - 0.45);
            ctx.lineTo(x, y + 0.45);
          }
        ctx.lineJoin = "round";
        ctx.lineWidth = span * 0.012;
        ctx.strokeStyle = "#10283a";
        ctx.stroke();
        ctx.lineWidth = span * 0.007;
        ctx.strokeStyle = colors[i];
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = "#071d3280";
      ctx.fillRect(0, 0, span, tall);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.font = "600 " + span * 0.043 + "px Inter";
      ctx.fillText("Too few matched profiles", span / 2, tall / 2 + 3);
    }
    const x = span * 0.95,
      y = tall - span * 0.035;
    ctx.textAlign = "center";
    ctx.font = "500 " + span * 0.033 + "px Plex";
    ctx.lineJoin = "round";
    for (const stroke of [true, false]) {
      ctx.lineWidth = span * (stroke ? 0.011 : 0.005);
      ctx.strokeStyle = stroke ? "#122335" : "white";
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 1.5);
      ctx.lineTo(x - 20, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y - 1.5);
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx[stroke ? "strokeText" : "fillText"]("20 m", x - 10, y - span * 0.016);
    }
    photo.setAttribute(
      "aria-label",
      coords[idx].name +
        " on a 2024 aerial photo, north up. " +
        (delta === null
          ? "Contours withheld."
          : "Gold and cyan mark the 2000 and " + seaYr() + " levels on the same sand."),
    );
  }
  function seaPlot() {
    if (!future) return;
    const el = $("seaChart"),
      W = el.clientWidth,
      H = el.clientHeight;
    if (W < 40 || H < 30) return;
    const x = (i) => 30 + ((W - 76) * i) / 8,
      y = (v) => H - 7 - ((H - 18) * v) / 6.5;
    const pts = (j) => seaRows.map((r, i) => [x(i), y(r[j + 1])]);
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    let g =
      '<defs><linearGradient id="haze" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#56defd" stop-opacity=".06"/><stop offset="1" stop-color="#8ae9ff" stop-opacity=".15"/></linearGradient></defs>';
    for (let tick = 0; tick <= 6; tick += 2) {
      g +=
        '<path d="M30 ' +
        y(tick) +
        "H" +
        x(8) +
        '" stroke="#add5e0" stroke-opacity=".2"/><text x="0" y="' +
        (y(tick) + 3) +
        '">' +
        tick +
        " ft</text>";
    }
    g += '<path d="M' + pts(4).concat(pts(0).reverse()).join("L") + 'Z" fill="url(#haze)"/>';
    g +=
      '<path d="M' +
      x(seaFrame) +
      " 2V" +
      y(0) +
      '" stroke="#fff" stroke-opacity=".7" stroke-dasharray="3 3"/>';
    const labelY = [0, 1, 2, 3, 4].map((i) => y(seaRows[8][i + 1]));
    for (let i = 1; i < 5; i++) labelY[i] = Math.min(labelY[i], labelY[i - 1] - 12);
    for (const j of [0, 1, 2, 3, 4].filter((j) => j !== seaCase).concat(seaCase)) {
      const selected = j === seaCase,
        p = pts(j),
        c = selected ? "#64f5fa" : "#abcedc",
        r = selected ? 4.8 : 2.25;
      g +=
        '<path d="M' +
        p.join("L") +
        '" fill="none" stroke="' +
        c +
        '" stroke-opacity="' +
        (selected ? 1 : 0.65) +
        '" stroke-width="' +
        (selected ? 2.8 : 1.25) +
        '" stroke-linejoin="round"/>';
      if (selected)
        g += p
          .map(
            ([u, v]) =>
              '<circle cx="' + u + '" cy="' + v + '" r="2.8" fill="' + c + '" stroke="#163346"/>',
          )
          .join("");
      g +=
        '<circle cx="' +
        x(seaFrame) +
        '" cy="' +
        p[seaFrame][1] +
        '" r="' +
        r +
        '" fill="' +
        (selected ? "#ff9057" : c) +
        '" stroke="' +
        (selected ? "white" : "#132d42") +
        '" stroke-width="1.3"/>';
      g +=
        '<text x="' +
        (x(8) + 9) +
        '" y="' +
        (labelY[j] + 3.5) +
        '" style="fill:' +
        c +
        '">' +
        seaRows[8][j + 1].toFixed(1) +
        "</text>";
    }
    el.innerHTML = g;
    el.setAttribute(
      "aria-label",
      "Sea level rise in feet above 2000. " +
        seaNames[seaCase] +
        " scenario. " +
        seaRows.map((r) => r[0] + ", " + r[seaCase + 1].toFixed(1) + " feet").join(". "),
    );
  }
  function showSea() {
    const year = seaYr(),
      ft = seaFt(),
      [k, dist, n] = seaResult();
    $("seaYear").textContent = year;
    $("riseFt").textContent = seaNumber(ft);
    $("riseCm").textContent = "+" + Math.round(ft * 30.48) + " cm";
    $("riseTag").textContent = "vs. 2000";
    $("seaTime").value = seaFrame;
    $("seaTime").setAttribute("aria-valuetext", year + ", " + seaNumber(ft));
    $("seaCaption").innerHTML =
      "<span>" + seaNames[seaCase] + " · </span>" + year + " · " + seaNumber(ft);
    for (const [j, b] of [...$("seaChoices").children].entries()) {
      const v = seaRow()[j + 1];
      b.setAttribute("aria-pressed", j === seaCase);
      b.querySelector("b").textContent = seaNumber(v);
      b.querySelector("i").style.width = (v / seaRow()[5]) * 100 + "%";
    }
    const target = year === 2100 ? 3 : 8;
    $("spreadText").textContent =
      "The gap between Low and High is " +
      (seaRow()[5] - seaRow()[1]).toFixed(1) +
      " ft in " +
      year +
      ". ";
    $("compareYr").textContent = "Compare " + seaRows[target][0];
    $("compareYr").onclick = () => pickDecade(target);
    [...$("seaYears").children].forEach((b, i) => b.setAttribute("aria-pressed", i === seaFrame));
    [...$("seaTides").children].forEach((b, i) => b.setAttribute("aria-pressed", i === seaTide));
    [...pins.children].forEach((b, i) => b.setAttribute("aria-pressed", i === idx));
    $("seaName").textContent = coords[idx].name;
    $("seaCount").textContent = num(idx + 1) + " / 07";
    $("newYear").textContent = year + " level";
    $("seaTides").title =
      "Reference height " +
      tideData.base[seaTide].toFixed(3) +
      " m. Selected height " +
      tideData.z[k].toFixed(3) +
      " m above NAVD88.";
    $("seaDetail").classList.toggle("withheld", dist === null);
    $("matches").textContent = n + " / 50 pairs";
    $("localDist").textContent =
      dist === null ? "Distance withheld" : "≈ " + Math.round(dist) + " m farther inland";
    $("localNote").textContent =
      dist === null
        ? "We need 35 matched profiles to show a distance. Try a different height or section."
        : "Only the water level changes. The test leaves out waves, storms and erosion.";
    seaDetail();
    seaPlot();
    paint();
  }
  function stopSea() {
    clearTimeout(seaTimer);
    seaTimer = null;
    $("runSea").setAttribute("aria-pressed", false);
    $("runSea").setAttribute("aria-label", "Play scenario timeline");
  }
  function playSea(i) {
    seaFrame = i;
    showSea();
    if (i === 8) {
      stopSea();
      return;
    }
    $("runSea").setAttribute("aria-pressed", true);
    $("runSea").setAttribute("aria-label", "Pause scenario timeline");
    seaTimer = setTimeout(() => playSea(i + 1), 1700);
  }
  function pickDecade(i) {
    stopSea();
    seaFrame = i;
    showSea();
  }
  $("runSea").onclick = () => (seaTimer ? stopSea() : playSea(seaFrame === 8 ? 0 : seaFrame + 1));
  $("seaTime").oninput = (e) => pickDecade(+e.target.value);
  $("future").onclick = () => openView("future");
  $("seaPrev").onclick = () => select(idx - 1);
  $("seaNext").onclick = () => select(idx + 1);
  $("reliefSea").onclick = () => {
    seaRelief = !seaRelief;
    $("reliefSea").setAttribute("aria-pressed", seaRelief);
    $("seaLand").textContent = seaRelief
      ? "NOAA relief · Fixed terrain"
      : "2024 aerial · Fixed terrain";
    paint();
  };
  seaNames.forEach((name, i) => {
    const b = document.createElement("button");
    b.innerHTML = "<span>" + name + '</span><span class="barSea"><i></i></span><b></b>';
    b.onclick = () => {
      stopSea();
      seaCase = i;
      showSea();
    };
    $("seaChoices").appendChild(b);
  });
  seaRows.forEach(([yr], i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", String(yr));
    b.innerHTML = i > 0 && i < 8 ? "<span>20</span>" + String(yr).slice(2) : yr;
    b.style.left = i * 12.5 + "%";
    b.onclick = () => pickDecade(i);
    $("seaYears").appendChild(b);
  });
  [...$("seaTides").children].forEach(
    (b, i) =>
      (b.onclick = () => {
        stopSea();
        seaTide = i;
        showSea();
      }),
  );
  $("seaTable").innerHTML =
    "<table><caption>Relative to 2000 · OPC 2024 · Table 6</caption><thead><tr>" +
    ["Year", "Low", "Int-low", "Int", "Int-high", "High"]
      .map((s) => '<th scope="col">' + s + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    seaRows
      .map(
        ([yr, ...v]) =>
          '<tr><th scope="row">' +
          yr +
          "</th>" +
          v.map((q) => "<td>" + q.toFixed(1) + "</td>").join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table>";
  $("askSea").onclick = () => {
    stopSea();
    askAgain();
    $("seaQuiz").showModal();
  };
  function askAgain() {
    $("revealSea").hidden = true;
    for (const b of $("guess").children) b.setAttribute("aria-pressed", false);
  }
  $("quizAgain").onclick = () => {
    askAgain();
    $("guess").firstElementChild.focus();
  };
  $("quizExplore").onclick = () => {
    $("seaQuiz").close();
    pickDecade(8);
    $("seaDock").scrollIntoView({ block: "nearest" });
  };
  [...$("guess").children].forEach(
    (b, i) =>
      (b.onclick = () => {
        [...$("guess").children].forEach((c, j) => c.setAttribute("aria-pressed", j === i));
        $("revealSea").hidden = false;
        $("rangeMini").innerHTML = [3, 8]
          .map((j) => {
            const r = seaRows[j],
              d = r[5] - r[1];
            return (
              "<div><span>" +
              r[0] +
              '</span><span class="interval"><i style="left:' +
              (r[1] * 100) / 6.5 +
              "%;width:" +
              (d * 100) / 6.5 +
              '%"></i></span><span>' +
              d.toFixed(1) +
              " ft gap</span></div>"
            );
          })
          .join("");
        $("quizResult").textContent =
          (i === 1 ? "Exactly. " : "Look at the distance between the endpoints. ") +
          "The gap widens from 0.8 ft in 2050 to 5.5 ft in 2100. A longer project faces a wider range of possible water levels.";
      }),
  );
  document.querySelectorAll("[data-doc]").forEach((b) => b.addEventListener("click", stopSea));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSea();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") stopSea();
  });
  new ResizeObserver(seaPlot).observe($("seaPad"));
  new ResizeObserver(seaDetail).observe($("localPhoto"));

  // Civic Intelligence Lab · Phase 6. No geographic positions are inferred for buried assets.
  let profileMode = false;
  const gPositions = new Int16Array(
    Uint8Array.from(atob(gCrossings), (c) => c.charCodeAt(0)).buffer,
  );
  const gWater = (r, k = ghLevel()) => gPositions[k * 4300 + r] / 10 + 542500;
  let roadBand = 156,
    roadBase = false,
    roadRelief = false,
    gTopic = 0,
    dayRate = 0;
  const gColor = ["#70f3ca", "#ff9a56"],
    gMoney = (v) => "$" + v.toFixed(1) + "M";
  const ghLevel = () => tideData.ft.indexOf(roadBase ? 0 : seaFt());
  const gBands = () => corridorData.samples[ghLevel()];
  const activeRoad = () => gBands()[roadBand];
  const gSouth = () => roadBand >= 127;
  const gAerial = new Image();
  gAerial.onload = () => {
    if (corridor) roadDetail();
  };
  stageImage(gAerial, roadPhoto);
  const gIcon =
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11"/></svg>';
  const caseShort = () => (roadBase ? "2000 reference" : seaYr() + " · " + seaNames[seaCase]);
  const gLinks = { gAssetSource: finance.staff + "#page=73", gParkSource: finance.parkURL };
  for (const [id, href] of Object.entries(gLinks)) $(id).href = href;
  document.querySelectorAll(".gSrc").forEach((a) => a.insertAdjacentHTML("beforeend", gIcon));
  const pressedG = (el, yes) => el.setAttribute("aria-pressed", yes);
  function roadOverlay() {
    const line = (points, tint, width) => {
      let path = points
        .map(([e, n]) =>
          project(e, n)
            .map((v) => v.toFixed(1))
            .join(","),
        )
        .join("L");
      return (
        '<path d="M' +
        path +
        '" fill="none" stroke="#071f37" stroke-opacity=".8" stroke-linejoin="round" stroke-width="' +
        (width + 2.25) +
        '"/><path d="M' +
        path +
        '" fill="none" stroke="' +
        tint +
        '" stroke-width="' +
        width +
        '" stroke-linejoin="round"/>'
      );
    };
    const a = gBands(),
      p = corridorData.road;
    let output = line(
      a.map((r) => [r[2], r[1]]),
      "#7eefff",
      1.5,
    );
    output +=
      line(p.slice(0, 10), gColor[0], gSouth() ? 2.4 : 3.7) +
      line(p.slice(9), gColor[1], gSouth() ? 3.7 : 2.4);
    const [, north, sea, road] = activeRoad();
    const [x, y] = project(road, north),
      [q, r] = project(sea, north);
    output +=
      '<path d="M' +
      x +
      " " +
      y +
      "L" +
      q +
      " " +
      r +
      '" stroke="white" stroke-width="3"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="12" fill="#ffffff55"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="6.5" stroke="white" stroke-width="2.3" fill="' +
      (gSouth() ? "#c84b31" : "#146750") +
      '"/>';
    const pts = [p[0], p[9], p[p.length - 1]];
    const shown = [];
    [...$("gLabels").children].forEach((b, j) => {
      const [u, v] = project(...pts[j]),
        bw = b.offsetWidth || 85,
        half = bw * 0.5;
      const X = topdown ? (u < w / 2 + 14 ? u + half + 17 : u - half - 17) : u;
      const left = Math.max(half + 5, Math.min(w - half - 5, X)),
        Y = topdown ? v : j === 2 && w < 540 && v + 42 < H - 18 ? v + 39 : v > 59 ? v - 43 : v + 39;
      const good =
        u >= 0 &&
        v >= 0 &&
        u <= w &&
        v <= H &&
        Y > 14 &&
        Y < H - 14 &&
        !shown.some(([l, y0]) => Math.abs(l - left) < bw + 4 && Math.abs(y0 - Y) < 29);
      b.style.visibility = good ? "visible" : "hidden";
      if (!good) return;
      b.style.left = left + "px";
      b.style.top = Y + "px";
      shown.push([left, Y]);
      output +=
        '<path d="M' +
        u +
        " " +
        v +
        "L" +
        left +
        " " +
        Y +
        '" stroke="#07162780" stroke-width="3"/><path d="M' +
        u +
        " " +
        v +
        "L" +
        left +
        " " +
        Y +
        '" stroke="white" stroke-width="1.2"/>';
      if (Math.hypot(x - u, y - v) > 8)
        output +=
          '<circle cx="' +
          u +
          '" cy="' +
          v +
          '" r="3.5" fill="#142d45" stroke="white" stroke-width="1.6"/>';
    });
    return output;
  }
  function roadDetail() {
    const el = $("gPhoto");
    if (!corridor) return;
    if (profileMode) {
      drawRoadSection();
      return;
    }
    if (!el.clientWidth || !gAerial.naturalWidth) return;
    const ctx = el.getContext("2d"),
      d = activeRoad(),
      [, y, x1, x2] = d;
    const base = corridorData.samples[0][roadBand],
      center = (base[2] + base[3]) / 2;
    const span = Math.max(160, base[0] + 110),
      tall = (span * el.clientHeight) / el.clientWidth,
      left = center - span / 2;
    // Keep the photo centered on the same band as the scenario changes.
    const mid = 4179750 - 25 * (roadBand + 0.5),
      Y = mid + tall / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(
      gAerial,
      (left - 542520) / 1.2,
      (4180020 - Y) / 1.2,
      span / 1.2,
      tall / 1.2,
      0,
      0,
      el.width,
      el.height,
    );
    ctx.setTransform(el.width / span, 0, 0, el.height / tall, 0, 0);
    const row = Y - y,
      a = x1 - left,
      b = x2 - left,
      f = span / 340;
    ctx.fillStyle = "#091a2a20";
    ctx.fillRect(0, 0, span, tall);
    function stroke(points, c, z, outline = true) {
      ctx.beginPath();
      for (let j = 0; j < points.length; j++)
        ctx[j ? "lineTo" : "moveTo"](points[j][0], points[j][1]);
      ctx.lineJoin = "round";
      if (outline) {
        ctx.strokeStyle = "#0a223b";
        ctx.lineWidth = (z + 2) * f;
        ctx.stroke();
      }
      ctx.lineWidth = z * f;
      ctx.strokeStyle = c;
      ctx.stroke();
    }
    const track = corridorData.road.map(([e, n]) => [e - left, Y - n]);
    stroke(track, gColor[+gSouth()], 2.5);
    let dots = [];
    for (
      let i = Math.max(0, Math.floor(4179749.5 - Y));
      i < Math.min(4300, Math.ceil(4179749.5 - Y + tall + 1));
      i++
    ) {
      const e = gWater(i);
      if (e < 542500 || (dots.length && Math.abs(e - left - dots[dots.length - 1][0]) > 8)) {
        if (dots.length > 1) stroke(dots, "#6dfaff", 2.5);
        dots = [];
        if (e < 542500) continue;
      }
      dots.push([e - left, Y - 4179749.5 + i]);
    }
    if (dots.length > 1) stroke(dots, "#6dfaff", 2.5);
    stroke(
      [
        [a, row],
        [b, row],
      ],
      "#fff",
      2,
    );
    for (const px of [a, b]) {
      ctx.beginPath();
      ctx.arc(px, row, 3.7 * f, 0, Math.PI * 2);
      ctx.fillStyle = "#132b41";
      ctx.fill();
      ctx.lineWidth = 1.8 * f;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
    }
    const t = span - 13 * f,
      ty = tall - 10 * f,
      scale = span > 250 ? 50 : 25;
    stroke(
      [
        [t - scale, ty - f * 4],
        [t - scale, ty],
        [t, ty],
        [t, ty - f * 4],
      ],
      "white",
      1.6,
    );
    ctx.lineWidth = 3 * f;
    ctx.font = "500 " + 10 * f + "px Plex";
    ctx.strokeStyle = "#081a29";
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.strokeText(scale + " m", t - scale / 2, ty - 8 * f);
    ctx.fillText(scale + " m", t - scale / 2, ty - 8 * f);
    el.setAttribute(
      "aria-label",
      "North-up 2024 aerial. Cyan marks the modeled mean high water contour. A line shows one representative east–west measurement to the mapped road.",
    );
  }
  function corridorChart() {
    const svg = $("gProfile"),
      width = svg.clientWidth,
      ht = svg.clientHeight;
    if (!corridor || width < 100 || ht < 20) return;
    const x = (j) => 45 + ((width - 68) * j) / 171,
      y = (m) => ht - 9 - ((ht - 17) * m) / 300,
      a = gBands();
    svg.setAttribute("viewBox", "0 0 " + width + " " + ht);
    let html = "";
    for (let j = 0; j <= 300; j += 100)
      html +=
        '<text x="1" y="' +
        (y(j) + 3) +
        '">' +
        j +
        ' m</text><path d="M45 ' +
        y(j) +
        "H" +
        x(171) +
        '" stroke="#c5ddf7" stroke-opacity=".2"/>';
    const path = (v, l, r) =>
      v
        .slice(l, r + 1)
        .map(([m], i) => x(l + i).toFixed(1) + "," + y(m).toFixed(1))
        .join("L");
    for (const [l, r, tint] of [
      [0, 127, 0],
      [127, 171, 1],
    ]) {
      const p = path(a, l, r);
      html +=
        '<path fill="' +
        gColor[tint] +
        '" fill-opacity=".13" d="M' +
        p +
        "L" +
        x(r) +
        " " +
        y(0) +
        "H" +
        x(l) +
        'Z"/>';
      html +=
        '<path fill="none" d="M' +
        p +
        '" stroke="' +
        gColor[tint] +
        '" stroke-width="2.1" stroke-linejoin="round"/>';
    }
    if (!roadBase)
      html +=
        '<path d="M' +
        path(corridorData.samples[0], 0, 171) +
        '" stroke-dasharray="3 4" stroke="#fff" stroke-opacity=".7" fill="none" stroke-width="1.25"/>';
    const u = x(roadBand),
      v = y(a[roadBand][0]),
      lab = Math.round(a[roadBand][0]) + " m",
      cx = Math.max(72, Math.min(width - 32, u));
    html +=
      '<path d="M' +
      x(127) +
      " 5V" +
      y(0) +
      '" stroke="#c9e1eb" stroke-opacity=".53" stroke-dasharray="2 4"/><path d="M' +
      u +
      " 4V" +
      y(0) +
      '" stroke="white" stroke-width="1.1"/><circle cx="' +
      u +
      '" cy="' +
      v +
      '" r="4.6" stroke="#092539" stroke-width="1.3" fill="white"/>';
    const cy = v < 35 ? v + 19 : v - 20;
    html +=
      '<rect x="' +
      (cx - 25) +
      '" y="' +
      (cy - 10) +
      '" width="50" height="20" rx="4" fill="#fff"/><text text-anchor="middle" x="' +
      cx +
      '" y="' +
      (cy + 3.7) +
      '" style="fill:#162e42;font-size:11.5px">' +
      lab +
      "</text>";
    svg.innerHTML = html;
    for (const b of $("gJumps").children) b.style.left = x(+b.dataset.band) + "px";
  }
  function showRoad() {
    const [d] = activeRoad(),
      south = gSouth(),
      i = roadBand;
    document.querySelector(".gDashed").textContent = roadBase ? "Base year" : "2000 level";
    $("gIndex").textContent = "Section " + String(i + 1).padStart(3, "0") + " / 172";
    $("gPlace").textContent =
      i === 127 || i === 126 ? "Sloat Boulevard" : south ? "South of Sloat" : "Sunset Dunes";
    $("where").classList.toggle("parkTone", !south);
    $("roadYear").value = roadBase ? -1 : seaFrame;
    $("roadCase").value = seaCase;
    $("roadCase").disabled = roadBase;
    $("gRise").textContent = roadBase ? "2000 base" : seaNumber(seaFt());
    $("gDistance").textContent = "≈ " + Math.round(d) + " m";
    $("gContext").textContent = caseShort() + " · mean high water to the mapped road line";
    $("gScan").value = i;
    $("gScan").setAttribute(
      "aria-valuetext",
      "Section " +
        (i + 1) +
        " of 172. " +
        $("gPlace").textContent +
        ", " +
        Math.round(d) +
        " meters",
    );
    $("towardNorth").disabled = i === 0;
    $("towardSouth").disabled = i === 171;
    for (const b of $("gReach").children) pressedG(b, +b.dataset.band >= 127 === south);
    for (const b of $("gJumps").children) pressedG(b, +b.dataset.band === i);
    roadDetail();
    corridorChart();
    paint();
  }
  function chooseSection(i) {
    const changed = gSouth() !== i >= 127;
    roadBand = i;
    if (changed) setTopic(gSouth() ? 0 : 2, false);
    showRoad();
  }
  function setTopic(j, move = true) {
    gTopic = j;
    ["gAssets", "gCosts", "gAccess"].forEach((id, i) => {
      $(id).hidden = i !== j;
      pressedG($("gTabs").children[i], i === j);
    });
    if (move && (j === 2) === gSouth()) {
      roadBand = j === 2 ? 50 : 156;
      showRoad();
    }
  }
  $("highway").onclick = () => openView("highway");
  $("gRelief").onclick = () => {
    roadRelief = !roadRelief;
    pressedG($("gRelief"), roadRelief);
    paint();
  };
  $("gScan").oninput = (e) => chooseSection(+e.target.value);
  document
    .querySelectorAll("[data-band]")
    .forEach((b) => (b.onclick = () => chooseSection(+b.dataset.band)));
  $("towardNorth").onclick = () => chooseSection(Math.max(0, roadBand - 1));
  $("towardSouth").onclick = () => chooseSection(Math.min(171, roadBand + 1));
  seaRows.forEach(([year], i) => $("roadYear").add(new Option(year, i)));
  seaNames.forEach((v, i) => $("roadCase").add(new Option(v, i)));
  $("roadYear").onchange = (e) => {
    roadBase = +e.target.value < 0;
    if (!roadBase) seaFrame = +e.target.value;
    showRoad();
  };
  $("roadCase").onchange = (e) => {
    seaCase = +e.target.value;
    showRoad();
  };
  [...$("gTabs").children].forEach((el, j) => (el.onclick = () => setTopic(j)));
  function pickAsset(i) {
    [...$("assetList").children].forEach((el, j) => pressedG(el, j === i));
    $("assetName").textContent = finance.values[i].name;
    $("assetDetail").textContent = finance.values[i].role;
  }
  finance.values.forEach(({ name, label, value }, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", name + ", " + value.toFixed(1) + " million dollars");
    b.innerHTML =
      "<span>" +
      label +
      '</span><span class="gBar"><i style="width:' +
      (value * 100) / finance.values[0].value +
      '%"></i></span><b>' +
      gMoney(value) +
      "</b>";
    b.onclick = () => pickAsset(i);
    $("assetList").append(b);
  });
  pickAsset(3);
  function chooseReport(i) {
    const r = finance.reports[i],
      diff = r.forecast - r.budget,
      spent = r.spent;
    $("gQuarter").value = i;
    const parts = [spent, r.budget - spent, diff];
    [...$("gStack").children].forEach(
      (el, j) => (el.style.width = (parts[j] * 100) / r.forecast + "%"),
    );
    $("gStack").setAttribute(
      "aria-label",
      gMoney(spent) +
        " spent, " +
        gMoney(parts[1]) +
        " of the budget unspent and " +
        gMoney(diff) +
        " above budget in the forecast.",
    );
    $("gTotals").innerHTML = [
      ["Spent to date", r.spent],
      ["Approved budget", r.budget],
      ["Forecast total", r.forecast],
      ["Above budget", diff],
    ]
      .map(
        ([text, v]) => '<div class="gRow"><span>' + text + "</span><b>" + gMoney(v) + "</b></div>",
      )
      .join("");
    $("gReport").href = finance.reportsURL + r.file + "#page=" + r.page;
    $("gChange").textContent =
      i === 3 ? "Why did the $43.3M gap close?" : "What changed by September?";
    $("gBudgetNote").textContent =
      i === 3
        ? "The approved budget rose to match the forecast. The project didn’t get cheaper. The forecast includes the $37.2M already spent."
        : "In September 2026 the budget caught up with the forecast. Spending reached $37.2M. The forecast stayed at $252.9M to the nearest $0.1M.";
  }
  finance.reports.forEach((r, i) => $("gQuarter").add(new Option(r.label, i)));
  $("gQuarter").onchange = (e) => chooseReport(+e.target.value);
  chooseReport(3);
  const gThousands = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  function detour() {
    const frac = +$("gShare").value,
      minutes = +$("gDelay").value;
    const visits = (finance.park[dayRate].visits * frac) / 100;
    $("shareVal").textContent = frac + "%";
    $("delayVal").textContent = minutes + " min";
    $("gShare").setAttribute("aria-valuetext", frac + " percent");
    $("gDelay").setAttribute("aria-valuetext", minutes + " minutes");
    $("lostTime").innerHTML =
      "<b>" +
      gThousands((visits * minutes) / 60) +
      " hours</b> across " +
      gThousands(visits) +
      " visits in one day";
  }
  [...$("dayRates").children].forEach((el, i) => {
    el.innerHTML += "<b>" + gThousands(finance.park[i].visits) + " visits</b>";
    el.onclick = () => {
      dayRate = i;
      [...$("dayRates").children].forEach((e, k) => pressedG(e, k === i));
      detour();
    };
  });
  $("gDelay").oninput = $("gShare").oninput = detour;
  detour();
  const questions = [
    [
      "Assets",
      "Which asset does the wall target?",
      "The Oceanside plant has the highest reported asset value. Which part of the system is the buried wall designed to protect directly from erosion?",
      ["Oceanside plant", "Lake Merced Tunnel", "Ocean outfall"],
      1,
      "The tunnel is the direct target.",
      "The tunnel stores excess flow during storms. Losing the bluff around it could disrupt that service. Its $26.1M valuation alone tells us little about what an interruption would cost.",
    ],
    [
      "Budget",
      "Where did the budget gap go?",
      "In June 2026, the forecast exceeded the approved budget by $43.3M. In September, the gap was zero. What changed?",
      ["The forecast fell", "The work finished", "The budget rose"],
      2,
      "The approved budget rose.",
      "The forecast stayed at $252.9M, rounded to one decimal place. The approved budget increased from $209.6M to $252.9M. Expenditures rose by $1.6M.",
    ],
    [
      "Access",
      "Whose time adds up?",
      "Imagine a detour at Sunset Dunes. The same share of visits takes ten extra minutes on either day. Which day adds up to more visitor time?",
      ["Weekend or holiday", "Weekday", "Same total"],
      0,
      "Weekends and holidays have more visits.",
      "At 25% of visits, the detour adds 300 hours on an average weekend or holiday, compared with about 158 hours on a weekday. Changing an assumption can change the result.",
    ],
  ];
  let roundG = 0;
  function gQuestion(i) {
    roundG = i;
    const [topic, title, prompt, choices, answer, solution, detail] = questions[i];
    $("gRound").textContent = "Predict · " + topic;
    $("gChallenge").textContent = title;
    $("gLead").textContent = prompt;
    $("gActions").hidden = true;
    $("gAnswer").textContent = "";
    $("gReplies").replaceChildren();
    choices.forEach((choice, j) => {
      const b = document.createElement("button");
      b.textContent = choice;
      b.onclick = () => {
        [...$("gReplies").children].forEach((node, k) => {
          pressedG(node, k === j);
          node.classList.toggle("correct", k === answer);
        });
        $("gAnswer").innerHTML =
          "<b>" + (j === answer ? "Yes. " : "") + solution + "</b><p>" + detail + "</p>";
        $("gActions").hidden = false;
      };
      $("gReplies").append(b);
    });
    $("gNext").textContent = "Try " + questions[(i + 1) % 3][0].toLowerCase();
  }
  $("learnCase").onclick = () => {
    gQuestion(gTopic);
    $("choiceDialog").showModal();
  };
  $("gAgain").onclick = () => {
    gQuestion(roundG);
    $("gReplies").firstElementChild.focus();
  };
  $("gNext").onclick = () => {
    gQuestion((roundG + 1) % 3);
    $("gReplies").firstElementChild.focus();
  };
  new ResizeObserver(corridorChart).observe($("gStrip"));
  new ResizeObserver(roadDetail).observe($("gPhoto"));
  function drawRoadSection() {
    const svg = $("gSection"),
      w = svg.clientWidth,
      h = svg.clientHeight;
    if (w < 20 || h < 20) return;
    const row = corridorData.examples[roadBand],
      z = row.z.map((v) => v / 100),
      level = corridorData.heights[ghLevel()];
    const water = gWater(4179749.5 - row.n),
      m = Math.max(10, Math.ceil(Math.max(...z) / 5) * 5);
    const X = (e) => 37 + ((w - 49) * (e - row.x0)) / (z.length - 1),
      Y = (v) => h - 19 - ((h - 53) * v) / m;
    const xx = X(water),
      rx = X(row.rd),
      yy = Y(level);
    const path = z.map((v, i) => X(row.x0 + i).toFixed(1) + "," + Y(v).toFixed(1)).join("L");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute(
      "aria-label",
      "2023 example ground profile, ocean at left. High water elevation " +
        level.toFixed(2) +
        " meters NAVD88. The axes have different scales.",
    );
    let out = '<text x="10" y="17">2023 ground · NAVD88</text>';
    for (const v of [0, m / 2, m]) {
      out +=
        '<text x="32" text-anchor="end" y="' +
        (Y(v) + 3) +
        '">' +
        v +
        ' m</text><path stroke="#c4d2d6" stroke-dasharray="2 3" d="M37 ' +
        Y(v) +
        "H" +
        (w - 12) +
        '"/>';
    }
    out += '<path d="M37 ' + yy + "H" + xx + "V" + Y(0) + 'H37Z" fill="#60dfed"/>';
    out +=
      '<path d="M' +
      path +
      "L" +
      (w - 12) +
      " " +
      Y(0) +
      'H37Z" fill="#ebd7b6"/><path d="M' +
      path +
      '" fill="none" stroke="#886338" stroke-width="1.8"/>';
    out +=
      '<path d="M' +
      rx +
      " 27V" +
      Y(0) +
      '" stroke="' +
      (gSouth() ? "#b94822" : "#187556") +
      '" stroke-width="2" stroke-dasharray="4 2"/><circle cx="' +
      xx +
      '" cy="' +
      yy +
      '" r="3.5" fill="#5ceaf9" stroke="#0c3742" stroke-width="1.5"/>';
    const len = z.length > 120 ? 50 : 10,
      sw = X(row.x0 + len) - 37;
    out +=
      '<text x="37" y="' +
      (h - 5) +
      '">Ocean</text><path d="M' +
      (w / 2 - sw / 2) +
      " " +
      (h - 6) +
      "v-4m0 2h" +
      sw +
      'm0-2v4" stroke="#16384b"/><text x="' +
      (w / 2 + sw / 2 + 4) +
      '" y="' +
      (h - 5) +
      '">' +
      len +
      ' m</text><text x="' +
      rx +
      '" y="' +
      (h - 5) +
      '" text-anchor="middle">Road</text>';
    svg.innerHTML = out;
  }
  $("gView").onclick = () => {
    profileMode = !profileMode;
    $("gView").textContent = profileMode ? "Aerial" : "Profile";
    pressedG($("gView"), profileMode);
    $("gSection").toggleAttribute("hidden", !profileMode);
    $("gPhoto").hidden = $("gDate").hidden = profileMode;
    roadDetail();
  };
  new ResizeObserver(roadDetail).observe($("gSection"));

  try {
    init();
  } catch {
    renderer = null;
    topdown = true;
    canvas.setAttribute(
      "aria-label",
      "North-up 2D map. Zoom with plus and minus, reset with Home.",
    );
    ["turn", "plan", "ex"].forEach((id) => ($(id).style.display = "none"));
    document.querySelector(".control label").hidden = true;
    $("tip").textContent = "2D fallback · WebGL unavailable";
  }
  new ResizeObserver(detail).observe($("photo"));
  new ResizeObserver(resize).observe(plot);
  resize();
  switchMode(true);
  selectYear(frame);
  changeEdition(0);
  openView("adapt");

  return {
    openView,
    locate() {
      openView("highway");
      chooseSection(156);
      setTopic(0);
      pickAsset(3);
      $("highway").focus();
      window.scrollTo(0, 0);
    },
  };
}
