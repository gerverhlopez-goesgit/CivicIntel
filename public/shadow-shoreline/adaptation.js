// The cost model and source notes work independently of maps and WebGL.
const $ = (id) => document.getElementById(id);
let pending, selection;
function three() {
  if (window.THREE) return Promise.resolve();
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "/shadow-shoreline/three.min.js";
    // The viewer has a north-up 2D fallback.
    script.onload = script.onerror = () => resolve();
    document.head.append(script);
  });
}
async function loadMaps() {
  const [module, data] = await Promise.all([
    import("./maps.js"),
    fetch("/shadow-shoreline/maps.json").then((response) => {
      if (!response.ok) throw Error("Map data unavailable");
      return response.json();
    }),
    three(),
  ]);
  return module.initializeMaps(data);
}
async function visit(destination) {
  const request = Symbol();
  selection = request;
  if (!pending && destination === "adapt") return;
  const message = $("mapWait");
  if (!pending) {
    message.textContent = "Loading Ocean Beach maps…";
    pending = loadMaps();
  }
  try {
    const maps = await pending;
    if (request !== selection) return;
    message.textContent = "";
    if (destination === "locate") maps.locate();
    else maps.openView(destination);
  } catch (error) {
    if (request !== selection) return;
    pending = undefined;
    message.textContent = "The maps could not load. Select a view to retry.";
    console.error(error);
  }
}
for (const button of document.querySelectorAll("#modeNav button")) {
  button.onclick = () => visit(button.id);
}
document.querySelectorAll("[data-doc]").forEach(
  (button) =>
    (button.onclick = () => {
      const notes = $("notes");
      notes.showModal();
      notes.scrollTop = 0;
    }),
);

