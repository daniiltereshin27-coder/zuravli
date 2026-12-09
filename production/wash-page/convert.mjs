import sharp from 'sharp';
const names = ['mitt','wheels','drying','interior','keys','clean-car'];
for (const n of names) {
  const w = n === 'clean-car' ? 1920 : 1200;
  const info = await sharp(`production/wash-page/${n}.png`).resize({width: w, withoutEnlargement: true}).webp({quality: 80}).toFile(`public/media/wash/${n}.webp`);
  console.log(n, info.width + 'x' + info.height, info.size);
}
