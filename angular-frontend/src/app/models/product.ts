export interface Product {

  id: number;

  name: string;

  subCategory?: SubCategory;

  brands: ProductBrand[];

}


export interface ProductBrand {

  id: number;

  brand: Brand;

  sizes: Size[];

}


export interface Brand {

  id: number;

  name: string;

  price: number;

  images: ProductImage[];

}


export interface ProductImage {

  id: number;

  url: string;

}


export interface Size {

  id: number;

  size: string;

  quantity: number;

}


export interface SubCategory {

  id: number;

  name: string;

  category: Category;

}


export interface Category {

  id: number;

  name: string;

}