(() => {
  const study = {
    study:
      "https://default.sfplanning.org/Citywide/ocean_beach/SFPUC_Alternatives_Analysis_Report_South_Ocean_Beach-April2018.pdf",
    report_date: "2018-02-15",
    report_sha256: "a0911d29b5cce7f311559a8b3743091ba348e54cdb377b0fdc666835fc1b8e9e",
    sand: 0.7,
    options: [
      {
        id: "A",
        name: "Buried wall",
        title: "Protect the tunnel",
        build: 91.6,
        om: 0.916,
        short: 3,
        long: 4,
        text: "A low wall between the beach and the Lake Merced Tunnel would shield the tunnel from erosion. The tunnel stays in place.",
        effect:
          "The wall takes less space to build. Waves can leave a narrower beach beside it after storms.",
        profile: "A buried wall on the ocean side of the existing tunnel.",
        page: 35,
      },
      {
        id: "B",
        name: "Reinforce",
        title: "Line the tunnel",
        build: 132.2,
        om: 1.32,
        short: 3,
        long: 4,
        text: "An inner concrete lining would strengthen the tunnel but take up space. A new underground tank would restore lost storage.",
        effect:
          "Keeping the tunnel here avoids demolition. If erosion exposes it, beach users could lose space after storms.",
        profile:
          "A thicker tunnel lining reduces interior space. A separate storage tank replaces capacity.",
        page: 36,
      },
      {
        id: "C",
        name: "Move inland",
        title: "Move the tunnel inland",
        build: 268.4,
        om: 1.684,
        short: 4,
        long: 4,
        text: "Crews would build a new tunnel beneath the San Francisco Zoo, then remove the old one. This is managed retreat for one piece of infrastructure.",
        effect:
          "Removing the coastal tunnel gives the beach more room after storms. Demolition and work beneath the zoo add disruption.",
        profile: "The coastal tunnel is removed and a replacement lies farther inland.",
        page: 37,
      },
      {
        id: "D",
        name: "Pump & store",
        title: "Replace it with pumps",
        build: 244.4,
        om: 2.166,
        short: 4,
        long: 4,
        text: "A pump station, pipeline and reservoir would take over storage and conveyance. Crews would remove the old tunnel.",
        effect:
          "Removing the tunnel frees up the beach after storms. Pumps need power and ongoing maintenance to keep wastewater moving.",
        profile: "A pump, a new pipeline and inland storage replace the existing coastal tunnel.",
        page: 39,
      },
    ],
  };
  /* Pure functions. Inputs and results use millions and real annual rates in decimal form. */
  function assess(data, { index, years, rate, sand, benefit, delay, harm }) {
    const factor = (t) => (rate === 0 ? t : -Math.expm1(-t * Math.log1p(rate)) / rate);
    const af = factor(years),
      wf = factor(delay);
    const costs = data.options.map((option) => {
      const build = option.build,
        running = option.om * af,
        beach = sand * af;
      return { build, running, beach, sum: build + running + beach };
    });
    const pick = costs[index],
      extra = pick.sum - costs[0].sum;
    const needed = extra / af,
      gains = af * benefit,
      net = gains - extra;
    const later = pick.build / (1 + rate) ** delay,
      withheld = pick.build - later;
    const loss = wf * harm,
      penalty = loss - withheld;
    return {
      af,
      wf,
      costs,
      pick,
      extra,
      needed,
      gains,
      net,
      later,
      withheld,
      loss,
      penalty,
      limit: withheld / wf,
    };
  }

  const el = (id) => document.getElementById("p" + id);
  const plus = (n, d = 1) => "$" + Math.abs(n).toFixed(d) + "M";
  const yr = (n) => plus(n, 2) + "/yr";

  const shown = (n) => (n > 0 && n < 0.05 ? "under $0.05M" : plus(n));
  const opt = study.options;
  const button = (label, handler) => {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = handler;
    return b;
  };
  const set = (id, s) => {
    el(id).textContent = s;
  };
  const selected = (item, v) => item.setAttribute("aria-pressed", String(v));
  const group = (id, i) => [...el(id).children].forEach((btn, k) => selected(btn, i === k));
  const bind = (id, fn) => [...el(id).children].forEach((btn, k) => (btn.onclick = () => fn(k)));
  const val = (id) => Number(el(id).value);
  const fill = (id, n) => {
    const slider = el(id);
    el(id + "Value").textContent = yr(n);
    slider.setAttribute("aria-valuetext", n.toFixed(3) + " million dollars per year");
    slider.style.setProperty("--amount", (100 * val(id)) / +slider.max + "%");
  };
  let chosen = 2,
    tab = 0,
    after = true,
    match = false,
    lesson = 0;
  function params() {
    return {
      index: chosen,
      rate: val("Rate") / 100,
      years: val("Years"),
      sand: val("Sand"),
      benefit: val("Benefit"),
      delay: val("Wait"),
      harm: val("Harm"),
    };
  }
  function current() {
    const o = params();
    if (match && o.index !== 0) o.benefit = assess(study, o).needed;
    return { o, ...assess(study, o) };
  }
  opt.forEach((item, k) => {
    const row = button("", () => {
      chosen = k;
      after = true;
      match = false;

      render();
    });
    row.innerHTML =
      "<span><b>" +
      item.id +
      "</b>" +
      item.name +
      '</span><span class="pTrack"><i></i><i></i><i></i></span><strong></strong>';
    el("Rows").append(row);
  });
  function displayScene() {
    const item = opt[chosen];
    el("Picture").dataset.show = after ? item.id : "Old";
    el("Cut").setAttribute(
      "aria-label",
      after
        ? item.profile
        : "Existing tunnel beneath the bluff, with ocean to the left and land to the right.",
    );
    set("BeachTag", after ? "Added sand" : "Beach");
    set("SceneID", after ? item.id : "");
    set("CaptionText", after ? item.name : "Existing tunnel");
    group("Before", +after);
  }
  function render() {
    const { o, costs, pick, extra, needed, gains, net, withheld, loss, penalty, limit, af } =
      current();
    const item = opt[chosen];
    displayScene();
    set("Headline", item.title);

    set("Summary", item.text);
    el("Original").href = study.study + "#page=" + item.page;
    el("Choose").hidden = tab !== 1 || chosen !== 0;
    el("Benefits").hidden = tab !== 1 || chosen === 0;
    const cap = 420; // Fixed $420M scale includes all selectable cases.
    group("Rows", chosen);
    group("Tabs", tab);
    for (const [key, t] of ["Costs", "Benefits", "Delay"].entries())
      if (key !== 1) el(t).hidden = key !== tab;
    costs.forEach((c, i) => {
      const row = el("Rows").children[i];
      row.lastChild.textContent = plus(c.sum);
      row.setAttribute(
        "aria-label",
        opt[i].id +
          ", " +
          opt[i].title +
          ", " +
          plus(c.sum) +
          " present cost over " +
          o.years +
          " years",
      );
      [...row.children[1].children].forEach(
        (bar, n) => (bar.style.width = (100 * [c.build, c.running, c.beach][n]) / cap + "%"),
      );
    });
    el("CostList").innerHTML = [
      ["Build now", "Up front", pick.build],
      ["Upkeep", plus(item.om, 3) + "/yr", pick.running],
      ["Sand", yr(o.sand), pick.beach],
      ["Present cost", o.years + " yr · " + o.rate * 100 + "%", pick.sum],
    ]
      .map(
        ([a, b, c]) =>
          "<div><b>" + a + "</b><span>" + b + "</span><strong>" + plus(c) + "</strong></div>",
      )
      .join("");
    fill("Sand", o.sand);
    set(
      "SandInfo",
      o.sand === 0
        ? "Removing sand from the accounts cuts every total equally. The original beach comparison assumes replenishment."
        : "All four options include sand. " +
            (Math.abs(o.sand - 0.7) < 0.001
              ? "It adds " + plus(pick.beach) + " to each present cost. Try changing the amount."
              : "Each total moves " +
                (o.sand > 0.7 ? "up " : "down ") +
                plus(Math.abs(o.sand - 0.7) * af) +
                " from the study setting. Their order stays the same."),
    );
    set("CompareTitle", item.name + " vs. the wall");
    set("BE", yr(needed));
    set("Amenity", item.effect);
    if (match) el("Benefit").value = needed;
    el("Match").textContent = match ? "Break-even · unlock" : "Set to break-even";
    fill("Benefit", o.benefit);
    fill("Harm", o.harm);
    const eq = Math.abs(net) < 0.000001;
    el("Balance").innerHTML =
      "<b>" +
      (eq ? "Break-even" : shown(Math.abs(net)) + (net > 0 ? " ahead" : " short")) +
      "</b> over " +
      o.years +
      " years. " +
      plus(gains) +
      " in benefits versus " +
      plus(extra) +
      " in extra cost, both in present value.";
    el("Balance").dataset.ok = eq ? "same" : net > 0 ? "gain" : "loss";
    set(
      "WaitText",
      "Paying later reduces today’s cost at a positive rate. What if the city faces extra emergency work while it waits?",
    );
    const size = Math.max(withheld, loss, 0.001);
    el("WaitBars").innerHTML = [
      ["Value of paying later", withheld],
      ["Harm during the wait", loss],
    ]
      .map(
        ([l, v]) =>
          '<div class="pRow">' +
          l +
          "<b>" +
          plus(v) +
          '</b></div><div><i style="width:' +
          (100 * v) / size +
          '%"></i></div>',
      )
      .join("");
    el("WaitResult").innerHTML =
      "<b>" +
      (Math.abs(penalty) < 0.000001
        ? "The two choices tie."
        : "Waiting costs " + shown(Math.abs(penalty)) + (penalty > 0 ? " more." : " less.")) +
      "</b> At " +
      yr(limit) +
      " of extra harm, the two choices tie in present value.";
    set(
      "Prompt",
      [
        "Does more sand change the ranking?",
        "What does a higher rate change?",
        "Can waiting cost more?",
      ][tab],
    );
    set(
      "Status",
      item.title +
        ". " +
        [
          "Present cost " + plus(pick.sum),
          chosen ? el("Balance").textContent : "Choose a project to compare with the wall.",
          el("WaitResult").textContent,
        ][tab],
    );
  }
  function changeTab(k) {
    tab = k;
    match = false;
    render();
  }
  function restore() {
    chosen = 2;
    tab = 0;
    after = true;
    match = false;
    for (const [id, v] of Object.entries({
      Years: 40,
      Rate: 1.5,
      Sand: 0.7,
      Benefit: 5,
      Harm: 5,
      Wait: 10,
    }))
      el(id).value = v;
    render();
  }
  opt.slice(1).forEach((v, i) =>
    el("Vs").append(
      button(v.id + " · " + v.title, () => {
        chosen = i + 1;
        after = true;
        match = false;
        render();
        el("Tabs").children[1].focus();
      }),
    ),
  );
  bind("Tabs", changeTab);
  bind("Before", (i) => {
    after = !!i;
    displayScene();
  });
  for (const id of ["Years", "Rate", "Sand", "Benefit", "Harm", "Wait"]) {
    el(id).addEventListener("input", () => {
      if (id === "Benefit") match = false;
      render();
    });
  }
  el("ToValue").onclick = () => {
    changeTab(1);
    el("Tabs").children[1].focus();
  };
  el("Match").onclick = () => {
    match = !match;
    render();
  };
  el("Reset").onclick = restore;
  el("SandBase").onclick = () => {
    el("Sand").value = 0.7;
    render();
  };
  el("Locate").onclick = () => visit("locate");
  el("Math").onclick = () => {
    const d = $("notes");
    d.showModal();
    el("How").scrollIntoView({ block: "start" });
  };
  const prompts = [
    [
      "Does more sand change the ranking?",
      "Suppose annual sand spending doubles for all four options, from $700,000 to $1.4 million. Which has the lowest present cost?",
      ["A · The wall stays lowest", "C · Moving inland becomes cheapest", "All four tie"],
      0,
      "Every option adds the same amount for the same years. That raises each total by the same amount. The calculation holds the condition of the beach fixed.",
    ],
    [
      "What does a higher discount rate change?",
      "The city would pay more up front to move the tunnel inland. If the discount rate rises from 1.5% to 3%, what happens to the annual benefit needed to justify moving it?",
      ["It falls", "It rises", "It stays the same"],
      1,
      "A benefit next year counts less at a higher rate. The extra construction cost comes due immediately, so a larger stream of annual gains must cover it.",
    ],
    [
      "Can waiting cost more?",
      "Try the wall at 0% with $5M of extra harm per year. How would a ten-year wait change the present cost?",
      ["Save $50M", "No difference", "Cost $50M more"],
      2,
      "At zero discount, postponing payment saves nothing in present value. Ten years of assumed extra harm add $50M. At a positive rate, paying later offsets part of that cost.",
    ],
  ];
  function ask(i) {
    lesson = i;
    const [q, desc, choices, key, reply] = prompts[i];
    set("LessonLabel", "Predict · 0" + (i + 1) + " / 03");
    set("Ask", q);
    set("Situation", desc);
    set("Reply", "");
    el("Actions").hidden = true;
    el("Answers").replaceChildren(
      ...choices.map((label, j) =>
        button(label, () => {
          [...el("Answers").children].forEach((b, k) => {
            b.classList.toggle("pRight", k === key);
            selected(b, j === k);
          });
          set(
            "Reply",
            (j === key ? "You got it. " : "The answer is “" + choices[key] + "”. ") + reply,
          );
          el("Apply").textContent = "Load this example";
          el("Actions").hidden = false;
          set("LessonLabel", "Discover · 0" + (i + 1) + " / 03");
        }),
      ),
    );
  }
  el("Quiz").onclick = () => {
    ask(tab);
    el("Lesson").showModal();
  };
  el("Next").onclick = () => {
    ask((lesson + 1) % 3);
    el("Answers").firstChild.focus();
  };
  el("Apply").onclick = () => {
    el("Lesson").close();
    restore();
    if (!lesson) el("Sand").value = 1.4;
    if (lesson === 1) el("Rate").value = 3;
    if (lesson === 2) {
      el("Rate").value = 0;
      chosen = 0;
    }
    changeTab(lesson);
    el("Tabs").children[lesson].focus();
  };
  el("Prediction").onclick = (e) => {
    if (!el("Quiz").contains(e.target)) el("Quiz").click();
  };
  el("Save").onclick = () => {
    const { o } = current();
    const rows = [
      [
        "option",
        "year",
        "horizon_y",
        "rate_pct",
        "delay_y",
        "discount_factor",
        "build_now_m",
        "upkeep_m",
        "sand_m",
        "pv_cost_m",
        "extra_benefit_vs_A_m",
        "pv_net_vs_A_m",
        "delayed_build_m",
        "waiting_harm_m",
        "pv_delay_minus_now_m",
        "selected",
        "study_url",
      ],
    ];
    for (const [k, v] of opt.entries()) {
      for (let t = 0; t <= o.years; t++) {
        const df = (1 + o.rate) ** -t,
          build = t ? 0 : v.build,
          op = t ? v.om : 0,
          sand = t ? o.sand : 0,
          base = t ? opt[0].om : opt[0].build;
        const selectedRow = k === chosen,
          benefit = t ? o.benefit : 0,
          withBenefit = selectedRow && k !== 0;
        const deferred = t === o.delay ? v.build : 0,
          harm = t && t <= o.delay ? o.harm : 0;
        rows.push([
          v.id,
          t,
          o.years,
          o.rate * 100,
          o.delay,
          df,
          build,
          op,
          sand,
          df * (build + op + sand),
          withBenefit ? benefit : "",
          withBenefit ? df * (benefit + base - op - build) : "",
          selectedRow ? deferred : "",
          selectedRow ? harm : "",
          selectedRow ? df * (deferred + harm - build) : "",
          +selectedRow,
          study.study,
        ]);
      }
    }
    const csv =
      rows
        .map((row) => row.map((x) => (typeof x === "number" ? +x.toFixed(10) : x)).join(","))
        .join("\r\n") + "\r\n";
    const a = document.createElement("a");
    a.download = "Adaptation-" + opt[chosen].id + "-" + o.years + "yr.csv";
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
  };

  restore();
})();
