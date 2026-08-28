export interface CartItem {

  id: number;

  productId: number;

  brandId: number;

  quantity: number;

  price: number;

}


export interface Cart {

  id: number;

  uuid: string;

  userId: number | null;

  items: CartItem[];

}