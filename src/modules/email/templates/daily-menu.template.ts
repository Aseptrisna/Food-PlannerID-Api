import { DailyMenuRecommendation } from '../../ai/ai.service';

export const buildDailyMenuEmail = (
  userName: string,
  menu: DailyMenuRecommendation,
  date: Date,
): string => {
  const formattedDate = date.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: #4CAF50;
      color: white;
      padding: 20px;
      text-align: center;
      border-radius: 5px;
    }
    .meal-card {
      background-color: #f9f9f9;
      border-left: 4px solid #4CAF50;
      padding: 15px;
      margin: 20px 0;
      border-radius: 5px;
    }
    .meal-title {
      color: #4CAF50;
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 10px;
    }
    .meal-info {
      margin: 5px 0;
    }
    .restaurant-name {
      font-weight: bold;
      color: #555;
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      color: #777;
      font-size: 12px;
    }
    .button {
      display: inline-block;
      padding: 10px 20px;
      background-color: #4CAF50;
      color: white;
      text-decoration: none;
      border-radius: 5px;
      margin-top: 10px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🍽️ Menu Hari Ini</h1>
    <p>${formattedDate}</p>
  </div>

  <p>Halo ${userName},</p>
  <p>Berikut adalah rekomendasi menu untuk hari ini di Bandar Lampung:</p>

  <div class="meal-card">
    <div class="meal-title">🌅 Sarapan</div>
    <div class="meal-info"><strong>⭐ Rekomendasi Utama:</strong> ${menu.breakfast.main.menu}</div>
    <div class="meal-info">
      <span class="restaurant-name">📍 ${menu.breakfast.main.restaurant}</span>
    </div>
    <div class="meal-info">${menu.breakfast.main.address}</div>
    ${menu.breakfast.alternatives.length > 0 ? `
      <div class="meal-info" style="margin-top: 10px;"><strong>Pilihan Lain:</strong></div>
      ${menu.breakfast.alternatives.map(alt => `
        <div class="meal-info" style="margin-left: 10px;">
          • ${alt.menu} - ${alt.restaurant}
        </div>
      `).join('')}
    ` : ''}
  </div>

  <div class="meal-card">
    <div class="meal-title">☀️ Makan Siang</div>
    <div class="meal-info"><strong>⭐ Rekomendasi Utama:</strong> ${menu.lunch.main.menu}</div>
    <div class="meal-info">
      <span class="restaurant-name">📍 ${menu.lunch.main.restaurant}</span>
    </div>
    <div class="meal-info">${menu.lunch.main.address}</div>
    ${menu.lunch.alternatives.length > 0 ? `
      <div class="meal-info" style="margin-top: 10px;"><strong>Pilihan Lain:</strong></div>
      ${menu.lunch.alternatives.map(alt => `
        <div class="meal-info" style="margin-left: 10px;">
          • ${alt.menu} - ${alt.restaurant}
        </div>
      `).join('')}
    ` : ''}
  </div>

  <div class="meal-card">
    <div class="meal-title">🌙 Makan Malam</div>
    <div class="meal-info"><strong>⭐ Rekomendasi Utama:</strong> ${menu.dinner.main.menu}</div>
    <div class="meal-info">
      <span class="restaurant-name">📍 ${menu.dinner.main.restaurant}</span>
    </div>
    <div class="meal-info">${menu.dinner.main.address}</div>
    ${menu.dinner.alternatives.length > 0 ? `
      <div class="meal-info" style="margin-top: 10px;"><strong>Pilihan Lain:</strong></div>
      ${menu.dinner.alternatives.map(alt => `
        <div class="meal-info" style="margin-left: 10px;">
          • ${alt.menu} - ${alt.restaurant}
        </div>
      `).join('')}
    ` : ''}
  </div>

  <div class="footer">
    <p>Selamat menikmati makanan Anda! 😊</p>
    <p>
      <em>FoodPlannerID - Rekomendasi Menu Harian Bandar Lampung</em>
    </p>
    <p style="margin-top: 10px;">
      <small>
        Anda menerima email ini karena Anda berlangganan notifikasi email dari FoodPlannerID.
      </small>
    </p>
  </div>
</body>
</html>
  `.trim();
};
