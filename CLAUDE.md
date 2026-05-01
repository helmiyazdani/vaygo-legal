# CLAUDE.md — Experiment Apps

Panduan referensi untuk Claude Code dalam membantu pengembangan project ini.

---

## Tech Stack

| Layer | Teknologi | Versi |
|---|---|---|
| Framework | React Native | 0.81.5 |
| Platform | Expo | ~54.0.33 |
| Language | TypeScript | ~5.9.2 |
| UI Runtime | React | 19.1.0 |
| Status Bar | expo-status-bar | ~3.0.9 |

**TypeScript config:** strict mode aktif (`"strict": true`), extends `expo/tsconfig.base`.

**Entry point:** `index.ts` → `App.tsx` → `screens/HomeScreen.tsx`

---

## Struktur Folder

```
ExperimentApps/
├── App.tsx                  # Root component, render screen utama
├── index.ts                 # Entry point Expo
├── app.json                 # Konfigurasi Expo (nama app, icon, splash)
├── tsconfig.json
├── package.json
│
├── assets/                  # File statis
│   ├── icon.png
│   ├── splash-icon.png
│   ├── adaptive-icon.png
│   └── favicon.png
│
├── screens/                 # Satu file per halaman/screen
│   ├── HomeScreen.tsx
│   └── index.ts             # Barrel export semua screens
│
├── components/              # Komponen UI reusable
│   ├── Button.tsx
│   └── index.ts
│
├── services/                # Komunikasi API & logika eksternal
│   ├── api.ts               # Fungsi get() dan post() generik
│   └── index.ts
│
└── utils/                   # Helper function murni (no side effects)
    ├── formatters.ts        # formatRupiah, formatDate, truncate
    └── index.ts
```

### Aturan penempatan file

- **screens/** — satu file per route/halaman. Nama: `NamaScreen.tsx`.
- **components/** — komponen yang dipakai lebih dari satu tempat. Nama: PascalCase.
- **services/** — semua fetch/HTTP/API call. Tidak ada logic UI di sini.
- **utils/** — pure functions saja. Tidak boleh import dari `screens/` atau `components/`.
- **assets/** — hanya file statis (gambar, font). Tidak ada logika.

---

## Konvensi Coding

### Penamaan

```
PascalCase   → komponen React, tipe, interface   (HomeScreen, ButtonProps)
camelCase    → variabel, fungsi, props           (formatDate, onPress)
UPPER_SNAKE  → konstanta global                  (BASE_URL, MAX_RETRY)
kebab-case   → nama file non-komponen            (format: formatters.ts, api.ts)
PascalCase   → nama file komponen                (Button.tsx, HomeScreen.tsx)
```

### Komponen

```tsx
// Selalu gunakan function component + TypeScript interface untuk props
interface CardProps {
  title: string;
  subtitle?: string;       // optional pakai ?
  onPress: () => void;
}

export default function Card({ title, subtitle, onPress }: CardProps) {
  return (
    <TouchableOpacity onPress={onPress}>
      <Text>{title}</Text>
      {subtitle && <Text>{subtitle}</Text>}
    </TouchableOpacity>
  );
}
```

- Gunakan `export default` untuk komponen utama file.
- Gunakan `export` (named) untuk helper/tipe di file yang sama.
- Jangan gunakan `React.FC` — tulis props interface secara eksplisit.

### Styling

```tsx
// Selalu gunakan StyleSheet.create(), bukan inline style object
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

// Boleh merge style via array
<View style={[styles.container, isActive && styles.active]} />
```

- Letakkan `StyleSheet` di bawah komponen, sebelum akhir file.
- Gunakan angka (bukan string) untuk ukuran: `fontSize: 16`, bukan `"16px"`.
- Tidak ada hardcoded warna yang tersebar — ekstrak ke `utils/colors.ts` jika dipakai >2 tempat.

### TypeScript

```tsx
// Selalu beri tipe pada parameter fungsi dan return value
export async function fetchUser(id: string): Promise<User> { ... }

// Gunakan type alias untuk union
type Status = 'idle' | 'loading' | 'success' | 'error';

// Gunakan interface untuk object/props shape
interface User {
  id: string;
  name: string;
  email: string;
}

// Hindari `any`. Gunakan `unknown` jika tipe belum diketahui, lalu narrowing.
```

### Barrel Export

Setiap folder wajib punya `index.ts` sebagai satu-satunya pintu masuk:

```ts
// screens/index.ts
export { default as HomeScreen } from './HomeScreen';
export { default as ProfileScreen } from './ProfileScreen';

// Import dari luar selalu via folder, bukan file langsung
import { HomeScreen } from './screens';     // benar
import HomeScreen from './screens/HomeScreen'; // hindari
```

### Services / API

```ts
// Selalu handle error di layer services, bukan di komponen
export async function getUser(id: string): Promise<User> {
  const response = await fetch(`${BASE_URL}/users/${id}`);
  if (!response.ok) throw new Error(`Gagal fetch user: ${response.status}`);
  return response.json();
}

// Di komponen, tangkap error dengan try/catch atau error state
```

### State Management

- Gunakan `useState` dan `useEffect` untuk state lokal.
- Untuk state yang dipakai banyak screen, tambahkan library (Context API atau Zustand) — jangan prop drilling lebih dari 2 level.
- Nama state boolean: `isLoading`, `isVisible`, `hasError`.

---

## Scripts

```bash
npm start          # Expo dev server (scan QR dengan Expo Go)
npm run android    # Buka di Android emulator/device
npm run ios        # Buka di iOS Simulator
npm run web        # Buka di browser
```

---

## Menambah Dependensi

Selalu gunakan `npx expo install` (bukan `npm install`) untuk package React Native agar versi kompatibel dengan SDK Expo yang dipakai:

```bash
npx expo install react-navigation
npx expo install expo-image-picker
npx expo install @expo/vector-icons
```

Gunakan `npm install` hanya untuk pure JS library (lodash, date-fns, zod, dll).
