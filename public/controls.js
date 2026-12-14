(() => {
  const $ = (s) => document.querySelector(s);
  const demo = $("#demo");
  const output = $("#values");
  const style = (el) => el.ownerDocument.defaultView.getComputedStyle(el);
  const items = [...demo.firstElementChild.children];
  function measure() {
    const grid =
      $("#viewport iframe")?.contentDocument.querySelector("section") ||
      $("#demo section");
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
    const viewport = document.createElement("div");
    viewport.id = "viewport";
    demo.after(viewport);
    for (const button of $("#widths").children)
      button.onclick = () => {
        for (const b of $("#widths").children)
          b.setAttribute("aria-pressed", String(b === button));
        viewport.replaceChildren();
        const width = Number(button.dataset.width);
        demo.hidden = !!width;
        if (!width) return measure();
        const frame = document.createElement("iframe");
        frame.title = width + "px のグリッド";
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
      $("#sample").dataset.theme = dark ? "dark" : "light";
      button.setAttribute("aria-pressed", String(dark));
      button.textContent = dark ? "ライトに切り替え" : "ダークに切り替え";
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
  measure();
})();
