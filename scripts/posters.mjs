import sharp from 'sharp';
for(const [name,file] of Object.entries({finish:'07-finish',entry:'01-entry',foam:'03-foam'})){
 const path='production/frames/'+file+'.png';await sharp(path).webp({quality:88}).toFile('public/media/'+name+'.webp');
 if(name==='finish') await sharp(path).extract({left:612,top:0,width:1052,height:936}).resize(840).webp({quality:88}).toFile('public/media/mobile.webp');
}
