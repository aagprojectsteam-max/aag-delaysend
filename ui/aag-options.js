// AAG DelaySend: options page direction and accessible names.
// The page itself is upstream Send Later; this file only adds what the
// Thunderbird UI language needs (RTL for Hebrew) and names for fields that
// have no label of their own. It runs after options.js.
"use strict";

(() => {
  const root = document.documentElement;
  root.dir = browser.i18n.getMessage("@@bidi_dir") || "ltr";
  root.lang = browser.i18n.getUILanguage();

  const clean = (s) => s.replace(/\s+/g, " ").replace(/[\s:]+$/, "").trim();
  const spanText = (el) =>
    clean([...el.querySelectorAll("span")].map((s) => s.textContent).join(" "));

  const name = () => {
    // A number/text field that shares a <label> with a checkbox is not named
    // by that label (the label belongs to the checkbox): use the label's text.
    for (const label of document.querySelectorAll("label")) {
      for (const ctl of label.querySelectorAll(
        "input:not([type=checkbox]):not([type=radio]):not([type=button]), select",
      )) {
        if (label.control !== ctl && !ctl.hasAttribute("aria-label")) {
          ctl.setAttribute("aria-label", spanText(label) || clean(label.textContent));
        }
      }
    }

    // Shortcut table: "<row title> — <column title>" for every field.
    const table = document.querySelector(".div-table");
    const rows = table ? [...table.querySelectorAll(":scope > .div-table-row, :scope .div-table-row")] : [];
    const head = rows.length ? [...rows[0].children].map((c) => clean(c.textContent)) : [];
    for (const row of rows.slice(1)) {
      const cells = [...row.children];
      if (!cells.length || cells[0].querySelector("input, select")) continue;
      let title = clean(cells[0].textContent);
      if (cells[1] && !cells[1].querySelector("input, select")) {
        title = `${title} ${clean(cells[1].textContent)}`;
      }
      cells.forEach((cell, i) => {
        for (const ctl of cell.querySelectorAll("input, select")) {
          if (!ctl.hasAttribute("aria-label") && head[i]) {
            ctl.setAttribute("aria-label", `${title} — ${head[i]}`);
          }
        }
      });
    }

    // Function editor: the "input time" label points at a missing id.
    const timeLabel = document.querySelector('label[for="functionTestDateTimeGroup"]');
    if (timeLabel) {
      timeLabel.id = "functionTestDateTimeLabel";
      for (const id of ["functionTestDate", "functionTestTime"]) {
        document.getElementById(id)?.setAttribute("aria-labelledby", timeLabel.id);
      }
    }
    const named = {
      functionName: "functionnameplaceholder",
      functionEditorContent: "editorlink.value",
      functionHelpText: "helptextheader",
      functionNames: "selectfunction",
      advancedConfigText: "advancededitor.title",
    };
    for (const [id, key] of Object.entries(named)) {
      const el = document.getElementById(id);
      const text = clean(browser.i18n.getMessage(key) || "");
      if (el && text && !el.hasAttribute("aria-label")) el.setAttribute("aria-label", text);
    }
  };

  // options.js builds part of the page after async loads: name now and once
  // more when it has finished.
  if (document.readyState === "complete") name();
  else window.addEventListener("load", name);
  setTimeout(name, 800);
})();
