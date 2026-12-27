# Demo deck

Seven slides, plus four backup slides (8 to 11) for judges' questions on how it decides, the pause, the evals and the trade-offs; the live demo happens in the app. The words are in [deck.md](deck.md); the designed slides are in [designed/](designed/).

## How to edit

- Change the words in `deck.md`. Each slide starts with a comment naming its layout and header, and ends with speaker notes.
- Keep slides short (about 40 words). The notes carry the story.

## The built deck

**Open it:** https://hareprchen.github.io/nu-outbound-call-agent/deck/ (arrow keys or click to move, N for speaker notes, F for full screen; add `#6` to the address to jump to slide 6).

That page is built from [designed/](designed/) by `python3 slides/build_page.py OUT.html` and lives on the `gh-pages` branch at `deck/index.html`, next to the eval history page. After a deck change merges, rebuild it and commit the file to `deck/` on `gh-pages`.

The designed deck's source is in [designed/](designed/): `deck.json` (slide order, font), `deck.css` (the Further Study look: stone, ember, blue gradients, Hanken Grotesk) and one HTML file per slide with speaker notes in `<aside>`. When you change words in `deck.md`, change the matching slide in `designed/slides/` too, or ask Claude to sync them.

### Adding a slide to the web page

The page has a slide list on the left (open or close it with **S**). Each new slide needs three things, or `build_page.py` stops with an error:

1. **An HTML file** in `designed/slides/<id>.html`, with `<section id="<id>">` and its speaker notes in `<aside>`.
2. **Its id in `order`** in `designed/deck.json`, where you want it in the deck. The list has two groups, set in `navGroups` as the id of each group's first slide: **Talk** (the slides presented on stage, 1 to 4) and **Appendix** (everything after, shown only if asked). A slide added after the last talk slide lands in Appendix; to present a new slide, place it before `pipeline` in `order`.
3. **A short label in `navLabels`** in `designed/deck.json`: the topic in two or three words, like `"Competitors"`, `"Tech pipeline"` or `"Q&A: Trade-offs"`. Don't use the slide's headline; headlines are claims and read badly as a list. Prefix backup slides with `Q&A:`.

Don't use these as slide ids, because the page's own controls use them: `stage`, `notes`, `bar`, `count`, and anything starting with `nav`.

## The name: Voca

Picked Nov 30. Short, sounds like *voice*, easy to say on stage. Heads-up: an earlier voice-AI startup for call centers was called Voca.ai (bought by Snap around 2020), so expect a judge to mention it.
