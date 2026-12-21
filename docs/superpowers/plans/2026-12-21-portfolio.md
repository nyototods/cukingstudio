# Portfolio Dan Neo Adiyatma Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web portfolio dengan konsol kucing 3D (CUKING-01) yang jadi pintu masuk ke enam project UI.

**Architecture:** Semua isi adalah halaman Next.js statis yang tetap terbaca tanpa 3D. Satu canvas 3D di hero digerakkan oleh state murni yang bisa dites tanpa browser. Gambar project diproses oleh script, jadi export baru cukup ditaruh di `projectDesign/` lalu script dijalankan ulang.

**Tech Stack:** Next.js 16.5.3 (App Router, TypeScript, CSS Modules), React 19.3, three 0.188.0, @react-three/fiber 9.8.2, gsap 3.15.1, @gsap/react 2.1.2, lenis 1.3.32, sharp 0.35.6, Vitest 5.1.2, Playwright 1.66.1.

**Spec:** `docs/superpowers/specs/2026-12-21-portfolio-design.md`

## Global Constraints

- React harus `>=19 <19.4` (batas dari React Three Fiber).
- Semua teks di web berbahasa Inggris. Bio disalin persis dari spec bagian 4.
- Email `adiyatmaneo@gmail.com`; Instagram dan Threads `@nyuudesigns`.
- Warna: ivory `#F8F3E8`, sand `#E8DCC8`, ink `#42302E`, peach `#FFC185`. Peach cuma untuk hal yang bisa diklik atau aktif, dan tidak dipakai sebagai warna teks di atas ivory.
- Huruf: Bricolage Grotesque 800 untuk judul, 400 untuk isi; Newsreader italic 300 untuk satu-dua kata penekanan.
- Jangan mengarang klien, angka hasil, tahun, kredit, atau game yang sudah ada.
- Semua fungsi konsol punya padanan tombol/link HTML yang bisa dipakai dengan keyboard.
- Dengan `prefers-reduced-motion: reduce`, tidak ada pin, zoom kamera, atau smooth scroll.
- Tidak termasuk: blog, CMS, form kontak, toko, dua bahasa, mini game.
- File mentah di `projectDesign/` tidak masuk git; hasil WebP di `public/work/` masuk git.

## Review Focus

1. Gambar full page sangat panjang (misalnya 2880×20000) tetap tajam dan tidak gagal diproses. → Task 2
2. Cmd/Ctrl-klik link project membuka tab baru tanpa animasi menahan. → Task 7
3. Browser menolak akses clipboard: email tetap terlihat dan bisa dipilih, tanpa pesan "copied" palsu. → Task 6
4. WebGL mati di tengah jalan: gambar CUKING-01 menggantikan canvas dan isi tetap jalan. → Task 4
5. Tombol Back dari halaman project mengembalikan pengunjung ke project yang tadi dibuka, bukan ke hero. → Task 7

## Peta File

| File | Tanggung jawab |
|---|---|
| `src/content/projects.ts` | Data dan urutan project |
| `src/content/site.ts` | Nama, bio, kontak |
| `src/content/images.generated.json` | Daftar gambar hasil script |
| `scripts/images.mjs` | Crop, resize, potong, dan simpan WebP |
| `scripts/check-publish.ts` | Menolak publikasi kalau kredit belum lengkap |
| `src/console/state.ts` | Mood, project aktif, dan timer konsol |
| `src/console/math.ts` | Putaran engkol dan jarak kamera |
| `src/console/CukingFace.tsx` | Versi SVG: fallback dan bagian kontak |
| `src/console/CukingModel.tsx` | Mesh 3D dan bagian yang bergerak |
| `src/console/ConsoleCanvas.tsx` | Canvas, lampu, kamera, fallback error |
| `src/sections/*.tsx` | Hero, Work, About, Studio, Contact |
| `src/motion/*.tsx` | Smooth scroll, reveal, transisi kaset |
| `src/app/work/[slug]/page.tsx` | Halaman project |

---

### Task 1: Fondasi dan isi web

**Files:** Create: hasil scaffold Next.js, `src/content/projects.ts`, `src/content/site.ts`, `src/app/tokens.css`, `vitest.config.ts`, `playwright.config.ts`. Test: `tests/unit/projects.test.ts`

**Interfaces — Produces:**
```ts
type Credit = { name: string; role: string; url?: string }
type Project = {
  slug: string; title: string; kind: string; summary: string
  year: string | null; role: string | null; credits: Credit[] | null
}
const projects: Project[]
function getProject(slug: string): Project | undefined
function getNextProject(slug: string): Project
const site: { name: string; bio: string[]; email: string; instagram: string; threads: string }
```

- [ ] **Step 1:** Scaffold di folder sementara dengan `npx create-next-app@16.5.3 nyototod-portfolio --ts --eslint --app --src-dir --no-tailwind --use-npm --disable-git --yes`, lalu salin isinya ke root project tanpa menimpa `docs/`, `brand/`, dan `projectDesign/`. Pasang dependency sesuai versi di Tech Stack, lalu `npx playwright install chromium`.
- [ ] **Step 2:** `git init`; tambahkan `projectDesign/`, `.DS_Store`, `test-results/`, `playwright-report/`, dan `.playwright-mcp/` ke `.gitignore`. Tambahkan script `test` (`vitest run`) dan `e2e` (`playwright test`). Playwright menjalankan hasil build di port 3100 dengan dua project: `desktop` (1440×900) dan `mobile` (390×844, touch).
- [ ] **Step 3:** Tulis test yang gagal:
```ts
test('project order', () => expect(projects.map(p => p.slug)).toEqual(
  ['tonera', 'moda', 'lapakinstan', 'startive', 'financer', 'mamma-mia']))
test('next wraps', () => expect(getNextProject('mamma-mia').slug).toBe('tonera'))
test('unknown slug', () => expect(getProject('nope')).toBeUndefined())
```
- [ ] **Step 4:** `npm test`. Expected: FAIL karena module belum ada.
- [ ] **Step 5:** Isi kedua file content. Judul dan jenis dari tabel spec bagian 4, diterjemahkan ke Inggris. `summary` satu kalimat yang hanya menjelaskan hal yang terlihat di gambar. `year`, `role`, dan `credits` diisi `null` sampai Dan memberi datanya.
- [ ] **Step 6:** Buat `tokens.css` berisi warna global, pasang kedua huruf lewat `next/font/google`, dan hapus halaman contoh.
- [ ] **Step 7:** `npm test && npm run build`. Expected: 3 test PASS, build sukses.
- [ ] **Step 8:** Commit `feat: scaffold site and content`.

### Task 2: Pipeline gambar project

**Files:** Create: `scripts/images.mjs`, `src/content/images.ts`, `src/content/images.generated.json`. Test: `tests/unit/images.test.ts`

**Interfaces — Produces:**
```ts
type ProjectImage = { src: string; width: number; height: number }
type ProjectImages = { cover: ProjectImage; gallery: ProjectImage[]; full: ProjectImage[] }
function getProjectImages(slug: string): ProjectImages
// scripts/images.mjs
function processImage(input: string, outDir: string, name: string,
  opts?: { cropTop?: number }): Promise<ProjectImage[]>
```

Aturan sumber:
- `full.png` di folder project menjadi `full`; `cover.png` menjadi `cover`.
- Tanpa `cover.png`, file pertama menurut nama menjadi cover. Sisanya masuk `gallery`.
- Folder dipetakan secara eksplisit: `italian restaurant` → `mamma-mia`, `lapakinstant` → `lapakinstan`.
- Lebar maksimal 2400 px dan tidak pernah diperbesar. Potongan maksimal setinggi 4000 px, tanpa celah atau tumpang tindih. WebP quality 85.

