# Little for you — for Nomi 🤍

Номиодоо зориулсан жижигхэн, interactive romantic website.

## Код

- **Passcode: `1111`**

## Юу багтсан бэ

1. **Unlock screen** — 4 оронтой код, iPhone-д зориулсан том keypad.
2. **Intro** — “Миний хайр Номиодоо зориулав” + доош гүйлгэх урилга.
3. **Захиа** — хуучин бор цаасан дээр гараар бичсэн мэт захиа. Envelope дээр дарж нээнэ, доод талын товчоор хаана.
4. **Дурсамжууд** — `assets/img` доторх бүх 29 зураг, гараар бичсэн caption-той. Зураг дээр дарж томруулж, swipe хийж үзэж болно. Дунд нь жижигхэн дурсамжийн тэмдэглэл байна.
5. **Кино** — 3 богино video, кино театрын дэлгэц маягаар. Дэлгээн дээр дарж тоглуулна.
6. **Дуу хоолой** — `Recording.m4a`-г ашигласан voice player, waveform-той.
7. **Finale** — “I LOVE YOU TO THE MOON AND BACK”, “SOME LILY”, цагаан lily цэцэг, унаж буй petals.

Нэмэлтээр: одтой тэнгэр, ambient piano, scroll reveal, chapter navigation, iPhone safe-area дэмжлэг.

## Локалаар нээх

`index.html`-ийг шууд нээхэд зарим browser video/audio-г хязгаарлаж болно. Тиймээс жижиг server ашиглах нь дээр:

```powershell
cd "C:\Users\User\OneDrive\Desktop\my bby\web"
npx serve .
```

Дараа нь terminal-д гарсан local URL-ийг нээнэ.

## Vercel дээр host хийх

```powershell
cd "C:\Users\User\OneDrive\Desktop\my bby\web"
npx vercel
```

Эхний удаад Vercel account-аа холбоно. Дараа нь production-д:

```powershell
npx vercel --prod
```

`vercel.json` нь assets-д урт cache тавьсан тул дахин deploy хийхэд асуудалгүй.

Deploy хийсний дараа `index.html` доторх `og:image`-ийг бүтэн хаяг болгож солих нь дээр (жишээ нь `https://your-site.vercel.app/assets/img/og.jpg`) — тэгвэл Facebook/Instagram-д preview зураг зөв харагдана.

## Файлын бүтэц

```
web/
├── index.html
├── vercel.json
├── css/
│   ├── base.css
│   ├── story.css
│   ├── cinema.css
│   └── responsive.css
├── js/
│   └── app.js
└── assets/
    ├── img/          # 29 зураг + video poster + og preview
    └── media/        # 3 video + voice note
```

## Өөрчлөх

- **Код солих:** `js/app.js` дотор `const CODE = "1111";`
- **Захиа солих:** `index.html` дотор `letter-overlay` хэсгийн `<p>`-нүүд.
- **Caption солих:** `js/app.js` дотор `PHOTOS` array.
- **Зураг нэмэх:** `assets/img` дотор хийгээд `PHOTOS` array-д нэмнэ.
- **Video солих:** `assets/media/moment-01.mp4` гэх мэт файлуудыг солино.
- **Voice солих:** `assets/media/voice-nomi.m4a`.

Made with love, for Nomi. 🤍
