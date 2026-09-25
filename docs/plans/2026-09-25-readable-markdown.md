# Readable learning content

## Scope

Organize existing SAA and AI Practitioner text throughout the app without changing learner progress or answer keys. The reported S3 explanation must recover its facts and nested retrieval-time list.

## Implementation

1. Add a shared Markdown renderer with GFM lists/tables/code, preserved line breaks, safe links, escaped HTML and accessible KaTeX math. Keep single-dollar currency literal.
2. Apply it to substantive teaching, practice, review, reference, coach and note content. Use an inline mode within prompts and controls.
3. Restore original community explanation Markdown and multi-answer rationale paragraphs in the importers and generated data, keeping all other question fields unchanged.
4. Style readable spacing and contained table/code overflow, document authoring conventions, and include an actual F1 formula in the lesson.

## Verification and release

Check rendering semantics, literal prompt tags, currency, unsafe input, source invariants, desktop/mobile explanations, coach/notes and existing study flows. Run the unit suite, browser suite and production build; review the diff; commit and push; verify Vercel deployment in Chrome.
