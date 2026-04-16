const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const NUM_FRAMES = 120;
const DIRS = [
  { path: 'public/images/window-hero', width: 1920, height: 1080, text: 'Desktop Frame' },
  { path: 'public/images/mobile-hero', width: 800, height: 1600, text: 'Mobile Frame' }
];

async function generate() {
  for (const dir of DIRS) {
    if (!fs.existsSync(dir.path)) {
      fs.mkdirSync(dir.path, { recursive: true });
    }
    
    console.log(`Generating sequence for ${dir.path}...`);
    for (let i = 1; i <= NUM_FRAMES; i++) {
        // Create an interesting colorful background gradient based on frame number
        const hue = (i * 3) % 360;
        
        const svg = `
            <svg width="${dir.width}" height="${dir.height}" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="hsl(${hue}, 80%, 15%)"/>
                <text x="50%" y="50%" font-family="Arial" font-weight="bold" font-size="120" text-anchor="middle" fill="#FFFFFF" dy=".3em">
                    ${dir.text} ${i}
                </text>
            </svg>
        `;
        
        await sharp(Buffer.from(svg))
            .webp({ quality: 80 })
            .toFile(path.join(dir.path, `${i}.webp`));
            
        if (i % 30 === 0) console.log(`Created frame ${i}`);
    }
  }
}

generate().catch(console.error);
