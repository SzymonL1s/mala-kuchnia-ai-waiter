# Mała Kuchnia · "What are you in the mood for?" · AI Connect demo

A small static website for **Mała Kuchnia**, a fictional, cosy Polish-European bistro in Berlin. Its centrepiece is an AI waiter built with [TensorPass AI Connect](https://github.com/tensorpass/aiconnect): the guest says what they are in the mood for, and the chat recommends dishes and drinks **from the restaurant's own menu only**.

The page is drawn in a simple, hand-drawn crayon style: warm paper background with a light grain, wobbly hand-drawn lines made with inline SVG and an SVG displacement filter, the handwritten [Gochi Hand](https://fonts.google.com/specimen/Gochi+Hand) font for headings and big controls, and the readable [Nunito](https://fonts.google.com/specimen/Nunito) for body text. The colours come from crayon red, green, blue and orange on off-white paper. All doodles are original inline SVGs.

## What the page does

1. **What should we avoid?** The guest ticks what they don't eat (meat, pork, beef, fish & seafood, dairy, eggs, alcohol, spicy food, with Vegetarian and Vegan shortcuts) and any allergies (gluten, tree nuts, peanuts, sesame, soy, lactose/milk, shellfish, celery, mustard). There is also a "Nothing to avoid, no allergies" option.
2. **Mood buttons.** Comfort food, Something light, Date night, I'm vegan, Surprise me, and Hungry, under €20. Each one writes a ready question into the chat. Nothing is sent automatically. "I'm vegan" also turns on the vegan choices.
3. **Order by the stars.** A picker with all 12 zodiac signs. Tapping one prepares "I'm a Leo, what should I order tonight?" The system instruction gives the waiter playful, lighthearted guidance for each sign, and it still picks only real menu items and still names allergens.
4. **Tonight's sky.** A small widget shows the current moon phase and how lit the moon is, the moon's zodiac sign, and the sun's state for Berlin right now (before sunrise, morning golden hour, daytime, evening golden hour, or after sunset), plus today's sunrise and sunset times. The "Order by tonight's sky" button prepares a question that includes these computed values.
5. **The chat.** The guest can also type freely. Follow-up questions work as usual.
6. **The menu** is shown on the page, with prices in €, diet tags and allergens.

Every question that the mood, zodiac and sky buttons prepare also adds the guest's current choices from step 1.

## How it uses AI Connect

- The page loads the components with one script tag: `<script src="https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1/dist/aiconnect-elements.js" defer></script>`.
- It uses `<aiconnect-chat variant="inline">` with a custom `heading`, `intro`, `placeholder` and `suggestions`.
- The `system` instruction holds the waiter's role, **the full menu with prices, diet tags and allergens**, the strict rules about exclusions and allergies, the reminder to confirm allergies with staff, the playful zodiac guidance, and the guidance for the sun and moon.
- The chat is styled to match the page through the `--aic-*` tokens.
- **No API key, no backend, no MCP server.** Answers come from the visitor's own AI account through AI Wallet or the TensorPass app. Without them, the visitor can sign in to OpenRouter in the chat.
- AI Connect has no public method to prefill the question from the page. The buttons therefore write into the chat's question box inside the component's shadow root, the same way typing does, and never press Send. If the box can't be found, the question is copied to the clipboard instead.

## The menu

17 items: 3 starters, 9 mains, 1 side, 1 dessert and 3 drinks. Each has a short description, a price in €, diet tags (vegan, vegetarian, gluten-free, spicy) and its allergens.

## Tonight's sky, how it is calculated

Everything is calculated in the browser. There is no external service and no key.

- **Moon phase:** from the moon's elongation, the angle between the moon and the sun. It uses the moon's ecliptic longitude (the main terms of the lunar theory, good to about 0.01°) and the sun's low-precision longitude. The phase is named from that angle in eight steps, from new moon through full moon and back.
- **Moon sign:** the moon's tropical zodiac sign, taken from its ecliptic longitude.
- **Sunrise and sunset:** the NOAA sunrise equation for Berlin (52.52° N, 13.405° E), using the standard 90.833° zenith, which includes refraction. The date is the current calendar day in Berlin time.
- **Sun state:** before sunrise, then the first hour after sunrise is morning golden hour, then daytime, then the last hour before sunset is evening golden hour, and after sunset.

Checked against known dates: the calculations give a new moon at the total solar eclipse of 8 April 2024 (18:21 UTC), a full moon at the total lunar eclipse of 14 March 2025 (06:55 UTC), and a full moon on 24 December 2026. For Berlin on 21 June 2026 they give sunrise 04:42 and sunset 21:33, and on 25 December 2026 sunrise 08:16 and sunset 15:56. These agree with published times to within a minute or two.

## Run it locally

No build step and no install are needed. Serve the folder with any static server:

```bash
cd restaurant
python3 -m http.server 8123
```

Then open http://localhost:8123. To get answers from the chat, install [AI Wallet](https://tensorpass.app/wallet) and connect an AI account, or sign in to OpenRouter in the chat.

## Put it on GitHub Pages

`index.html` is at the root of this folder, so GitHub Pages can serve it as it is. Push the folder's contents to a repository and set Pages to deploy from the branch root.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page: hero and sky widget, the "What should we avoid?" choices, mood buttons, zodiac picker, the AI Connect chat with the system instruction, the menu and the footer |
| `styles.css` | The crayon styling, paper texture, hand-drawn borders and the `--aic-*` chat tokens. Mobile-friendly |
| `app.js` | Renders the menu, handles the choices and shortcuts, calculates the moon and sun, and puts the mood, zodiac and sky questions into the chat |
| `LICENSE` | MIT license |

## Note

This is a demo. Mała Kuchnia is a fictional restaurant, and the menu, prices and opening hours are made up for the demo. The zodiac and sky pairings are just for fun. For real allergies, always check with the restaurant staff.

## Author

Szymon Lis. This demo is not affiliated with TensorPass. AI Connect is by TensorPass and is licensed under Apache-2.0.

## License

MIT. See [LICENSE](LICENSE).