- [ ] **Step 1:** Tulis test memakai gambar buatan sharp di folder sementara:
```ts
test('slices tall pages without losing rows', async () => {
  const out = await processImage(tall2880x20000, dir, 'full')
  expect(out.every(i => i.width === 2400 && i.height <= 4000)).toBe(true)
  expect(out.reduce((n, i) => n + i.height, 0)).toBe(16667)
})
test('never upscales', async () =>
  expect((await processImage(small800x600, dir, 'a'))[0]).toMatchObject({ width: 800, height: 600 }))
test('crops browser chrome', async () =>
  expect((await processImage(shot2880x1800, dir, 'b', { cropTop: 176 }))[0].height).toBe(1353))
```
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan script dan `getProjectImages`. Tambahkan `npm run images`. Script gagal dengan nama folder yang jelas kalau sebuah project tidak punya gambar.
- [ ] **Step 4:** `npm test && npm run images`. Expected: PASS dan enam folder di `public/work/`.
- [ ] **Step 5:** Buka semua hasil Mamma Mia. Pastikan bingkai browser hilang dari screenshot 2880×1800 dan tidak ada konten web yang terpotong. Sesuaikan `cropTop` per file bila perlu. Pakai `13.05.26` sebagai cover.
- [ ] **Step 6:** Commit `feat: add project image pipeline`.

### Task 3: Otak CUKING-01

**Files:** Create: `src/console/state.ts`, `src/console/math.ts`, `src/console/useConsole.ts`. Test: `tests/unit/console.test.ts`

**Interfaces — Produces:**
```ts
type Mood = 'grumpy' | 'asleep' | 'annoyed' | 'happy'
type ConsoleState = {
  mood: Mood; view: 'face' | 'project'; projectIndex: number
  lastActivity: number; pokes: number[]; moodUntil: number | null; viewUntil: number | null
}
type ConsoleEvent = { type: 'activity' | 'poke' | 'next' | 'prev' | 'emailCopied' | 'tick'; now: number }
function initialState(now: number, mood?: Mood): ConsoleState
function reduce(s: ConsoleState, e: ConsoleEvent, projectCount: number): ConsoleState
function crankSteps(fromRad: number, toRad: number): number
function fillDistance(screenW: number, screenH: number, fovDeg: number, aspect: number): number
function useConsole(projectCount: number, mood?: Mood): { state: ConsoleState; send(type: ConsoleEvent['type']): void }
```

Aturan: tidur setelah 20.000 ms tanpa aktivitas; 5 poke dalam 3.000 ms membuat annoyed selama 1.500 ms; email disalin membuat happy selama 2.000 ms; ganti project menampilkan `view: 'project'` selama 4.000 ms. Semua event selain `tick` dihitung sebagai aktivitas dan membangunkan kucing. Satu langkah engkol adalah 90°.

