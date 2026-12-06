const artistProfiles = [
  {
    id: 'artist1',
    name: 'The Henna Studio',
    category: 'Mehendi',
    speciality: 'Bridal & Arabic Mehendi',
    location: 'Jaipur',
    price: 2500,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1604608672516-1f5a4c1a6f6a?w=700',
    description: 'A Jaipur-based mehendi artist creating detailed bridal and Arabic designs for celebrations and special occasions.',
    workTitle: 'Bridal mehendi design',
    workDescription: 'Intricate henna patterns that combine traditional motifs with personalized details.'
  },
  {
    id: 'artist2',
    name: 'Creative Canvas',
    category: 'Painting',
    speciality: 'Canvas & Custom Paintings',
    location: 'Jaipur',
    price: 1800,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700',
    description: 'An independent painting studio making original canvas art and custom pieces for homes, gifts, and events.',
    workTitle: 'Custom canvas painting',
    workDescription: 'A made-to-order painting developed around your chosen subject, colors, and canvas size.'
  },
  {
    id: 'artist3',
    name: 'Ink Stories',
    category: 'Tattoo',
    speciality: 'Minimal & Custom Tattoos',
    location: 'Delhi',
    price: 1200,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1565058379802-bbe93b2f703a?w=700',
    description: 'A Delhi tattoo artist focused on thoughtful, custom designs, from minimal linework to small personal illustrations.',
    workTitle: 'Minimal custom tattoo',
    workDescription: 'A custom tattoo concept designed with you and adapted to your preferred placement and size.'
  },
  {
    id: 'artist4',
    name: 'Sketchbook Studio',
    category: 'Sketching',
    speciality: 'Portrait & Charcoal Sketches',
    location: 'Jaipur',
    price: 900,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700',
    description: 'A portrait studio creating hand-drawn charcoal and pencil sketches from photos or in-person sittings.',
    workTitle: 'Charcoal portrait',
    workDescription: 'A hand-finished portrait sketch with a focus on expressive details and natural shading.'
  },
  {
    id: 'artist5',
    name: 'Frame & Focus',
    category: 'Photography',
    speciality: 'Wedding & Event Photography',
    location: 'Mumbai',
    price: 5000,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=700',
    description: 'A Mumbai photography team documenting weddings, events, and the candid moments in between.',
    workTitle: 'Event photography',
    workDescription: 'A photography session planned around your event, with edited digital images included.'
  },
  {
    id: 'artist6',
    name: 'Rhythm Events',
    category: 'DJ & Music',
    speciality: 'Wedding & Party DJ',
    location: 'Jaipur',
    price: 7000,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1571266028243-d220c9c3b7e5?w=700',
    description: 'A Jaipur DJ and music team bringing customized playlists and sound for weddings and private parties.',
    workTitle: 'Wedding and party DJ',
    workDescription: 'A music set tailored to your event, schedule, and guest preferences.'
  }
];

export const demoCategories = [
  { id: 'mehendi', name: 'Mehendi' },
  { id: 'painting', name: 'Painting' },
  { id: 'tattoo', name: 'Tattoo' },
  { id: 'sketching', name: 'Sketching' },
  { id: 'photography', name: 'Photography' },
  { id: 'dj-music', name: 'DJ & Music' }
];

const demoAvailability = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  .map(day => ({
    id: day,
    day,
    slots: ['10:00 AM', '2:00 PM', '5:00 PM']
  }));

export const artists = artistProfiles.map(artist => ({
  ...artist,
  categories: demoCategories.filter(category => category.name === artist.category),
  postalCode: artist.location === 'Jaipur' ? '302001' : artist.location === 'Delhi' ? '110001' : '400050',
  services: [{
    id: `${artist.id}-service`,
    name: artist.speciality,
    description: artist.description,
    price: artist.price,
    duration: '2 hours'
  }],
  portfolio: [{
    id: `${artist.id}-work`,
    image: artist.image,
    caption: artist.workTitle,
    price: artist.price
  }],
  availability: demoAvailability
}));
