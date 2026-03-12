export const buildMenuPrompt = (dislikedFoods: string[]): string => {
  const dislikedList =
    dislikedFoods.length > 0 ? dislikedFoods.join(', ') : 'tidak ada';

  return `
Kamu adalah asisten rekomendasi makanan untuk Bandar Lampung, Indonesia.

TUGAS:
Buatkan rekomendasi menu untuk 1 hari (Sarapan, Makan Siang, Makan Malam).
Gunakan makanan populer di Indonesia, khususnya Lampung.

ATURAN PENTING:
1. Jangan gunakan makanan yang mengandung: ${dislikedList}
2. Semua restoran HARUS BENAR-BENAR ADA di Bandar Lampung dengan alamat yang valid
3. Berikan koordinat latitude dan longitude yang akurat
4. Restoran yang berbeda untuk setiap waktu makan (sarapan, makan siang, makan malam)

FORMAT RESPONSE:
CRITICAL: Your response MUST be ONLY valid JSON without any markdown formatting, code blocks, or additional text.
Do NOT wrap the JSON in markdown code blocks or add any explanation.

JSON format yang harus kamu ikuti:
{
  "breakfast": {
    "menu": "nama makanan untuk sarapan",
    "restaurant": "nama restoran",
    "address": "alamat lengkap restoran",
    "latitude": -5.xxxx,
    "longitude": 105.xxxx
  },
  "lunch": {
    "menu": "nama makanan untuk makan siang",
    "restaurant": "nama restoran",
    "address": "alamat lengkap restoran",
    "latitude": -5.xxxx,
    "longitude": 105.xxxx
  },
  "dinner": {
    "menu": "nama makanan untuk makan malam",
    "restaurant": "nama restoran",
    "address": "alamat lengkap restoran",
    "latitude": -5.xxxx,
    "longitude": 105.xxxx
  }
}

REMINDER: Return ONLY the JSON object, no other text or formatting.
`.trim();
};
