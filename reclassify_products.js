import { products } from './products.js';
import fs from 'fs';

const categories = {
  'workspace': [],
  'decor': [],
  'lighting': [],
  'tech-audio': [],
  'edc-tools': []
};

products.forEach(p => {
  const name = p.name.toLowerCase();
  const id = p.id.toLowerCase();
  const tagline = p.tagline.toLowerCase();
  
  let target = 'decor'; // Default fallback

  // 1. LIGHTING (Lamps, light strips, projectors, flashlights, torches, LEDs)
  if (
    name.includes('light') || name.includes('lamp') || name.includes('projector') || 
    name.includes('backlight') || name.includes('flashlight') || name.includes('torch') || 
    name.includes('candle') || name.includes('led') || name.includes('glow') ||
    id.includes('light') || id.includes('lamp') || id.includes('projector') || 
    id.includes('flashlight') || id.includes('torch') || id.includes('led') || id.includes('glow')
  ) {
    target = 'lighting';
  }
  // 2. TECH & AUDIO (Speakers, headphones, earbuds, chargers, power banks, CarPlay, cameras, electronics)
  else if (
    name.includes('speaker') || name.includes('headphone') || name.includes('earbud') || 
    name.includes('mic') || name.includes('sound') || name.includes('charger') || 
    name.includes('power bank') || name.includes('magsafe') || name.includes('carplay') || 
    name.includes('camera') || name.includes('hud') || name.includes('speedometer') || 
    name.includes('printer') || name.includes('bluetooth') || name.includes('wireless charging') || 
    name.includes('wireless charger') || name.includes('adapter') || name.includes('pixelcharge') ||
    id.includes('speaker') || id.includes('headphone') || id.includes('earbud') || 
    id.includes('charger') || id.includes('power-bank') || id.includes('carplay') || 
    id.includes('camera') || id.includes('bluetooth')
  ) {
    target = 'tech-audio';
  }
  // 3. WORKSPACE SYSTEMS (Desk pads, monitor stands, desk organizers, office chairs, desks, phone holders, drawing boards, clips, mounts)
  else if (
    name.includes('desk') || name.includes('chair') || name.includes('mouse') || 
    name.includes('keyboard') || name.includes('monitor') || name.includes('stand') || 
    name.includes('riser') || name.includes('organizer') || name.includes('tray') || 
    name.includes('notebook') || name.includes('pen') || name.includes('pad') || 
    name.includes('board') || name.includes('doodle') || name.includes('suction') || 
    name.includes('holder') || name.includes('clip') || name.includes('mount') ||
    id.includes('desk') || id.includes('chair') || id.includes('stand') || 
    id.includes('organizer') || id.includes('holder') || id.includes('mount')
  ) {
    target = 'workspace';
  }
  // 4. EDC & TOOLS (Multitools, screwdrivers, bits, keys, umbrellas, backpacks, vacuums, inflators, belts, faucets, shower heads, massagers, shavers, whistles, RC cars)
  else if (
    name.includes('tool') || name.includes('pliers') || name.includes('screw') || 
    name.includes('bit set') || name.includes('screwdriver') || name.includes('key') || 
    name.includes('umbrella') || name.includes('backpack') || name.includes('vacuum') || 
    name.includes('sweeper') || name.includes('broom') || name.includes('cleaner') || 
    name.includes('inflator') || name.includes('jump starter') || name.includes('belt') || 
    name.includes('faucet') || name.includes('extender') || name.includes('breaker') || 
    name.includes('cutter') || name.includes('trimmer') || name.includes('massager') || 
    name.includes('shaver') || name.includes('whistle') || name.includes('car') || 
    name.includes('drift') || name.includes('racer') || name.includes('rc') ||
    id.includes('tool') || id.includes('pliers') || id.includes('screwdriver') || 
    id.includes('umbrella') || id.includes('backpack') || id.includes('vacuum') || 
    id.includes('belt') || id.includes('faucet') || id.includes('massager')
  ) {
    target = 'edc-tools';
  }
  // 5. MINIMAL DECOR - Default fallback

  // Direct manual overrides for signature products to ensure perfect sorting
  if (p.id === 'desk-mat') target = 'workspace';
  if (p.id === 'ambient-light') target = 'lighting';
  if (p.id === 'incense-burner') target = 'decor';
  if (p.id === 'wall-clock') target = 'decor';
  if (p.id === 'wireless-charger') target = 'tech-audio';
  if (p.id === 'key-organizer') target = 'edc-tools';
  
  if (p.id === 'artiss-floating-zinc-gray-wall-shelves') target = 'decor';
  if (p.id === 'artiss-minimalist-led-bedside-cabinet') target = 'decor';

  categories[target].push(p);
  p.category = target;
});

Object.keys(categories).forEach(cat => {
  console.log(`Category [${cat}]: ${categories[cat].length} products`);
});

// Let's sample 5 products from each category
console.log("\n--- Sample Products ---");
Object.keys(categories).forEach(cat => {
  console.log(`\nCategory [${cat}]:`);
  categories[cat].slice(0, 5).forEach(p => console.log(`  - ${p.name}`));
});
