# DS Notes

Chapter-wise Data Science & Analytics notes (PU, BE, Semester VI), served as static pages under `/ds-notes/`.
Open from the home page CLI with the `ds-notes` command.

## Edit and rebuild

```sh
cd ds-notes
npm install          # once (marked + katex, build-time only)
npm run build        # regenerates the published HTML pages here
npm run preview      # builds ALL chapters (incl. unpublished) into _preview/
```

- Content lives in `src/*.md` (Markdown, LaTeX `$...$`, ```mermaid blocks).
- `chapters.json` lists chapters. Set `"published": true` to release one, then rebuild.
- Write cross references as `§4.2` (same chapter) or `03 §2.5` (other chapter). The build links them;
  references to missing or unpublished sections stay plain text, so there are no broken links.
- Math is pre-rendered with KaTeX at build time. Diagrams render in the browser with Mermaid (CDN, only on pages that have diagrams).
