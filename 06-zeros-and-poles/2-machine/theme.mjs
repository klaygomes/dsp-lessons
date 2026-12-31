const LIGHT = {
  "--anatomy-page": "var(--paper-2)",
  "--anatomy-card": "var(--panel)",
  "--anatomy-text": "var(--ink)",
  "--anatomy-strong": "var(--ink)",
  "--anatomy-muted": "var(--ink-soft)",
  "--anatomy-paper": "var(--panel)",
  "--anatomy-face": "var(--panel)",
  "--anatomy-top": "var(--panel)",
  "--anatomy-shade-0": "color-mix(in srgb,var(--ink) 14%,var(--panel))",
  "--anatomy-shade-1": "color-mix(in srgb,var(--ink) 10%,var(--panel))",
  "--anatomy-shade-2": "color-mix(in srgb,var(--ink) 7%,var(--panel))",
  "--anatomy-shade-3": "color-mix(in srgb,var(--ink) 4%,var(--panel))",
  "--anatomy-lit-top": "var(--panel)",
  "--anatomy-lit-shade": "var(--paper-2)",
  "--anatomy-hi": "var(--ink)",
  "--anatomy-mid": "var(--ink-soft)",
  "--anatomy-lo": "color-mix(in srgb,var(--ink) 40%,var(--panel))",
  "--anatomy-faint": "var(--rule)",
  "--anatomy-lit": "var(--accent)",
  "--anatomy-halo": "var(--ink)",
  "--anatomy-halo-opacity": ".25",
  "--anatomy-dot": "var(--ink)",
  "--tb-rule": "var(--rule)",
  "--tb-input": "var(--input)",
};

const DARK = {
  "--anatomy-halo-opacity": ".4",
};

const SHARED = {
  "--anatomy-weight": ".6px",
  "--anatomy-ease": "cubic-bezier(.32,.72,0,1)",
  "--anatomy-mono": "var(--font-mono)",
  "--tb-sans": "var(--font-ui)",
  "--tb-input-top": "color-mix(in srgb,var(--tb-input) 26%,var(--anatomy-top))",
  "--tb-input-side": "color-mix(in srgb,var(--tb-input) 34%,var(--anatomy-shade-1))",
};

const declarations = (tokens) => Object.entries(tokens).map(([name, value]) => `${name}:${value}`).join(";");

function parts(scope) {
  return [
    `${scope} .tb-input>.iso-edge{stroke:var(--tb-input)}`,
    `${scope} .tb-input>.iso-top{fill:var(--tb-input-top)}`,
    `${scope} .tb-input>.iso-shade{fill:var(--tb-input-side)}`,
    `${scope} .iso-line.tb-input-line{stroke:var(--tb-input)}`,
    `${scope} .tb-hit{fill:transparent;stroke:none;pointer-events:all;touch-action:none;cursor:grab}`,
    `${scope} .iso-line.tb-cord-line{stroke-width:1.5px}`,
    `${scope} .iso-line.tb-cord-line[data-cord="zero"]{stroke:var(--anatomy-hi)}`,
    `${scope} .iso-line.tb-cord-line[data-cord="pole"]{stroke:var(--anatomy-muted);stroke-dasharray:6 2.2 1.4 2.2}`,
    `${scope} .tb-cord-end{stroke-width:1px}`,
    `${scope} .tb-cord[data-cord="zero"] .tb-cord-end{stroke:var(--anatomy-hi)}`,
    `${scope} .tb-cord[data-cord="pole"] .tb-cord-end{stroke:var(--anatomy-muted)}`,
    `${scope} .iso-svg{overflow:hidden}`,
    `${scope} .iso-stage .iso-svg{-webkit-mask-image:linear-gradient(to bottom,transparent,#000 7%,#000 93%,transparent),linear-gradient(to right,transparent,#000 5%,#000 95%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to bottom,transparent,#000 7%,#000 93%,transparent),linear-gradient(to right,transparent,#000 5%,#000 95%,transparent);mask-composite:intersect}`,
  ].join("");
}

