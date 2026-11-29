# maskan

**A room brief that an image model can actually follow, and a scene you can judge first.**

Live demo: **https://mahmoudabdalhamid10-alt.github.io/maskan/**

Pick the room, the style, the light and the materials. maskan builds a structured prompt, shows the
negative prompt, and draws a deterministic SVG scene from the same brief so you can decide on a
direction before spending a generation. The page runs with no key and no uploads; the photoreal path
is in the repository.

## The problem it solves

"Make this living room japandi" gives an image model freedom over the architecture as well as the
furniture, and you get back a different flat with a different window. maskan separates the four things
that must not blur:

1. **Room and furniture** - what is in the frame.
2. **Style** - a named vocabulary, not an adjective.
3. **Light** - time of day and quality, which drives most of the look.
4. **Layout guard** - walls, windows and proportions stay where the source photo has them.

Materials and camera come last because they are the cheapest things to vary while judging.

## Real vs stand-in

| Piece | Status |
| --- | --- |
| Brief builder, prompt, negative prompt | Real. Fixed vocabularies, validated, `src/prompt.py` |
| Layout guard sentence | Real, and toggleable |
| Render path: generation and image editing | Real. `src/render.py`, multipart edit call, retries, loud failure |
| The picture on the page | Stand-in. A procedural SVG renderer driven by the same spec |

The SVG scene is a real renderer: shapes, palette and light come from the brief, deterministically, so
the same brief always gives the same scene. It is not a photoreal model output and the page says so.

```bash
export IMAGE_API_KEY=...     # or IMAGE_BASE_URL for a compatible endpoint
python -c "from src.prompt import build; from src.render import render; \
p=build('living room','japandi','morning',['oak','linen']); open('out.png','wb').write(render(p['prompt']))"
```

## Run

```bash
pip install -r requirements.txt
python -m pytest -q                  # 8 tests
cd docs && python -m http.server 8000
```

Deep link any brief: `?room=bedroom&style=desert&light=afternoon`

## Design notes

**The brief is the product.** Anyone can call an image API. What a client pays for is a brief that
survives four rounds of "make it warmer" without drifting into a different room.

**Deterministic preview.** Because the scene is drawn from the spec, not sampled, the preview is
stable: change the light and only the light changes. That makes the studio usable for comparing
directions instead of comparing dice rolls.

**Materials are a closed list.** Free-text materials are where prompts rot ("oak-ish", "warm wood").
Eight materials, four at a time, is enough range and keeps the output comparable.

## Limitations

- The procedural scene is a mood board, not a photograph; it cannot show real materials or lighting.
- The edit path assumes an OpenAI-compatible images API; other providers need a small adapter.
- No furniture catalogue, no measurements, no cost estimate. A real interior product needs all three.
- Style vocabularies are opinionated and English-only.

## Layout

```
src/prompt.py   brief -> prompt, negative prompt, spec; variants for a spread
src/render.py   image generation + image editing client
tests/          prompt validation, layout guard, render transport
docs/           the studio: index.html, app.js (SVG renderer), styles.css
```
