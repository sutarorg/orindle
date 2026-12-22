// Taxonomy configuration, not user-generated marketplace inventory.
export const categories: { name: string; slug: string; image: string; description: string }[] = [
  { name: 'Mobiles', slug: 'mobiles', image: '/categories/mobiles.webp', description: 'Phones and accessories' },
  { name: 'Electronics', slug: 'electronics', image: '/categories/electronics.webp', description: 'Computers and electronics' },
  { name: 'Vehicles', slug: 'vehicles', image: '/categories/vehicles.webp', description: 'Cars, two-wheelers and more' },
  { name: 'Furniture', slug: 'furniture', image: '/categories/furniture.webp', description: 'Furniture for your home' },
  { name: 'Home & Living', slug: 'home-living', image: '/categories/home-living.webp', description: 'Home essentials and decor' },
  { name: 'Jobs', slug: 'jobs', image: '/categories/jobs.webp', description: 'Local opportunities' },
  { name: 'Kids', slug: 'kids', image: '/categories/kids.webp', description: 'Items for children and families' },
  { name: 'Fashion', slug: 'fashion', image: '/categories/fashion.webp', description: 'Clothing, shoes and accessories' },
  { name: 'Sports & Hobbies', slug: 'sports-hobbies', image: '/categories/sports-hobbies.webp', description: 'Sports, crafts and hobbies' },
  { name: 'Tools & Services', slug: 'tools-services', image: '/categories/tools-services.webp', description: 'Tools and local services' },
];
export const cities = ['Pune', 'Mumbai', 'Bengaluru', 'New Delhi', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Kolkata', 'Jaipur'];
export const listingSourceStatus = 'No live listing source is connected yet. Listings will appear here when marketplace data is available.';
export const pricing = [
  { name: 'Free', price: '₹0', cadence: 'forever', emphasis: false, benefits: ['Up to 10 active listings at one time', 'Up to 5 photos per listing', 'Standard search placement', 'Basic seller profile', 'Buyer enquiries, Call and WhatsApp', 'Manage and edit your ads'] },
  { name: 'Premium', price: '₹499', cadence: 'per month', emphasis: true, benefits: ['Up to 30 active listings at one time', 'Up to 5 photos per listing', 'Featured placement, clearly labelled', 'Dedicated seller storefront', 'Buyer enquiries, Call and WhatsApp', 'Listing views and enquiry analytics', 'Priority customer support'] },
];
