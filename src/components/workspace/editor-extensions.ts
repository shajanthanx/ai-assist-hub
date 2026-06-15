import {
  EditorView,
  Decoration,
  type DecorationSet,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";

const varDeco = Decoration.mark({ class: "cm-template-var" });

export const variableHighlight = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = this.build(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged) this.decorations = this.build(u.view);
    }
    build(view: EditorView): DecorationSet {
      const builder = new RangeSetBuilder<Decoration>();
      const re = /\{\{[^}\n]+\}\}/g;
      for (const { from, to } of view.visibleRanges) {
        const text = view.state.doc.sliceString(from, to);
        let m: RegExpExecArray | null;
        while ((m = re.exec(text))) {
          const start = from + m.index;
          builder.add(start, start + m[0].length, varDeco);
        }
      }
      return builder.finish();
    }
  },
  { decorations: (v) => v.decorations },
);

export const editorTheme = EditorView.theme({
  "&": {
    fontSize: "14px",
    height: "100%",
    backgroundColor: "transparent",
  },
  ".cm-scroller": {
    fontFamily: "var(--font-mono)",
    lineHeight: "1.65",
    padding: "1.5rem 0",
  },
  ".cm-content": {
    caretColor: "var(--foreground)",
    maxWidth: "880px",
    margin: "0 auto",
    padding: "0 2rem",
  },
  ".cm-gutters": { display: "none" },
  ".cm-focused": { outline: "none" },
  ".cm-template-var": {
    color: "var(--primary-hover)",
    backgroundColor: "color-mix(in oklab, var(--primary) 16%, transparent)",
    padding: "0 2px",
    borderRadius: "3px",
    fontWeight: "600",
  },
  ".cm-activeLine": { backgroundColor: "transparent" },
});