- [ ] **Step 1:** Tulis test yang gagal:
```ts
const run = (s, type, now) => reduce(s, { type, now }, 6)
test('sleeps at 20s, not before', () => {
  expect(run(initialState(0), 'tick', 19_999).mood).toBe('grumpy')
  expect(run(initialState(0), 'tick', 20_000).mood).toBe('asleep')
})
test('activity wakes it', () => expect(run(initialState(0, 'asleep'), 'activity', 1).mood).toBe('grumpy'))
test('five quick pokes annoy it, then it recovers', () => {
  let s = initialState(0); for (const t of [0, 1, 2, 3, 4]) s = run(s, 'poke', t)
  expect(s.mood).toBe('annoyed'); expect(run(s, 'tick', 1_504).mood).toBe('grumpy')
})
test('slow pokes are fine', () => {
  let s = initialState(0); for (const t of [0, 1e3, 2e3, 3e3, 4e3]) s = run(s, 'poke', t)
  expect(s.mood).toBe('grumpy')
})
test('project wraps both ways', () => {
  expect(run(initialState(0), 'prev', 1).projectIndex).toBe(5)
  expect(run({ ...initialState(0), projectIndex: 5 }, 'next', 1).projectIndex).toBe(0)
})
test('project view closes', () => {
  const s = run(initialState(0), 'next', 0)
  expect(s.view).toBe('project'); expect(run(s, 'tick', 4_000).view).toBe('face')
})
test('happy after copy', () => expect(run(initialState(0, 'asleep'), 'emailCopied', 1).mood).toBe('happy'))
test('crank', () => {
  expect(crankSteps(0, 1.5)).toBe(0); expect(crankSteps(0, 1.6)).toBe(1); expect(crankSteps(0.1, -0.1)).toBe(-1)
})
test('camera fills viewport', () => {
  expect(fillDistance(1.6, 1, 40, 1.6)).toBeCloseTo(1.3737, 3)
  expect(fillDistance(1.6, 1, 40, 2)).toBeCloseTo(1.099, 3)
})
```
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan. `crankSteps` adalah selisih `floor(rad / (π/2))`. `fillDistance` mengambil jarak terkecil dari hitungan tinggi dan lebar. `useConsole` mengirim `tick` tiap 250 ms dan berhenti saat tab tersembunyi.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: add console behavior`.

### Task 4: Bentuk CUKING-01

**Files:** Create: `public/brand/cuking.svg`, `src/console/CukingFace.tsx`, `src/console/CukingModel.tsx`, `src/console/ConsoleCanvas.tsx`, `src/app/lab/page.tsx`. Test: `tests/e2e/console.spec.ts`

**Interfaces — Consumes:** Task 3. **Produces:**
```ts
function CukingFace(p: { mood: Mood; className?: string }): JSX.Element
function ConsoleCanvas(p: {
  state: ConsoleState; send(t: ConsoleEvent['type']): void
  covers: string[]; progress: RefObject<number>; active: boolean; onOpen(index: number): void
}): JSX.Element   // progress 0..1; dimuat dengan dynamic(..., { ssr: false })
```

- [ ] **Step 1:** Siapkan SVG dengan id `shell`, `ear-left`, `ear-right`, `screen`, `tail`, `whisker-top`, `whisker-bottom`. Pakai SVG dari Dan kalau sudah ada; kalau belum, trace `brand/cuking-logo.png`. Tumpuk hasilnya di atas PNG: garis luar harus cocok secara visual. Ekor dipisah dari badan.
- [ ] **Step 2:** Buat `CukingFace` dari SVG itu dengan empat mood: grumpy (mata logo), asleep (garis datar), annoyed (mata menyipit, muka berbalik), happy (mata melengkung).
- [ ] **Step 3:** Tulis e2e di `/lab`: canvas muncul; setelah event `webglcontextlost` dikirim ke canvas, `getByTestId('cuking-fallback')` terlihat dan canvas hilang; saat `getContext` dibuat mengembalikan `null`, fallback langsung terlihat. Jalankan `npm run e2e -- console`. Expected: FAIL.
- [ ] **Step 4:** Buat `CukingModel` dengan `SVGLoader` dan `ExtrudeGeometry` ber-bevel. Bahannya plastik matte sand dengan bingkai ink, layar gelap berisi mata ivory, dan telinga peach. Bantalan kaki: tiga bulat kecil dan satu besar di bawah layar. Slot kaset ada di antara telinga.
- [ ] **Step 5:** Sambungkan gerak dan input: mata serta badan ikut kursor; telinga kiri/kanan mengirim `prev`/`next`; drag ekor memakai `crankSteps`; bantalan besar memanggil `onOpen(projectIndex)`; badan mengirim `poke`; kumis berayun mengikuti rotasi; kaset masuk saat `projectIndex` berubah. Layar menampilkan cover saat `view` adalah `project` atau `progress > 0.5`.
- [ ] **Step 6:** Buat `ConsoleCanvas`: DPR `[1, 2]` di desktop dan `[1, 1.5]` di layar sentuh, `frameloop` berhenti saat `active` false, serta error boundary dan context lost menuju `CukingFace`. Drag vertikal di luar ekor tetap men-scroll halaman di HP.
- [ ] **Step 7:** `npm run e2e -- console && npm run build`. Expected: PASS.
- [ ] **Step 8:** Commit `feat: build CUKING-01`.
- [ ] **Step 9: Checkpoint Dan.** Tunjukkan `/lab` dan minta pendapat soal bentuk dan rasa gerakannya sebelum lanjut. Halaman `/lab` dihapus di Task 8.

### Task 5: Hero, zoom, dan daftar karya

**Files:** Create: `src/sections/Hero.tsx`, `src/sections/Work.tsx`, `src/sections/Nav.tsx`, `src/motion/SmoothScroll.tsx`, `src/motion/Reveal.tsx`. Modify: `src/app/page.tsx`, `src/app/layout.tsx`. Test: `tests/e2e/home.spec.ts`

**Interfaces — Consumes:** `projects`, `getProjectImages`, `useConsole`, `ConsoleCanvas`, `fillDistance`. **Produces:** section dengan id `work`, `about`, `contact`; tiap project ber-id `work-<slug>`; `Reveal(p: { children: ReactNode })`.

- [ ] **Step 1:** Tulis e2e:
  - `h1` berisi `Dan Neo Adiyatma`; hero memuat `I design interfaces. Games are next.`
  - Enam link project mengarah ke `/work/<slug>`.
  - Tombol HTML `Previous project`, `Next project`, dan `Open project` bekerja dengan keyboard; setelah Next, Open menuju `/work/moda`.
  - Dengan reduced motion, tidak ada `.pin-spacer`.
  - Di mobile, `document.documentElement.scrollWidth` sama dengan lebar viewport.
- [ ] **Step 2:** `npm run e2e -- home`. Expected: FAIL.
- [ ] **Step 3:** Bangun hero sesuai sketsa spec. Nama terbelah oleh konsol di desktop dan ditumpuk di mobile.
- [ ] **Step 4:** Tambahkan timeline `useGSAP` + ScrollTrigger: pin sepanjang 120% tinggi layar, `scrub`, dan `progress` 0→1. Kamera berakhir di `fillDistance × 0.95`, lalu cover Tonera di DOM mengambil alih tanpa lompatan. Saat scroll melewati 0, project aktif kembali ke Tonera. Bungkus dalam `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`.
- [ ] **Step 5:** Bangun `Work`: satu project per layar dengan cover besar, judul, jenis, serta role dan year kalau tidak `null`. Lenis hanya aktif saat motion diizinkan dan disinkronkan dengan ticker GSAP.
- [ ] **Step 6:** `npm run e2e -- home`. Expected: PASS. Ambil screenshot hero pada progress 0, 0.5, dan 1 di dua ukuran, lalu perbaiki yang bertabrakan atau terpotong.
- [ ] **Step 7:** Commit `feat: add hero and work sections`.

### Task 6: About, Studio, dan Contact

**Files:** Create: `src/sections/About.tsx`, `src/sections/Studio.tsx`, `src/sections/Contact.tsx`. Modify: `src/app/page.tsx`. Test: `tests/e2e/contact.spec.ts`

**Interfaces — Consumes:** `site`, `CukingFace`, `useConsole(6, 'asleep')`, `Reveal`.

- [ ] **Step 1:** Tulis e2e:
  - Ketiga paragraf bio tampil persis.
  - Klik `Copy email` mengisi clipboard dengan `adiyatmaneo@gmail.com` dan menampilkan `Copied`.
  - Saat `clipboard.writeText` ditolak, `Copied` tidak muncul, email tetap terlihat sebagai link `mailto:`, dan teksnya terseleksi.
  - Link menuju `https://www.instagram.com/nyuudesigns` dan `https://www.threads.com/@nyuudesigns`.
