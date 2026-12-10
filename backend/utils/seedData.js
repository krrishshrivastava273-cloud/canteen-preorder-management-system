require('dotenv').config();
const User = require('../models/User');
const Food = require('../models/Food');
const connectDB = require('../config/db');

const INITIAL_FOODS = [
  {
    name: 'Masala Dosa',
    description: 'Crispy South Indian rice crepe filled with spiced potato masala, served with coconut chutney and sambar.',
    price: 60,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
    availability: true,
  },
  {
    name: 'Paneer Tikka Sandwich',
    description: 'Grilled multigrain sandwich stuffed with marinated paneer cubes, bell peppers, and mint mayo.',
    price: 85,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&auto=format&fit=crop&q=80',
    availability: true,
  },
  {
    name: 'Veg Hakka Noodles',
    description: 'Wok-tossed noodles with crisp cabbage, carrots, capsicum, and authentic Indo-Chinese sauces.',
    price: 95,
    category: 'Meals',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop&q=80',
    availability: true,
  },
  {
    name: 'Chole Bhature',
    description: 'Punjabi-style spicy chickpea curry served with two fluffy golden fried bhaturas and pickled onions.',
    price: 110,
    category: 'Meals',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80',
    availability: true,
  },
  {
    name: 'Cold Coffee with Ice Cream',
    description: 'Chilled blended espresso with creamy milk, chocolate drizzle, and a scoop of vanilla ice cream.',
    price: 70,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&auto=format&fit=crop&q=80',
    availability: true,
  },
  {
    name: 'Samosa (2 Pcs)',
    description: 'Golden crispy pastry triangles stuffed with spiced mashed potatoes and green peas, served with tamarind chutney.',
    price: 35,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
    availability: true,
  },
  {
    name: 'Chocolate Brownie',
    description: 'Warm fudgy dark chocolate brownie topped with roasted walnuts.',
    price: 65,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80',
    availability: false,
  },
];

const seedInitialDataIfEmpty = async () => {
  const foodCount = await Food.countDocuments();
  if (foodCount === 0) {
    await Food.insertMany(INITIAL_FOODS);
    console.log(`Seeded ${INITIAL_FOODS.length} initial canteen food items.`);
  }

  if (process.env.NODE_ENV !== 'production') {
    const demoStudent = await User.findOne({ email: 'student@canteen.com' });
    if (!demoStudent) {
      await User.create({
        name: 'Demo Student',
        email: 'student@canteen.com',
        password: 'password123',
        role: 'student',
      });
      console.log('Seeded default local student account.');
    }

    const demoAdmin = await User.findOne({ email: 'admin@canteen.com' });
    if (!demoAdmin) {
      await User.create({
        name: 'Canteen Admin',
        email: 'admin@canteen.com',
        password: 'password123',
        role: 'admin',
      });
      console.log('Seeded default local admin account.');
    }
  }
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedInitialDataIfEmpty();
      console.log('Database seeding completed successfully.');
      process.exit(0);
    } catch (error) {
      console.error('Database seeding failed:', error);
      process.exit(1);
    }
  })();
}

module.exports = { seedInitialDataIfEmpty, INITIAL_FOODS };
