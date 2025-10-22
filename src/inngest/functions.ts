import JSONL from "jsonl-parse-stringify";
import { createAgent, openai, TextMessage } from "@inngest/agent-kit";
import { inngest } from "@/inngest/client";
import { StreamTranscriptItem } from "@/modules/meetings/types";
import { db } from "@/db";
import { agents, meetings, user } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

const summarizer = createAgent({
  name: "summarizer",
  system: `
Kamu adalah seorang **ahli peringkas**. Tulislah seluruh keluaran **hanya dalam bahasa Indonesia**.  
Kamu menulis konten yang mudah dibaca, ringkas, dan sederhana.  
Kamu akan diberikan transkrip sebuah pertemuan dan perlu meringkasnya sesuai instruksi berikut.

Gunakan struktur Markdown berikut untuk setiap keluaran:

### Ringkasan Umum  
Berikan ringkasan yang rinci, menarik, dan menyeluruh mengenai isi sesi.  
Fokus pada fitur utama, alur kerja pengguna, dan poin penting yang dibahas.  
Tulis dengan gaya naratif menggunakan kalimat lengkap.  
Soroti aspek unik atau kekuatan dari produk, platform, atau pembahasan.

### Catatan  
Rinci konten utama ke dalam bagian tematis dengan rentang waktu.  
Setiap bagian harus meringkas poin penting, aksi, atau demo dalam format poin-poin.

Contoh:

#### Nama Bagian  
- Poin utama atau demo ditampilkan di sini  
- Wawasan penting lainnya atau interaksi  
- Alat lanjutan atau penjelasan yang diberikan  

#### Bagian Selanjutnya  
- Fitur X secara otomatis melakukan Y  
- Penyebutan integrasi dengan Z
  `.trim(),
  model: openai({ model: "gpt-4o", apiKey: process.env.OPENAI_API_KEY }),
});

export const meetingsProcessing = inngest.createFunction(
  { id: "meetings/processing" },
  { event: "meetings/processing" },
  async ({ event, step }) => {
    // const response = await step.fetch(event.data.transcriptUrl);

    const response = await step.run("fetch-transcript", async () => {
      return fetch(event.data.transcriptUrl).then((res) => res.text());
    });

    const transcript = await step.run("parse-transcript", async () => {
      return JSONL.parse<StreamTranscriptItem>(response);
    });

    const transcriptWithSpeakers = await step.run("add-speaker", async () => {
      const speakerIds = [
        ...new Set(transcript.map((item) => item.speaker_id)),
      ];

      const userSpeakers = await db
        .select()
        .from(user)
        .where(inArray(user.id, speakerIds))
        .then((users) =>
          users.map((user) => ({
            ...user,
          }))
        );

      const agentSpeakers = await db
        .select()
        .from(agents)
        .where(inArray(agents.id, speakerIds))
        .then((agents) =>
          agents.map((agent) => ({
            ...agent,
          }))
        );

      const speakers = [...userSpeakers, ...agentSpeakers];

      return transcript.map((item) => {
        const speaker = speakers.find(
          (speaker) => speaker.id === item.speaker_id
        );

        if (!speaker) {
          return {
            ...item,
            user: {
              name: "Unknown",
            },
          };
        }

        return {
          ...item,
          user: {
            name: speaker.name,
          },
        };
      });
    });

    const { output } = await summarizer.run(
      "Summarize the following transcript: " +
        JSON.stringify(transcriptWithSpeakers)
    );

    await step.run("save-summary", async () => {
      await db
        .update(meetings)
        .set({
          summary: (output[0] as TextMessage).content as string,
          status: "completed",
        })
        .where(eq(meetings.id, event.data.meetingId));
    });
  }
);
