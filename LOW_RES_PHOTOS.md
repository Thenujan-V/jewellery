# Product photos under 900px

The site serves each product photo at the size the shop supplied it, and never upscales it.
These photos are smaller than the 900px the rest of the catalogue uses, so they look soft when
shown large. The site limits zoom on them to what the photo can carry (see `maxZoom` in
`src/lib/measure.ts`). On the piece page that means no hover magnifier, no "Up close" view and
little or no full-screen zoom.

**What is needed:** the original photographs at 900px or larger (square), or new photographs.
Replace `public/images/products/<slug>-lg.{webp,avif}` and `-sm.{webp,avif}`, and update `w` in
`src/data/curated.ts`. Please don't upscale the current files: that makes them bigger without
adding any detail.

Checked by reading the pixel width from each `-lg.webp` file header, 23 Dec 2026: 6 of 724 photos.

| Product | Slug | Width (px) | Also used on |
|---|---|---|---|
| Lab-Grown Diamond Solitaire Ring | `ring-01` | 409 | Home (Showcase), Collections hero, Diamond collection cover, Customize |
| Peacock Pathakkam | `pathakkam-36` | 468 | Home (Craft, Featured story), Collections hero, Gemstone collection cover, Customize |
| Wedding Bands | `ring-couple-bands-24` | 468 | Home (Showcase) |
| Pear Shaped Pendant | `pendant-3` | 468 | Piece page and grids only |
| Butterfly Hanging Earstuds | `earstud-123` | 468 | Piece page and grids only |
| Two-Tone Mini Necklace | `mini-necklace-12` | 468 | Piece page and grids only |

All six are hand-written entries in `src/data/curated.ts`. Their declared `w` already matches the file.

To re-check after adding photos, from the project root:

```sh
node -e "const fs=require('fs');for(const f of fs.readdirSync('public/images/products').filter(f=>f.endsWith('-lg.webp'))){const b=Buffer.alloc(30);const d=fs.openSync('public/images/products/'+f,'r');fs.readSync(d,b,0,30,0);fs.closeSync(d);const t=b.toString('ascii',12,16);const w=t==='VP8 '?b.readUInt16LE(26)&0x3fff:t==='VP8L'?(b.readUInt32LE(21)&0x3fff)+1:1+b.readUIntLE(24,3);if(w<900)console.log(f,w)}"
```
