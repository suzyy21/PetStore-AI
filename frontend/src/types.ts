// TypeScript veri tipleri tanımı. C# modellerimizle eşleşiyor.

export interface Category {
  id: number;
  name: string;
}

export interface Pet {
  id: number;
  name: string;
  species: string;
  breed: string;
  age: string;
  gender: string;
  price: number;
  status: string;
  description: string;
  imageUrl: string;
  categoryId: number;
}

export interface Order {
  id: number;
  petId: number;
  pet?: Pet;
  quantity: number;
  orderDate: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface AIRecommendation {
  petId: number;
  name: string;
  reason: string;
}
