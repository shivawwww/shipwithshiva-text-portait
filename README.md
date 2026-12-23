# Love Letter Portrait

Draw a portrait using only the words **"I love you"** — in 14 languages.

From far away you see the person. Zoom in, hover or touch, and every word
reads "I love you": English, Tamil, Telugu, Hindi, Bengali, French, Spanish,
Italian, German, Korean, Japanese, Turkish, Portuguese and Russian.

## Run it

No build step, no library. Serve the folder and open it:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Or deploy the folder as-is (GitHub Pages, Vercel, Netlify).

## Make it for your loved person

1. Open the page — a sample portrait loads first.
2. Click **Upload photo** and pick their photo. It never leaves your browser.
3. Hover / touch to read the words, **+** / pinch / double-click to zoom.
4. **Save PNG** to download the portrait and send it to them.

## How it works

The photo is tone-mapped on a canvas (contrast curve, detail boost, edge
fade), then thousands of "I love you" words are laid out on a fixed sheet
and filled with the photo's tones. The counter shows how many words are
actually visible. Pure HTML/CSS/JavaScript: `index.html`, `portrait.css`,
`portrait.js`.


Upload a photo, tap Copy share link, send it to your loved person. They open the link and see their portrait made of 'I love you' in 14 languages. Zoom to read.
