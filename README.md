# Kevin Atapattu's portfolio

A powerlifting-themed portfolio built with Next.js and three.js.

```bash
npm install
npm run dev    # http://localhost:3001
npm test       # plate maths
npm run lint
npm run build
```

- `lib/content.ts` holds all jobs, projects, lifts and skills.
- `lib/plates.ts` works out which plates load a given total.
- `components/barbell/` holds the 3D barbell: `model.ts` is the geometry, `scene.ts` is the camera, physics and rendering.
- `public/kevin_atapattu_resume.pdf` is the resume that the site links to.