- [ ] **Step 2:** `npm run e2e -- contact`. Expected: FAIL.
- [ ] **Step 3:** Bangun About dengan empat kartu miring: `UI design`, `Games`, `Cats`, `Cuking Studio`. Kartu bisa di-drag dengan GSAP Draggable di dalam batas section, dan tetap terbaca semua tanpa drag.
- [ ] **Step 4:** Bangun Studio dengan logo dan kalimat `Future game studio. Currently one person and a grumpy cat logo.`
- [ ] **Step 5:** Bangun Contact berlatar ink dengan email besar dan `CukingFace` yang tidur, lalu mengirim `emailCopied` hanya kalau salin berhasil.
- [ ] **Step 6:** `npm run e2e -- contact`. Expected: PASS.
- [ ] **Step 7:** Commit `feat: add about, studio and contact`.

### Task 7: Halaman project dan transisi kaset

**Files:** Create: `src/app/work/[slug]/page.tsx`, `src/app/not-found.tsx`, `src/motion/CartridgeTransition.tsx`. Modify: `src/sections/Work.tsx`, `src/app/layout.tsx`. Test: `tests/e2e/project.spec.ts`

**Interfaces — Produces:** `CartridgeLink(p: { href: string; label: string; children: ReactNode; className?: string }): JSX.Element`

