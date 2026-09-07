# Meet AI

Meet AI adalah aplikasi meeting berbasis AI yang memungkinkan pengguna membuat **AI Agent dengan instruksi khusus**, membuat dan menjalankan meeting melalui Stream Video, merekam serta mentranskripsikan percakapan secara otomatis, menghasilkan ringkasan menggunakan OpenAI, dan melakukan tanya-jawab dengan AI setelah meeting selesai.

Aplikasi menggunakan Stream untuk video/chat, OpenAI untuk AI realtime dan pemrosesan percakapan, Inngest untuk background processing, Neon PostgreSQL + Drizzle ORM untuk database, Better Auth untuk autentikasi, dan Polar untuk subscription/premium access.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Arsitektur Singkat](#arsitektur-singkat)
- [Persyaratan](#persyaratan)
- [Instalasi](#instalasi)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Konfigurasi Database](#konfigurasi-database)
- [Konfigurasi Authentication](#konfigurasi-authentication)
- [Konfigurasi Stream Video dan Chat](#konfigurasi-stream-video-dan-chat)
- [Konfigurasi OpenAI](#konfigurasi-openai)
- [Konfigurasi Inngest](#konfigurasi-inngest)
- [Konfigurasi Polar](#konfigurasi-polar)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Workflow Penggunaan Website](#workflow-penggunaan-website)
- [Workflow Teknis Meeting](#workflow-teknis-meeting)
- [Status Meeting](#status-meeting)
- [Free dan Premium Plan](#free-dan-premium-plan)
- [Perintah Development](#perintah-development)
- [Struktur Project](#struktur-project)
- [Troubleshooting](#troubleshooting)
- [Catatan Implementasi Saat Ini](#catatan-implementasi-saat-ini)
- [Deployment](#deployment)

---

## Fitur Utama

- Sign up dan sign in menggunakan email/password.
- Social login melalui GitHub dan Google.
- Membuat, mengubah, menghapus, dan mencari AI Agent.
- Menentukan nama dan instruksi khusus untuk setiap AI Agent.
- Membuat meeting dan memilih AI Agent yang akan digunakan.
- Video/audio meeting menggunakan Stream Video.
- Pre-call lobby untuk mengecek kamera dan mikrofon.
- AI Agent bergabung ke sesi meeting menggunakan OpenAI Realtime melalui Stream.
- Transkripsi meeting otomatis dalam Bahasa Indonesia.
- Closed caption otomatis.
- Recording meeting otomatis dengan konfigurasi 1080p.
- Pembuatan ringkasan meeting menggunakan GPT-4o.
- Penyimpanan transcript dan recording URL.
- Tampilan hasil meeting berupa:
  - Ringkasan.
  - Transkrip percakapan.
  - Rekaman.
  - Tanya AI.
- Tanya-jawab pasca meeting berdasarkan ringkasan dan konteks meeting.
- Subscription dan customer portal menggunakan Polar.
- Free usage limit untuk Agent dan Meeting.

---

## Tech Stack

### Frontend

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS 4
- Radix UI
- TanStack Query
- TanStack Table
- React Hook Form
- Zod

### Backend / API

- Next.js App Router
- tRPC 11
- Better Auth
- Drizzle ORM
- Neon Serverless PostgreSQL

### AI dan Realtime

- OpenAI
- OpenAI Realtime API melalui Stream
- Stream Video
- Stream Chat
- Inngest Agent Kit
- Inngest

### Billing

- Polar
- Better Auth Polar integration

---

## Arsitektur Singkat

```text
Browser
   |
   |-- Next.js UI
   |-- Better Auth
   |-- tRPC + TanStack Query
   |
   v
Next.js Server
   |
   |-- Drizzle ORM ----------> Neon PostgreSQL
   |
   |-- Stream Video ---------> Video / Audio / Recording / Transcript
   |-- Stream Chat ----------> Post-meeting chat
   |
   |-- OpenAI ---------------> Realtime AI Agent + GPT-4o
   |
   |-- Inngest -------------> Transcript processing + summary
   |
   `-- Polar ----------------> Subscription / premium state
```

Endpoint penting:

```text
/api/auth/*      Better Auth
/api/trpc/*      tRPC
/api/webhook     Stream webhook
/api/inngest     Inngest function endpoint
```

---

## Persyaratan

Sebelum menjalankan project, siapkan:

- Git.
- Node.js LTS dan npm.
- PostgreSQL database. Project saat ini menggunakan Neon PostgreSQL.
- Akun OpenAI.
- Akun Stream dengan Video dan Chat.
- Akun Polar Sandbox.
- Akun Inngest jika ingin menjalankan workflow production.
- OAuth App GitHub dan Google jika ingin menggunakan social login.
- ngrok atau tunnel lain untuk menerima webhook saat development lokal.

Periksa environment lokal:

```bash
node -v
npm -v
git --version
```

---

## Instalasi

### 1. Clone repository

```bash
git clone https://github.com/jikrilar/meet-ai.git
cd meet-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Buat file environment

Project belum menyediakan `.env.example`, sehingga buat `.env.local` secara manual pada root project.

```text
meet-ai/
├── .env.local
├── package.json
├── drizzle.config.ts
└── src/
```

Gunakan template pada bagian [Konfigurasi Environment](#konfigurasi-environment).

### 4. Sinkronkan schema database

Setelah `DATABASE_URL` dikonfigurasi:

```bash
npm run db:push
```

### 5. Jalankan aplikasi

```bash
npm run dev
```

Buka:

```text
http://localhost:3000
```

Untuk mendapatkan seluruh workflow meeting, lanjutkan konfigurasi **Stream webhook** dan **Inngest** pada bagian berikutnya.

---

## Konfigurasi Environment

Buat `.env.local` dengan struktur berikut:

```env
# Database
DATABASE_URL="postgresql://..."

# Better Auth
BETTER_AUTH_SECRET="replace-with-a-strong-random-secret"
BETTER_AUTH_URL="http://localhost:3000"

# OAuth - GitHub
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# OAuth - Google
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# OpenAI
OPENAI_API_KEY=""

# Stream Video
NEXT_PUBLIC_STREAM_VIDEO_API_KEY=""
STREAM_VIDEO_SECRET_KEY=""

# Stream Chat
NEXT_PUBLIC_STREAM_CHAT_API_KEY=""
STREAM_CHAT_SECRET_KEY=""

# Polar
POLAR_ACCESS_TOKEN=""

# Inngest - biasanya diperlukan saat deployment/production
INNGEST_EVENT_KEY=""
INNGEST_SIGNING_KEY=""
```

Variabel yang direferensikan secara langsung oleh source code project adalah:

| Variable | Kegunaan |
| --- | --- |
| `DATABASE_URL` | Koneksi PostgreSQL untuk Drizzle/Neon. |
| `GITHUB_CLIENT_ID` | OAuth GitHub. |
| `GITHUB_CLIENT_SECRET` | OAuth GitHub. |
| `GOOGLE_CLIENT_ID` | OAuth Google. |
| `GOOGLE_CLIENT_SECRET` | OAuth Google. |
| `OPENAI_API_KEY` | AI realtime, summary, dan post-meeting chat. |
| `NEXT_PUBLIC_STREAM_VIDEO_API_KEY` | Stream Video client. |
| `STREAM_VIDEO_SECRET_KEY` | Stream Video server. |
| `NEXT_PUBLIC_STREAM_CHAT_API_KEY` | Stream Chat client/server configuration. |
| `STREAM_CHAT_SECRET_KEY` | Stream Chat server. |
| `POLAR_ACCESS_TOKEN` | Mengakses customer, subscription, dan product Polar. |

`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `INNGEST_EVENT_KEY`, dan `INNGEST_SIGNING_KEY` tidak dipanggil secara eksplisit di source project, tetapi merupakan konfigurasi runtime yang lazim digunakan oleh Better Auth dan Inngest. Sesuaikan dengan environment dan dashboard service yang digunakan.

> Jangan commit `.env.local`. File `.env*` sudah termasuk dalam `.gitignore` project.

> Hanya variable dengan prefix `NEXT_PUBLIC_` yang boleh terekspos ke browser. Jangan pernah menggunakan secret key pada variable publik.

---

## Konfigurasi Database

Project menggunakan **PostgreSQL** melalui Neon dan Drizzle ORM.

Schema utama berada di:

```text
src/db/schema.ts
```

Database berisi tabel autentikasi serta data utama aplikasi:

- `user`
- `session`
- `account`
- `verification`
- `agents`
- `meetings`

### Setup Neon

1. Buat project/database PostgreSQL di Neon.
2. Salin connection string.
3. Masukkan ke `.env.local`:

```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
```

4. Push schema:

```bash
npm run db:push
```

### Database Studio

Untuk melihat dan mengedit data melalui Drizzle Studio:

```bash
npm run db:studio
```

---

## Konfigurasi Authentication

Meet AI menggunakan **Better Auth** dengan tiga metode login:

- Email dan password.
- GitHub.
- Google.

Konfigurasi berada di:

```text
src/lib/auth.ts
```

### Email dan Password

Sudah diaktifkan pada konfigurasi Better Auth dan dapat digunakan tanpa OAuth provider.

### GitHub OAuth

Isi:

```env
GITHUB_CLIENT_ID="your-client-id"
GITHUB_CLIENT_SECRET="your-client-secret"
```

Untuk development lokal, callback Better Auth berada di bawah route `/api/auth`. Konfigurasikan OAuth App sesuai base URL aplikasi, misalnya callback GitHub:

```text
http://localhost:3000/api/auth/callback/github
```

### Google OAuth

Isi:

```env
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

Callback lokal:

```text
http://localhost:3000/api/auth/callback/google
```

Saat deployment, ganti `localhost:3000` dengan domain production dan perbarui authorized callback URL pada provider OAuth.

Better Auth juga terintegrasi dengan Polar. Ketika user baru dibuat, konfigurasi saat ini akan membuat customer Polar secara otomatis.

---

## Konfigurasi Stream Video dan Chat

Stream merupakan komponen inti aplikasi karena digunakan untuk:

- Video/audio call.
- Recording.
- Transcription.
- Closed caption.
- AI participant.
- Post-meeting chat.

Isi environment berikut:

```env
NEXT_PUBLIC_STREAM_VIDEO_API_KEY=""
STREAM_VIDEO_SECRET_KEY=""
NEXT_PUBLIC_STREAM_CHAT_API_KEY=""
STREAM_CHAT_SECRET_KEY=""
```

### Webhook

Webhook aplikasi berada di:

```text
POST /api/webhook
```

Saat development lokal, endpoint harus dapat diakses dari internet agar Stream dapat mengirim event.

Project memiliki script:

```bash
npm run dev:webhook
```

Script tersebut saat ini menjalankan ngrok menggunakan reserved domain berikut:

```text
anthropolatric-dallas-overmasterful.ngrok-free.app
```

Jika domain tersebut tidak tersedia pada akun ngrok Anda, gunakan tunnel sendiri:

```bash
ngrok http 3000
```

Lalu gunakan URL publik yang diberikan ngrok, misalnya:

```text
https://your-domain.ngrok-free.app/api/webhook
```

Konfigurasikan URL tersebut sebagai webhook pada Stream.

Webhook project menangani event berikut:

```text
call.session_started
call.session_participant_left
call.session_ended
call.transcription_ready
call.recording_ready
message.new
```

Event-event tersebut digunakan untuk mengubah status meeting, menghubungkan AI Agent, menyimpan transcript/recording, memulai Inngest processing, dan merespons chat setelah meeting.

---

## Konfigurasi OpenAI

Isi:

```env
OPENAI_API_KEY="your-openai-api-key"
```

OpenAI digunakan pada tiga bagian utama.

### 1. AI Agent saat meeting

Ketika Stream mengirim `call.session_started`, aplikasi menghubungkan AI Agent ke OpenAI Realtime melalui Stream.

Instruksi AI berasal dari field `instructions` pada Agent yang dipilih untuk meeting.

### 2. Ringkasan meeting

Setelah transcript tersedia, Inngest menjalankan summarizer menggunakan:

```text
gpt-4o
```

Prompt summarizer saat ini meminta hasil ringkasan dalam **Bahasa Indonesia**.

### 3. Tanya AI setelah meeting

Pada meeting yang sudah selesai, user dapat mengirim pesan pada tab **Tanya AI**. Model mendapatkan konteks dari:

- Ringkasan meeting.
- Instruksi Agent.
- Beberapa pesan terakhir pada chat.
- Pertanyaan terbaru user.

Respons saat ini juga menggunakan GPT-4o.

---

## Konfigurasi Inngest

Inngest digunakan untuk memproses transcript dan membuat summary tanpa menahan request webhook utama.

Function berada di:

```text
src/inngest/functions.ts
```

Endpoint Inngest:

```text
/api/inngest
```

### Development lokal

Jalankan Next.js terlebih dahulu:

```bash
npm run dev
```

Kemudian pada terminal lain jalankan Inngest Dev Server dan arahkan ke endpoint aplikasi:

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

Ketika Stream mengirim event `call.transcription_ready`, aplikasi mengirim event:

```text
meetings/processing
```

Inngest kemudian:

1. Mengambil transcript dari URL Stream.
2. Parse transcript JSONL.
3. Mencocokkan speaker dengan user atau AI Agent.
4. Mengirim transcript ke summarizer GPT-4o.
5. Menyimpan summary ke database.
6. Mengubah meeting menjadi `completed`.

Untuk production, konfigurasikan Inngest sesuai environment production dan pastikan endpoint `/api/inngest` dapat diakses.

---

## Konfigurasi Polar

Polar digunakan untuk subscription dan pembatasan free plan.

Isi:

```env
POLAR_ACCESS_TOKEN="your-polar-access-token"
```

Implementasi saat ini menggunakan:

```text
server: "sandbox"
```

pada:

```text
src/lib/polar.ts
```

Artinya gunakan **Polar Sandbox token dan products** untuk konfigurasi saat ini.

Aplikasi mengambil recurring products dari Polar dan menampilkannya pada halaman:

```text
/upgrade
```

User dapat:

- Melakukan checkout.
- Melihat plan aktif.
- Membuka customer portal.
- Mengubah/manage subscription.

Untuk menjalankan upgrade flow, buat setidaknya satu recurring product pada Polar Sandbox.

---

## Menjalankan Aplikasi

Untuk development utama:

```bash
npm run dev
```

Aplikasi tersedia pada:

```text
http://localhost:3000
```

Untuk workflow lengkap, biasanya gunakan tiga proses:

### Terminal 1 - Next.js

```bash
npm run dev
```

### Terminal 2 - Public webhook tunnel

Jika reserved ngrok domain pada project tersedia:

```bash
npm run dev:webhook
```

atau gunakan tunnel Anda sendiri:

```bash
ngrok http 3000
```

### Terminal 3 - Inngest Dev Server

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

Setelah itu pastikan Stream webhook diarahkan ke public URL `/api/webhook`.

---

## Workflow Penggunaan Website

### 1. Buat Akun / Login

User dapat login dengan:

- Email/password.
- GitHub.
- Google.

Setelah berhasil login, user dapat mengakses dashboard, Agents, Meetings, dan Upgrade.

### 2. Buat AI Agent

Buka halaman:

```text
/agents
```

Buat Agent dengan dua data utama:

- **Name** - nama AI Agent.
- **Instructions** - persona, tugas, atau aturan perilaku AI selama meeting.

Contoh instruksi:

```text
Anda adalah product consultant. Tanyakan kebutuhan user secara terstruktur,
berikan penjelasan singkat, dan rangkum keputusan penting selama diskusi.
```

Agent dapat digunakan kembali pada beberapa meeting.

### 3. Buat Meeting

Buka:

```text
/meetings
```

Buat meeting dengan:

- Nama meeting.
- AI Agent yang akan digunakan.

Saat meeting dibuat, backend juga membuat Stream Video call untuk meeting tersebut.

Konfigurasi call saat ini otomatis mengaktifkan:

- Transcription Bahasa Indonesia.
- Closed caption.
- Recording 1080p.

Meeting baru memiliki status:

```text
upcoming
```

### 4. Mulai Meeting

Buka detail meeting kemudian klik:

```text
Mulai pertemuan
```

User akan masuk ke halaman call dan melihat lobby.

Di lobby:

1. Izinkan browser mengakses kamera dan mikrofon.
2. Aktif/nonaktifkan kamera atau mikrofon sesuai kebutuhan.
3. Klik **Gabung Panggilan**.

Setelah call dimulai, Stream mengirim event `call.session_started`. Backend kemudian:

1. Mengubah status meeting menjadi `active`.
2. Mengambil AI Agent yang dipilih.
3. Menghubungkan Agent ke OpenAI Realtime.
4. Menggunakan `instructions` Agent sebagai system instructions untuk sesi AI.

### 5. Jalankan Percakapan

Selama meeting:

- User berkomunikasi melalui Stream Video.
- AI Agent menjadi participant AI pada call.
- Stream menjalankan transcription dan closed caption.
- Stream merekam sesi secara otomatis.

### 6. Akhiri Meeting

Ketika call diakhiri:

1. Stream mengirim `call.session_ended`.
2. Status meeting berubah menjadi `processing`.
3. Stream menyiapkan transcript dan recording.
4. `call.transcription_ready` menyimpan transcript URL dan memicu Inngest.
5. `call.recording_ready` menyimpan recording URL.
6. Inngest membuat summary dengan GPT-4o.
7. Status berubah menjadi `completed` setelah summary selesai disimpan.

### 7. Lihat Hasil Meeting

Meeting dengan status `completed` memiliki empat tab:

#### Ringkasan

Menampilkan summary AI dalam format Markdown beserta informasi meeting dan durasi.

#### Transkrip Percakapan

Menampilkan transcript hasil meeting dengan informasi speaker.

#### Rekaman

Memutar video recording dari Stream.

#### Tanya AI

User dapat bertanya mengenai meeting yang baru selesai.

AI akan menggunakan ringkasan meeting sebagai sumber konteks utama dan tetap mengikuti instruksi Agent yang digunakan selama sesi.

Jika informasi yang ditanyakan tidak terdapat dalam summary, prompt aplikasi saat ini meminta AI untuk menyampaikan bahwa informasi tersebut tidak tersedia.

---

## Workflow Teknis Meeting

```text
User membuat Agent
       |
       v
User membuat Meeting
       |
       |-- DB: status = upcoming
       `-- Stream Video call dibuat
       |
       v
User klik "Mulai pertemuan"
       |
       v
Lobby -> Gabung Panggilan
       |
       v
Stream: call.session_started
       |
       |-- Meeting = active
       `-- OpenAI Realtime Agent connected
       |
       v
Meeting berlangsung
       |
       |-- transcription auto-on
       |-- closed caption auto-on
       `-- recording auto-on
       |
       v
User mengakhiri call
       |
       v
Stream: call.session_ended
       |
       `-- Meeting = processing
       |
       +-----------------------------+
       |                             |
       v                             v
transcription_ready            recording_ready
       |                             |
       |                             `-- save recordingUrl
       |-- save transcriptUrl
       `-- send Inngest event
                   |
                   v
            fetch transcript
                   |
                   v
            GPT-4o summary
                   |
                   v
            Meeting = completed
                   |
                   v
     Summary / Transcript / Recording / Tanya AI
```

---

## Status Meeting

Database mendukung status:

| Status | Arti |
| --- | --- |
| `upcoming` | Meeting telah dibuat tetapi belum dimulai. |
| `active` | Meeting sedang berlangsung. |
| `processing` | Call selesai dan hasil meeting sedang diproses. |
| `completed` | Summary selesai dan hasil meeting dapat ditinjau. |
| `cancelled` | Status cancellation tersedia pada schema/UI. |

Flow normal aplikasi:

```text
upcoming -> active -> processing -> completed
```

---

## Free dan Premium Plan

Project menerapkan limit untuk user tanpa subscription aktif:

```text
Maximum Free Agents   : 10
Maximum Free Meetings : 10
```

Limit didefinisikan pada:

```text
src/modules/premium/constants.ts
```

Ketika membuat Agent atau Meeting, backend mengecek:

1. Jumlah Agent user.
2. Jumlah Meeting user.
3. Active subscription dari Polar.

Jika user mencapai batas free dan tidak memiliki subscription aktif, pembuatan data baru akan ditolak.

Subscription aktif membuka pembatasan tersebut melalui `premiumProcedure`.

---

## Perintah Development

### Development server

```bash
npm run dev
```

Menggunakan Next.js dengan Turbopack.

### Production build

```bash
npm run build
```

### Start production server

```bash
npm run start
```

### ESLint

```bash
npm run lint
```

### Push database schema

```bash
npm run db:push
```

### Drizzle Studio

```bash
npm run db:studio
```

### ngrok webhook tunnel

```bash
npm run dev:webhook
```

Perhatikan bahwa script ini menggunakan reserved ngrok domain yang hard-coded pada `package.json`.

---

## Struktur Project

```text
meet-ai/
├── auth-schema.ts
├── drizzle.config.ts
├── package.json
├── public/
└── src/
    ├── app/
    │   ├── (auth)/
    │   │   ├── sign-in/
    │   │   └── sign-up/
    │   ├── (dashboard)/
    │   │   ├── agents/
    │   │   ├── meetings/
    │   │   └── upgrade/
    │   ├── api/
    │   │   ├── auth/
    │   │   ├── inngest/
    │   │   ├── trpc/
    │   │   └── webhook/
    │   └── call/
    ├── components/
    ├── db/
    │   ├── index.ts
    │   └── schema.ts
    ├── inngest/
    │   ├── client.ts
    │   └── functions.ts
    ├── lib/
    │   ├── auth.ts
    │   ├── auth-client.ts
    │   ├── polar.ts
    │   ├── stream-chat.ts
    │   └── stream-video.ts
    ├── modules/
    │   ├── agents/
    │   ├── auth/
    │   ├── call/
    │   ├── dashboard/
    │   ├── meetings/
    │   └── premium/
    └── trpc/
```

Project menggunakan pendekatan modular. Logic untuk satu domain biasanya dikelompokkan di `src/modules/<domain>` dan terdiri dari schema, server procedure, hooks, types, dan UI.

---

## Troubleshooting

### `DATABASE_URL` error atau database tidak terhubung

Pastikan connection string benar:

```env
DATABASE_URL="postgresql://..."
```

Kemudian:

```bash
npm run db:push
```

### Table tidak ditemukan

Schema database belum disinkronkan.

```bash
npm run db:push
```

### Social login GitHub/Google gagal

Periksa:

- Client ID.
- Client Secret.
- OAuth callback URL.
- `BETTER_AUTH_URL`.
- Domain development/production yang didaftarkan pada provider.

### AI Agent tidak masuk ke meeting

Periksa:

- Stream webhook sudah mengarah ke `/api/webhook`.
- Webhook dapat diakses dari internet.
- `call.session_started` diterima.
- Stream Video API key/secret benar.
- `OPENAI_API_KEY` benar.
- Agent yang dipilih masih tersedia di database.

### Local webhook tidak bekerja

Script `npm run dev:webhook` menggunakan domain ngrok statis.

Jika domain tersebut tidak dimiliki/aktif pada akun Anda, jalankan:

```bash
ngrok http 3000
```

Kemudian update Stream webhook URL menggunakan domain baru.

### Meeting terus berada pada status `processing`

Periksa:

- Event `call.transcription_ready` diterima webhook.
- Transcript URL berhasil disimpan.
- Inngest Dev Server atau Inngest production aktif.
- Endpoint `/api/inngest` dapat diakses.
- `OPENAI_API_KEY` valid.
- Log Inngest untuk function `meetings/processing`.

### Recording tidak tampil

Periksa apakah Stream mengirim event:

```text
call.recording_ready
```

Meeting membutuhkan `recordingUrl` agar video dapat diputar pada tab Rekaman.

### Tab Tanya AI tidak mendapatkan balasan

Periksa:

- `NEXT_PUBLIC_STREAM_CHAT_API_KEY`.
- `STREAM_CHAT_SECRET_KEY`.
- Event Stream Chat `message.new` diarahkan ke `/api/webhook`.
- Meeting berstatus `completed`.
- Summary meeting tersedia.
- `OPENAI_API_KEY` valid.

### Tidak dapat membuat Agent atau Meeting baru

Free user dibatasi maksimal:

- 10 Agents.
- 10 Meetings.

Jika batas tercapai, gunakan subscription Polar aktif atau hapus data development yang sudah tidak diperlukan.

### Upgrade page error

Pastikan:

- `POLAR_ACCESS_TOKEN` valid.
- Token berasal dari environment Sandbox karena client saat ini menggunakan `server: "sandbox"`.
- Customer berhasil dibuat.
- Terdapat recurring product aktif pada Polar Sandbox.

---

## Catatan Implementasi Saat Ini

Beberapa detail penting pada codebase saat ini:

1. **Polar masih menggunakan Sandbox**

   `src/lib/polar.ts` menggunakan `server: "sandbox"`. Jangan menganggap billing sudah menggunakan production environment.

2. **Free limit saat ini adalah 10 Agent dan 10 Meeting**

   Nilai berada pada `src/modules/premium/constants.ts`.

3. **Transkripsi dikonfigurasi untuk Bahasa Indonesia**

   Meeting dibuat dengan transcription language `id`, mode `auto-on`, dan closed caption `auto-on`.

4. **Recording otomatis menggunakan kualitas 1080p**

   Konfigurasi diterapkan saat Stream call dibuat.

5. **Ringkasan menggunakan GPT-4o dan Bahasa Indonesia**

   Prompt summarizer di `src/inngest/functions.ts` meminta output berbahasa Indonesia.

6. **Tombol "Batalkan pertemuan" belum terhubung ke mutation cancellation**

   UI tombol tersedia pada state `upcoming`, tetapi handler yang diberikan dari `MeetingIdView` saat ini masih kosong. Jangan mengandalkan fitur cancellation sebelum implementasinya diselesaikan.

7. **Script webhook development memiliki domain ngrok hard-coded**

   Sesuaikan `dev:webhook` pada `package.json` jika repository dijalankan pada akun/ngrok domain lain.

8. **Project belum memiliki `.env.example`**

   Gunakan template environment pada README ini sebagai referensi awal dan sesuaikan credential masing-masing service.

---

## Deployment

Aplikasi dapat di-deploy ke platform yang mendukung Next.js, misalnya Vercel.

Checklist deployment:

1. Set seluruh environment variable pada hosting platform.
2. Gunakan PostgreSQL/Neon production database.
3. Sinkronkan schema database secara terkontrol.
4. Jalankan production build:

```bash
npm run build
```

5. Update OAuth callback GitHub dan Google ke domain production.
6. Update `BETTER_AUTH_URL` ke domain production.
7. Update Stream webhook menjadi:

```text
https://your-production-domain.com/api/webhook
```

8. Pastikan endpoint Inngest production tersedia:

```text
https://your-production-domain.com/api/inngest
```

9. Set OpenAI API key production.
10. Jika billing akan digunakan secara nyata, pindahkan konfigurasi Polar dari Sandbox ke environment production secara sengaja dan gunakan credential production.
11. Jangan mengekspos `STREAM_*_SECRET_KEY`, `OPENAI_API_KEY`, `POLAR_ACCESS_TOKEN`, OAuth secrets, atau database credentials ke client.

> Project saat ini menggunakan `drizzle-kit push` sebagai workflow database yang tersedia melalui `npm run db:push`. Untuk deployment production yang lebih matang, pertimbangkan workflow migration yang terkontrol sebelum melakukan perubahan schema.

---

## Repository

```text
https://github.com/jikrilar/meet-ai
```
