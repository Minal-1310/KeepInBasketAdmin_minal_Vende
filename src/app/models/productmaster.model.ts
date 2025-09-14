export interface product {
  data: any;
    id: number;
  product_id: number;
  product_name: string;
  category_name: string;
  current_price: number;
  last_updated_date: string;
  status: number;
  name: string;
  maximum_order_place: number;
  minimum_order_place: number;
  thumbnail_product_image: string;
  product_images: string;
  category: string;
  description: string;
  countryId: number;
  total: number

}
export interface GetProductListData {
    product_id?: string;
    product_name: string;
    category_name: string;
    current_price: any;
    country_flag: string;
    category_id: number;
    country_name: string;
    last_updated_date?: string;
    product_stock_status?: number;
    status?: number;
    isVisibilityChecked?: boolean;
    price_update_date?: string;
    id?: string;
    previous_price: string;
    product_image: string;
}

export const DEFAULT_GET_PRODUCT_LIST_DATA: GetProductListData = {
    product_name: "",
    category_name: "",
    current_price: "",
    country_flag: "",
    category_id: 0,
    country_name: "",
    previous_price: "",
    product_image: ""
}
export interface GetProductPriceLogsRes {
    status: boolean;
    message: string;
    data: GetProductPriceLogsData[];
}
export interface GetProductPriceLogsData {
    price: string;
    date_of_update: string;
}

export interface ExportProductPriceLogsRes {
    filePath: string;
    status:  boolean;
    message?: string;
}