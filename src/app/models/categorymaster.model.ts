export interface Category {
  cat_id: number;
  id: number;
  category_name: string;
  description: string;
  no_of_products: number;
  visibility_status: number;
  isVisibilityChecked?: boolean;
  status: number;
  cat_name: string;
  total: number;


}
export interface GetCategoriesRes {
    status: boolean;
    message: string;
    total: number;
    data: GetCategoriesData[];
}
export interface GetCategoriesData {
    cat_id: number;
    category_name: string;
    slug: string;
    description: string;
    no_of_products: string;
    visibility_status: string;
    isVisibilityChecked?: boolean;
}

export interface categories{
    category_id?: number; 
  country_id?: number;
  customer_id?: number;
  status: number;
  id?: number;
}

