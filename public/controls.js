(() => {
  const $ = (s) => document.querySelector(s);
  const demo = $("#demo");
  const output = $("#values");
  const style = (el) => el.ownerDocument.defaultView.getComputedStyle(el);
  const items = [...demo.firstElementChild.children];
  function root() {
    return (
      $("#viewport iframe")?.contentDocument ||
      $("#stage") ||
      document
    );
  }
  function measure() {
    const doc = $("#viewport iframe")?.contentDocument;
    const view = doc?.defaultView || window;
    const box = root();
    if (location.pathname.includes("/11")) {
      const el = box.querySelector("[data-clamp]");
      if (!el) return;
      output.textContent =
        view.innerWidth + "px　/　line-clamp " + style(el).webkitLineClamp;
      return;
    }
    if (location.pathname.includes("/12")) {
      const el = $("#demo button");
      if (!el) return;
      const css = style(el);
      output.textContent =
        "offset " +
        css.getPropertyValue("--zw-ring-offset-width").trim() +
        "　/　ring " +
        (css.getPropertyValue("--zw-ring-width").trim() || "0") +
        "　/　" +
        css.boxShadow;
      return;
    }
    if (location.pathname.includes("/13")) {
      const limit = box.querySelector("[data-limit]");
      const named = box.querySelector("[data-named]");
      if (!limit || !named) return;
      output.textContent =
        "viewport " +
        window.innerWidth +
        "px　/　container " +
        limit.offsetWidth +
        "px　/　50cqi " +
        named.offsetWidth +
        "px";
      return;
    }
    const grid =
      doc?.querySelector("section") || $("#demo section");
    if (grid) {
      const css = style(grid);
      output.textContent =
        grid.ownerDocument.defaultView.innerWidth +
        "px　/　" +
        css.gridTemplateColumns.split(" ").length +
        " 列　/　gap " +
        css.columnGap;
    } else if (location.pathname.includes("/03")) {
      output.textContent = items.map((el) => style(el).padding).join("　/　");
    } else if (location.pathname.includes("/04")) {
      const css = style(items[1]);
      output.textContent =
        "font-size " + css.fontSize + "　/　line-height " + css.lineHeight;
    }
  }
  if ($("#widths")) {
    const compare = demo.querySelector("[data-compare]");
    const viewport = document.createElement("div");
    viewport.id = "viewport";
    demo.after(viewport);
    for (const button of $("#widths").children)
      button.onclick = () => {
        for (const b of $("#widths").children)
          b.setAttribute("aria-pressed", String(b === button));
        viewport.replaceChildren();
        const width = Number(button.dataset.width);
        if (compare) {
          demo.hidden = true;
          const stage = document.createElement("div");
          stage.id = "stage";
          if (width) stage.style.width = width + "px";
          stage.innerHTML = demo.innerHTML;
          if (demo.dataset.theme) stage.dataset.theme = demo.dataset.theme;
          viewport.append(stage);
          return measure();
        }
        demo.hidden = !!width;
        if (!width) return measure();
        const frame = document.createElement("iframe");
        frame.title = width + "px の見本";
        frame.width = String(width);
        frame.onload = () => {
          frame.height = String(frame.contentDocument.body.offsetHeight);
          measure();
        };
        frame.srcdoc =
          '<html lang="ja"><head>' +
          [...document.querySelectorAll("link[rel=stylesheet],style")]
            .map((n) => n.outerHTML)
            .join("") +
          "</head><body>" +
          demo.innerHTML +
          "</body></html>";
        viewport.append(frame);
      };
  }
  if ($("#theme")) {
    const button = $("#theme");
    button.onclick = () => {
      const dark = button.getAttribute("aria-pressed") !== "true";
      const targets = $("#sample")
        ? [$("#sample")]
        : [$("#demo"), $("#stage")].filter(Boolean);
      for (const el of targets) el.dataset.theme = dark ? "dark" : "light";
      button.setAttribute("aria-pressed", String(dark));
      button.textContent = dark ? "ライトに切り替え" : "ダークに切り替え";
      measure();
    };
  }
  if ($("#alternate")) {
    const frame = $("#alternate");
    frame.onload = () =>
      (frame.style.height =
        frame.contentDocument.body.offsetHeight + 34 + "px");
    frame.srcdoc =
      '<html lang="ja"><style>body{margin:0;font:16px/1.7 system-ui,sans-serif}' +
      $("#alt-css").textContent +
      "</style><body>" +
      demo.innerHTML +
      "</body></html>";
  }
  window.addEventListener("resize", measure);
  document.addEventListener("focusin", measure);
  document.addEventListener("focusout", measure);
  measure();
})();
