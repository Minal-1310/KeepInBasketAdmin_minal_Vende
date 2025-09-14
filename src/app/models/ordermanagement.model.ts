export interface Order {
  order_id: number;
  customer_name: string;
  order_date: string;
  total_price: number;
  grand_total: number;
  order:number;
  order_status: number;
  order_ref_id: string;
  whatsapp_number: number;
  email: string;
  perferred_delivery_date: string;
  product_images: any;
  country_flag: any;
  thumbnail_product_image: any;
  product_name: string;
  order_items: any;
  product_quantity:number;
  qty: number;
  price: number;
  Sumoflist:any;
  address: string;
  city:string;
  state: string;
  zip_code: string;
  special_instruction: string;
  payment_mode: string;
  payment_status: string;
  data: GetOrderListData[];
}
export interface GetOrderListData {
    invoice: string;
    order_id: number;
    order_ref_id: string;
    customer_name: string;
    order_date: string;
    order_status: number;
    total_price: string;
    grand_total: string;
    status_name: string;
    delivery_date: string;
    created_at: string;
    excepted_delivery_date?: string;
    shipped_date?: string;
    cancelled_date?: string;
    payment_status?: number;
    payment_mode?: string;
}
export interface GetOrderListRes {
    status: boolean;
    total: number;
    message: string;
    data: GetOrderListData[];
}
export const DEFAULT_GET_ORDER_LIST_DATA: GetOrderListData =  {
    order_id: 0,
    order_ref_id: "",
    customer_name: "",
    order_date: "",
    order_status: 0,
    total_price: "",
    grand_total: "",
    status_name: "",
    delivery_date: "",
    created_at: "",
    invoice: "",
}