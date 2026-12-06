# CarForge 3D — Build your own legend.

A real-time 3D car configurator.

A single-page showroom built with Next.js 16, React Three Fiber, drei, GSAP (ScrollTrigger + SplitText), Lenis and Zustand.

All three cars (Volta V12, Raijin GT, Strada RS) are **generated in code** from parametric surfaces in
`src/components/three/buildCar.ts`, so there are no third-party model licences and every part
(body, glass, engine, cabin, wheels, aero) is a real separate object that can explode and re-assemble.
Brand, cars, prices and addresses are fictional.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run build && npm start
```

## What's inside

| Section | File |
| --- | --- |
| Scroll story: exploded parts → labelled parts → assembly → "make it yours" | `src/components/sections/HeroStory.tsx` |
| Line-up cards (tilt, configure / test drive) | `src/components/sections/Lineup.tsx` |
| Model spotlight with counters | `src/components/sections/Spotlight.tsx` |
| Craftsmanship clip-path reveal | `src/components/sections/Craft.tsx` |
| Configurator: 6 zones, finishes, Studio/Brutalist stages, 5 camera views, auto-rotate, zoom, full screen, snapshot, share link, drive-out/drive-in car switch | `src/components/sections/Configurator.tsx`, `src/components/three/ConfigViewer.tsx` |
| Quote request (form → review → done) | `src/components/sections/QuoteModal.tsx` |
| Finance calculator | `src/components/sections/Finance.tsx` |
| Test-drive booking with validation | `src/components/sections/TestDrive.tsx` |
| Why us + showrooms | `src/components/sections/WhyShowroom.tsx` |
| Options, prices, car body specs | `src/lib/cars.ts` |
| State, pricing, finance maths | `src/lib/store.ts` |

`/render?car=volta&view=card&stage=none` is an internal route used to produce the still images in `public/renders`.

Forms validate in the browser only; nothing is sent anywhere.
