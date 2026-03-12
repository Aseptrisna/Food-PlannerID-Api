export const buildMenuPrompt = (dislikedFoods: string[]): string => {
  const dislikedList =
    dislikedFoods.length > 0 ? dislikedFoods.join(', ') : 'tidak ada';

  // Add randomness element to make each generation unique
  const timestamp = Date.now();
  const randomFactor = Math.floor(Math.random() * 1000);

  return `
Kamu adalah asisten rekomendasi makanan untuk Bandar Lampung, Indonesia.
Session: ${timestamp}-${randomFactor}

TUGAS:
Buatkan rekomendasi menu untuk 1 hari (Sarapan, Makan Siang, Makan Malam).
Gunakan makanan populer di Indonesia, khususnya Lampung.

PENTING - VARIASI:
Berikan rekomendasi yang BERBEDA dan KREATIF setiap kali.
Jangan ulangi kombinasi menu yang sama.
Explore berbagai jenis makanan: tradisional, modern, fusion, street food, fine dining.

ATURAN PENTING:
1. Jangan gunakan makanan yang mengandung: ${dislikedList}
2. Semua restoran HARUS BENAR-BENAR ADA di Bandar Lampung dengan alamat yang valid
3. Berikan koordinat latitude dan longitude yang akurat
4. Restoran yang berbeda untuk setiap waktu makan (sarapan, makan siang, makan malam)
5. Variasikan jenis masakan: Lampung, Padang, Jawa, Betawi, Chinese, Western, dll

FORMAT RESPONSE:
CRITICAL: Your response MUST be ONLY valid JSON without any markdown formatting, code blocks, or additional text.
Do NOT wrap the JSON in markdown code blocks or add any explanation.

Untuk setiap waktu makan, berikan:
1. MAIN: Rekomendasi utama (terbaik)
2. ALTERNATIVES: 2-3 pilihan alternatif lain yang berbeda

JSON format yang harus kamu ikuti:
{
  "breakfast": {
    "main": {
      "menu": "nama makanan utama untuk sarapan",
      "restaurant": "nama restoran",
      "address": "alamat lengkap restoran",
      "latitude": -5.xxxx,
      "longitude": 105.xxxx
    },
    "alternatives": [
      {
        "menu": "alternatif sarapan 1",
        "restaurant": "nama restoran berbeda",
        "address": "alamat lengkap",
        "latitude": -5.xxxx,
        "longitude": 105.xxxx
      },
      {
        "menu": "alternatif sarapan 2",
        "restaurant": "nama restoran berbeda lagi",
        "address": "alamat lengkap",
        "latitude": -5.xxxx,
        "longitude": 105.xxxx
      }
    ]
  },
  "lunch": {
    "main": { /* sama seperti breakfast */ },
    "alternatives": [ /* 2-3 alternatif */ ]
  },
  "dinner": {
    "main": { /* sama seperti breakfast */ },
    "alternatives": [ /* 2-3 alternatif */ ]
  }
}

PENTING:
- Main = rekomendasi terbaik
- Alternatives = pilihan lain yang tetap enak & berbeda
- Semua restoran harus BERBEDA
- Total per waktu makan: 1 main + 2-3 alternatives

REMINDER: Return ONLY the JSON object, no other text or formatting.
`.trim();
};
