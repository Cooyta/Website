// scripts/generateIcons.js
// Generate properly sized PWA icons from a source image

import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');

// Icon sizes needed for PWA
const sizes = [192, 512];

// Source image - use favicon or create a simple placeholder
const sourceImage = path.join(publicDir, 'icon-192.png');

async function generateIcons() {
  console.log('Generating PWA icons...');
  
  // Check if source exists
  if (!fs.existsSync(sourceImage)) {
    console.log('Creating placeholder icon...');
    
    // Create a simple SVG placeholder
    const svgPlaceholder = `
      <svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
        <rect width="512" height="512" fill="#3b82f6"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
              font-family="Arial, sans-serif" font-size="280" font-weight="bold" fill="white">
          B
        </text>
      </svg>
    `;
    
    // Generate icons from SVG
    for (const size of sizes) {
      const outputPath = path.join(publicDir, `icon-${size}.png`);
      await sharp(Buffer.from(svgPlaceholder))
        .resize(size, size)
        .png()
        .toFile(outputPath);
      console.log(`  Created ${outputPath}`);
    }
  } else {
    // Resize existing source image
    for (const size of sizes) {
      const outputPath = path.join(publicDir, `icon-${size}.png`);
      await sharp(sourceImage)
        .resize(size, size, { fit: 'contain', background: { r: 10, g: 10, b: 10, alpha: 1 } })
        .png()
        .toFile(outputPath);
      console.log(`  Created ${outputPath}`);
    }
  }
  
  console.log('Done!');
}

generateIcons().catch(console.error);
