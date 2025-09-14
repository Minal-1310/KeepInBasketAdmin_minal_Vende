export interface DashboardData {
type: string;
created_at: any;
order_status: string;
customer_name: string;
order_ref_id: string;
total_order: number;
total_price: string;
pending_order_count: number;
order_list: DashboardOrderList[];
graphCount: DashboardGraphCount[];
}
export interface DashboardOrderList {
    order_id: number;
    customer_name: string;
    order_status: string;
    total_price: string;
    created_at: string;
    order_ref_id: string;
}
export interface DashboardGraphCount {
    delivery: number;
    pending: number;
    confirm: number;
}
export const DEFAULT_DASHBOARD_ORDER_LIST: DashboardOrderList = {
    order_id: 0,
    customer_name: "",
    order_status: "",
    total_price: "",
    created_at: "",
    order_ref_id: ""
}
export const DEFAULT_DASHBOARD_GRAPH_COUNT: DashboardGraphCount = {
    delivery: 0,
    pending: 0,
    confirm: 0
}
export const DEFAULT_DASHBOARD_DATA: DashboardData = {
    order_ref_id: "",
    total_order: 0,
    total_price: "",
    pending_order_count: 0,
    order_list: [DEFAULT_DASHBOARD_ORDER_LIST],
    graphCount: [DEFAULT_DASHBOARD_GRAPH_COUNT],
    created_at: undefined,
    order_status: "",
    customer_name: "",
    type: ""
}