import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config'; 

const adapter = new PrismaMariaDb({
    host: 'gateway01.ap-northeast-1.prod.aws.tidbcloud.com',
    port: 4000,
    user: 'f1hDdmtSAm1FvZz.root',
    password: 'gCZWwa6mqSQSqAaO',
    database: 'techstore',
    connectionLimit: 5,
    connectTimeout: 5000, 
    ssl: {
        rejectUnauthorized: false
    }
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Заполнение базы');

  const categories = [
    { slug: 'AUDIO', name: 'Audio', image: 'images/picture-one.jpg' },
    { slug: 'PHOTOGRAPHY', name: 'Photography', image: 'images/picture-three.jpg' },
    { slug: 'COMPUTERS', name: 'Computers', image: 'images/picture-four.jpg' },
    { slug: 'WEARABLES', name: 'Wearables', image: 'images/picture-five.jpg' },
    { slug: 'TABLETS', name: 'Tablets', image: 'images/picture-six.jpg' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log('Категории добавлены');

  const products = [
    {
      title: 'Portable Bluetooth Speaker',
      description: 'Take your music anywhere with this powerful portable speaker. Delivers rich, immersive sound with deep bass. Waterproof design perfect for outdoor adventures and pool parties.',
      price: 129.99,
      rating: 3.5,
      reviewsCount: 327,
      images: JSON.stringify(['images/picture-one.jpg', 'images/picture-one.jpg', 'images/picture-one.jpg']),
      stockQuantity: 50,
      keyHighlights: JSON.stringify({ OutputPower: '20W', BatteryLife: '15 hours', WaterRating: 'IPX7' }),
      specifications: JSON.stringify({ OutputPower: '20W', BatteryLife: '15 hours', WaterRating: 'IPX7', Bluetooth: '5.2', Range: '30 meters', Charging: 'USB-C' }),
      categoryId: 1, 
    },
    {
      title: 'Premium Wireless Headphones',
      description: 'Experience immersive audio with our premium wireless headphones. Featuring advanced noise cancellation, 40-hour battery life, and studio-quality sound.',
      price: 299.99,
      oldPrice: 374.99,
      rating: 5,
      reviewsCount: 327,
      images: JSON.stringify(['images/picture-two.jpg', 'images/picture-two.jpg', 'images/picture-two.jpg']),
      stockQuantity: 30,
      keyHighlights: JSON.stringify({ BatteryLife: '40 hours', Connectivity: 'Bluetooth 5.3', NoiseCancellation: 'Active ANC' }),
      specifications: JSON.stringify({ BatteryLife: '40 hours', Connectivity: 'Bluetooth 5.3', NoiseCancellation: 'Active ANC', DriverSize: '40mm', Weight: '250g', ChargingTime: '2 hours' }),
      categoryId: 1, 
    },
    {
      title: 'Professional DSLR Camera',
      description: 'Capture stunning images with this professional-grade DSLR camera. Features a full-frame sensor, 4K video recording, and exceptional low-light performance.',
      price: 2499.99,
      oldPrice: 3125.99,
      rating: 5,
      reviewsCount: 327,
      images: JSON.stringify(['images/picture-three.jpg', 'images/picture-three.jpg', 'images/picture-three.jpg']),
      stockQuantity: 10,
      keyHighlights: JSON.stringify({ Sensor: '45MP Full-Frame', Video: '4K 60fps', ISORange: '100-51200' }),
      specifications: JSON.stringify({ Sensor: '45MP Full-Frame', Video: '4K 60fps', ISORange: '100-51200', AutofocusPoints: '693', BurstSpeed: '10 fps', Display: '3.2" Tilting Touchscreen' }),
      categoryId: 2, 
    },
    {
      title: 'Professional Laptop Pro',
      description: 'Powerful performance meets sleek design in this professional laptop. Equipped with the latest processor, stunning display, and all-day battery life.',
      price: 1899.99,
      oldPrice: 2373.99,
      rating: 4.5,
      reviewsCount: 327,
      images: JSON.stringify(['images/picture-four.jpg', 'images/picture-four.jpg', 'images/picture-four.jpg']),
      stockQuantity: 15,
      keyHighlights: JSON.stringify({ Processor: 'Intel Core i9', RAM: '32GB DDR5', Storage: '1TB SSD' }),
      specifications: JSON.stringify({ Processor: 'Intel Core i9', RAM: '32GB DDR5', Storage: '1TB SSD', Display: '15.6" 4K OLED', Graphics: 'NVIDIA RTX 4060', Battery: '12 hours' }),
      categoryId: 3, 
    },
    {
      title: 'Smart Fitness Watch Ultra',
      description: 'Track your fitness goals with precision and style. Features advanced health monitoring, GPS tracking, and a vibrant always-on display.',
      price: 449.99,
      oldPrice: 561.99,
      rating: 4,
      reviewsCount: 327,
      images: JSON.stringify(['images/picture-five.jpg', 'images/picture-five.jpg', 'images/picture-five.jpg']),
      stockQuantity: 40,
      keyHighlights: JSON.stringify({ Display: '1.9" AMOLED', BatteryLife: '7 days', WaterResistance: '50m' }),
      specifications: JSON.stringify({ Display: '1.9" AMOLED', BatteryLife: '7 days', WaterResistance: '50m', GPS: 'Built-in', HealthSensors: 'Heart Rate, SpO2, ECG', Compatibility: 'iOS & Android' }),
      categoryId: 4, 
    },
    {
      title: 'Ultra-Thin Tablet Pro',
      description: 'Experience productivity and entertainment on a stunning display. This ultra-thin tablet features powerful performance, all-day battery, and support for stylus input.',
      price: 799.99,
      rating: 4.5,
      reviewsCount: 327,
      images: JSON.stringify(['images/picture-six.jpg', 'images/picture-six.jpg', 'images/picture-six.jpg']),
      stockQuantity: 20,
      keyHighlights: JSON.stringify({ Display: '12.9" Liquid Retina', Processor: 'M2 Chip', Storage: '256GB' }),
      specifications: JSON.stringify({ Display: '12.9" Liquid Retina', Processor: 'M2 Chip', Storage: '256GB', RAM: '8GB', Battery: '10 hours', StylusSupport: 'Yes' }),
      categoryId: 5, 
    },
  ];

  for (const prod of products) {
    await prisma.product.create({
      data: prod,
    });
  }
  console.log('Товары добавлены');

  await prisma.promoCode.upsert({
    where: { code: 'SAVE10' },
    update: {},
    create: { code: 'SAVE10', discountPercentage: 10, isActive: true },
  });
  console.log('Промокод SAVE10 добавлен');

  console.log('База данных успешно заполнена!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });