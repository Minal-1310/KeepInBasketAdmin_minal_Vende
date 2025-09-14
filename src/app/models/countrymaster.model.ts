export interface Country {
  id: number;
  country_id:number;
  country_name: string;
  code: string;
  country_flag: string;
  status: number;
}
export interface GetCountryListData {
    id: number;
    country_name: string;
    code: string;
    country_flag: string;
    status: number;
    isVisibilityChecked?: boolean;
}