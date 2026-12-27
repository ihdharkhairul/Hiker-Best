const TAGS = new Set(["h2", "h3", "h4", "p", "ul", "ol", "li", "strong", "b", "em", "i", "br", "a", "blockquote", "div", "span"]);

/** Isi tips ditulis admin sebagai HTML. Disaring: hanya tag aman, tanpa atribut selain href (http/https/relatif) dan kelas tip-box. */
export function sanitizeTipHtml(raw: string): string {
  if (typeof DOMParser === "undefined") return "";
  const doc = new DOMParser().parseFromString(`<body>${raw}</body>`, "text/html");
  const walk = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toLowerCase();
      if (!TAGS.has(tag)) { child.replaceWith(...Array.from(child.childNodes)); continue; }
      const keepClass = child.classList.contains("tip-box");
      const href = tag === "a" ? child.getAttribute("href") ?? "" : "";
      for (const a of Array.from(child.attributes)) child.removeAttribute(a.name);
      if (keepClass) child.setAttribute("class", "tip-box");
      if (tag === "a" && /^(https?:\/\/|\/)/i.test(href)) { child.setAttribute("href", href); child.setAttribute("rel", "noopener noreferrer"); child.setAttribute("target", "_blank"); }
      walk(child);
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}