export function themeCss(scope, mode) {
  if (mode === "svg") {
    return `${scope}{${declarations({ ...SHARED, ...LIGHT })}}@media (prefers-color-scheme:dark){${scope}{${declarations(DARK)}}}${parts(scope)}${scope} .tb-hit{cursor:default}`;
  }
  return [
    `${scope}{${declarations({ ...SHARED, ...LIGHT })};color-scheme:light;color:var(--anatomy-text);font-family:var(--tb-sans)}`,
    `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) ${scope}{${declarations(DARK)};color-scheme:dark}}`,
    `:root[data-theme="dark"] ${scope}{${declarations(DARK)};color-scheme:dark}`,
    `${scope} *{box-sizing:border-box}`,
    parts(scope),
    `${scope} .iso-stage{outline:none;touch-action:pan-y;-webkit-tap-highlight-color:transparent;border-radius:2px}`,
    `${scope} .iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}`,
    `${scope} .iso-stage[data-dragging] .tb-hit{cursor:grabbing}`,
    `${scope} .iso-swatch[data-mark="input"] path{stroke:var(--tb-input)}`,
    `${scope} .iso-swatch[data-mark="edge"] path{stroke:var(--anatomy-hi);stroke-width:1.5}`,
    `${scope} .iso-swatch[data-mark="dashdot"] path{stroke:var(--anatomy-muted);stroke-width:1.5;stroke-dasharray:3 1.3 0.9 1.3}`,
    `@media (max-width:560px){${scope} .iso-plate{padding-bottom:92px}${scope} .iso-plate-corner[data-corner="hint"]{bottom:40px}${scope} .iso-plate-corner[data-corner="readout"]{left:0;white-space:normal;text-align:right;line-height:1.5}}`,
    `${scope} .iso-caption{display:block;font-family:var(--tb-sans)}`,
    `${scope} .tb-sweep{justify-self:start;font:500 14px var(--tb-sans);padding:7px 14px;border:1.5px solid var(--tb-input);border-radius:6px;background:transparent;color:var(--anatomy-text);cursor:pointer}`,
    `${scope} .tb-sweep:focus-visible{outline:2px solid var(--tb-input);outline-offset:2px}`,
    `${scope} .tb-sweep[hidden]{display:none}`,
    `${scope} .tb-sliders{display:none}`,
    `@media (max-width:560px){${scope} .tb-sliders{display:grid;gap:12px;margin:12px 0;font:500 14px var(--tb-sans)}${scope} .tb-sliders label{display:grid;gap:4px}${scope} .tb-sliders input{width:100%;height:32px;accent-color:var(--tb-input)}}`,
  ].join("");
}

function blocks(css) {
  const out = [];
  let at = 0;
  while (at < css.length) {
    const open = css.indexOf("{", at);
    if (open < 0) break;
    let depth = 1;
    let end = open + 1;
    while (depth && end < css.length) {
      if (css[end] === "{") depth++;
      else if (css[end] === "}") depth--;
      end++;
    }
    out.push({ prelude: css.slice(at, open).trim(), body: css.slice(open + 1, end - 1) });
    at = end;
  }
  return out;
}

export function scopedCss(css, scope, { self = false } = {}) {
  const renamed = css.replace(/iso-(flow|pulse)(?=[\s{])/g, "tb-iso-$1");
  const prefix = (selector) => {
    const plain = selector.trim();
    if (self && plain.startsWith(".iso-svg")) return `${scope}${plain}`;
    return `${scope} ${plain}`;
  };
  const scopeBlocks = (text) =>
    blocks(text)
      .map(({ prelude, body }) => {
        if (prelude.startsWith("@keyframes")) return `${prelude}{${body}}`;
        if (prelude.startsWith("@media")) return `${prelude}{${scopeBlocks(body)}}`;
        if (prelude === ".iso" || prelude.startsWith(".iso[data-theme")) return "";
        return `${prelude.split(",").map(prefix).join(",")}{${body}}`;
      })
      .join("");
  const plateRule = self ? "" : `${scope} .iso-plate{box-shadow:0 0 0 1px var(--tb-rule)}${scope} .iso-figure{margin:0;padding:0;border:0;max-width:none}${scope} .iso-svg{max-width:100%;max-height:none}`;
  return `${scopeBlocks(renamed)}${plateRule}`;
}
