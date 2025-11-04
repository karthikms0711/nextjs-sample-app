// app/data/properties.ts
export type Property = {
  id: number | string;
  title: string;
  type: string;
  price: number;
  lat: number;
  lng: number;
  image: string;
  description?: string;
};

export const properties: Property[] = [
  {
    id: 1,
    title: "Modern Apartment",
    type: "Apartment",
    price: 50000,
    lat: 12.9141,
    lng: 74.856,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGFHCwSrsVmYeHFB45UPbLy-xdECEXO5Q97w&s",
    description:
      "A stylish 2BHK apartment in the heart of the city featuring a spacious living area, balcony with skyline views, and modern kitchen. Perfect for young professionals.",
  },
  {
    id: 2,
    title: "Beachside Villa",
    type: "Villa",
    price: 120000,
    lat: 12.91,
    lng: 74.845,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&q=80&auto=format&fit=crop",
    description:
      "Luxury 4BHK villa with private pool, ocean view, and landscaped garden. Just a short walk from the beach — ideal for family retreats or premium rentals.",
  },
  {
    id: 3,
    title: "City Studio",
    type: "Studio",
    price: 35000,
    lat: 12.918,
    lng: 74.86,
    image: "https://www.studiobell.ca/assets/images/_header/studiobell_crbrandonwallis.jpg",
    description:
      "Compact and cozy studio apartment located near tech parks and shopping centers. Fully furnished, with modern interiors and great city connectivity.",
  },
];