- [ ] **Step 1:** Tulis e2e:
  - Keenam slug membalas 200 dengan `h1` yang benar; `/work/nope` membalas 404.
  - Link project berikutnya di Mamma Mia menuju Tonera.
  - Saat `credits` `null`, tampil `Credits coming soon`.
  - `ControlOrMeta`-klik membuka tab baru dan halaman asal tidak berubah.
  - Buka Startive dari beranda lalu Back: `#work-startive` berada di viewport.
- [ ] **Step 2:** `npm run e2e -- project`. Expected: FAIL.
- [ ] **Step 3:** Buat halaman statis dengan `generateStaticParams`, `dynamicParams = false`, dan `params` yang di-`await`. Urutannya: judul, role dan credits, ringkasan, `full` atau `gallery`, project berikutnya. Potongan `full` ditumpuk tanpa celah. Metadata memakai judul, ringkasan, dan cover.
- [ ] **Step 4:** Buat `CartridgeLink`: kaset berlabel masuk selama 450 ms lalu navigasi. Klik dengan modifier atau tombol tengah dibiarkan ke browser. Reduced motion langsung navigasi. Simpan slug terakhir di `sessionStorage` untuk mengembalikan posisi setelah pin selesai dihitung.
- [ ] **Step 5:** Pakai `CartridgeLink` untuk link project di beranda dan project berikutnya.
- [ ] **Step 6:** `npm run e2e -- project`. Expected: PASS.
- [ ] **Step 7:** Commit `feat: add project pages`.

### Task 8: Pemeriksaan akhir

**Files:** Create: `scripts/check-publish.ts`, `src/app/icon.svg`, `README.md`. Delete: `src/app/lab/`. Modify: `tests/e2e/console.spec.ts`. Test: `tests/unit/publish.test.ts`

**Interfaces — Produces:** `function missingForPublish(list: Project[]): string[]`

- [ ] **Step 1:** Tulis test:
```ts
test('blocks unknown credits', () =>
  expect(missingForPublish([{ ...projects[0], role: null, credits: null }])).toEqual(['tonera: role', 'tonera: credits']))
test('solo work passes with empty credits', () =>
  expect(missingForPublish([{ ...projects[0], role: 'UI design', credits: [] }])).toEqual([]))
```
- [ ] **Step 2:** `npm test`. Expected: FAIL. Implementasikan fungsi dan `npm run check:publish` yang keluar dengan kode 1 kalau daftar tidak kosong. Halaman project menampilkan `Solo project` saat `credits` adalah `[]`. Jalankan lagi. Expected: PASS.
- [ ] **Step 3:** Hapus `/lab` dan arahkan test konsol ke `/`. Tambahkan ikon dari logo dan README berisi cara menjalankan web, mengganti gambar, dan mengisi kredit.
- [ ] **Step 4:** Jalankan `npm run lint && npm test && npm run build && npm run e2e`. Expected: semua PASS tanpa error di console browser.
- [ ] **Step 5:** Periksa screenshot beranda dan satu halaman project di 390, 768, dan 1440 px, plus mode reduced motion. Rekam performa scroll hero dengan CPU throttle 4×. Kalau rata-rata di bawah 45 fps, kurangi segment bevel dan DPR lalu ukur lagi. Catat angka akhirnya.
- [ ] **Step 6:** Commit `chore: verify first release`. Publikasi dilakukan terpisah, setelah `check:publish` lolos dan Dan memberi izin.
