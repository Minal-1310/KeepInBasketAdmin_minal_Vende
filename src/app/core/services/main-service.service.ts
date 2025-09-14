import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, retry, takeUntil } from 'rxjs';
import { Order } from '../../models/ordermanagement.model';
import { Category } from '../../models/categorymaster.model';
import { Country } from '../../models/countrymaster.model';
import { product } from '../../models/productmaster.model';

export interface ChangePrice {
  // Define properties according to your API response
  id: number;
  product_name: string;
  category_name: string;
  price: number;
  country_flag: string;
  previous_price: number;
  current_price: number;
}

export interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  phone_no: number;
  profile_pic: string;
  whatsapp_no: number;
  email: string;
  total_order: number;
  last_order_date: string;
  total_revenue: number;
  visibilty_status: string;
  city: string;
  zipcode: string;
  addresses: string;x
  state: string;
  password: string;
 
}
export interface Address{
  customer_id:number;
 full_name:string;
 mobile_number: number;
 address: string;
 zip_code: number;
 country:string;
 city:string;
 state: string;
}

@Injectable({
  providedIn: 'root',
})
export class MainServiceService {
  imageBaseUrl: any;
  patchValue(arg0: { product_name: any; category_id: any; price: any; }) {
    throw new Error('Method not implemented.');
  }
  

  updateOrderDetails(formData: FormData): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN')|| '';
    const url = `${this.apiUrl}/orderEditDetails`;
    const body = {formData };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Order[] }>(url, body, { headers })
      .pipe(map((res) => res.data));
    
  }
  isLoading() {
    // throw new Error('Method not implemented.');
  }
  private apiUrl = 'https://keepinbasket.ortdemo.com/api';

    //dashboard 
  getdashboardlist(page: number, search:string,showLoad): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/dashboard`;
    const body = {page , search,showLoad};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }
  
// order-management
  constructor(private http: HttpClient) {}
  getOrderlist(page: any,search: string = '',order_status: number,filter_date:string, showLoad:boolean): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getOrderlist`;
    const body = { page, search, order_status,filter_date,showLoad };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers })
      // .pipe(map((res) => res.data));
  }
   editOrder(order_id:number= 0,payment_mode:string, payment_status: number,order_status:number,invoice: File): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/orderEditDetails`;
    const body = {order_id, payment_mode, payment_status, order_status, invoice};
    const headers = new HttpHeaders({
      // Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers })
      // .pipe(map((res) => res.data));
  }
getOrderInfoById(order_id: number): Observable<Order[]> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/orderViewDetails`;
    const body = { order_id };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Order[] }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }

  //category master
  getCategories(product_id:number= 0,page: number = 1, search: string = ''): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getCategories`;
    const body = { page, search };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers })
      .pipe(map((res) => res));
  }

  exportCategoryExcel():Observable<any>{
      const TOKEN = localStorage.getItem('TOKEN') || '';
      const url = `${this.apiUrl}/excelExportCategory`;

      const headers =  new HttpHeaders({
        // Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        Authorization: `Bearer ${TOKEN}`,
      });
      return this.http.post(url,{},{headers});
      
  }
  uploadCategoryExcel(formData: FormData):Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/excelImportCategory`; 

  const headers = new HttpHeaders({
    Authorization: `Bearer ${TOKEN}`,
  });

  return this.http.post(url, formData, { headers });
}

getActiveCategory(category_id: number = 0,country_id: number = 1,page: number=1,search: string = ''): Observable<product[]> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getActiveCategories`;
    const body = { category_id, country_id,page, search };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: product[] }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }

    updateCategoryStatus(category_id: number | string, status: number): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/updateCategoryStatusById`; 
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json'
  });
  const body = {category_id:category_id,status: status};
  console.log('Request Body:', body);

  return this.http.post(url, body, { headers });
}

// upload product excel
   exportProductExcel():Observable<any>{
      const TOKEN = localStorage.getItem('TOKEN') || '';
      const url = `${this.apiUrl}/excelExportProducts`;

      const headers =  new HttpHeaders({
        // Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        Authorization: `Bearer ${TOKEN}`,
      });
      return this.http.post(url,{},{headers});
      
  }
  uploadProductExcel(formData: FormData):Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    console.log('Form Data:', formData);
    console.log('Token:', TOKEN);
    const url = `${this.apiUrl}/importProduct`; 

  const headers = new HttpHeaders({
    Authorization: `Bearer ${TOKEN}`,
  });

  return this.http.post(url, formData, { headers });
} 
 exportProductpriceLogs(product_id:number):Observable<any>{
      const TOKEN = localStorage.getItem('TOKEN') || '';
      const url = `${this.apiUrl}/exportProductPriceLogs`;
      const body = { product_id };
      const headers =  new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
      });
      return this.http.post(url,body,{headers});
      
  }

  getProductList(
    category_id: number = 0,
    country_id: number = 0,
    page: number = 1,
    search: string = ''
  ): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getProductlist`;
    const body = { category_id,country_id, page, search };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers })
      .pipe(map((res) => res));
  }
  getProductInfoById(id: number): Observable<product> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getProductById`;
    const body = { id };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: product }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }
  updateProductStatus(product_id: number | string, status: number): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/updateProductStatusById`; 
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json'
  });
  const body = {id:product_id,status};

  return this.http.post(url, body, { headers });
}

   addNewProduct(formData): Promise<boolean> {
    return new Promise((resolve) => {
   const TOKEN = localStorage.getItem('TOKEN') || '';
    this.http.post(`${this.apiUrl}/createProduct`,
formData,{headers:{"Accept":"application/json","Authorization":`Bearer ${TOKEN}`}})
      .subscribe((response: any) => {
        console.log('API Response:', response);
     
      }, error => {
        
        console.error('Error:', error);
      });
  resolve (true);

    });
  }
    updateproduct( formData:FormData): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/updateProduct`; 
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${TOKEN}`,
    // 'Content-Type': 'application/json'
  });
  // const body = {formData};

  return this.http.post(url, formData, { headers });
}


     downloadproductExcel(formData: FormData):Observable<Blob>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    console.log('Form Data:', formData);
    console.log('Token:', TOKEN);
    const url = `${this.apiUrl}/excelExportProductsInfo`; 
    console.log('URL:', url);

  const headers = new HttpHeaders({
    Authorization: `Bearer ${TOKEN}`,
  });

  return this.http.post(url, formData, { headers, responseType: 'blob' });
}
  //country-master 
  getcountrylist( country_id:number, page: number = 1, search: string = ''): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getcountrylist`;
    const body = { country_id,page, search };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Country[] }>(url, body, { headers })
      .pipe(map((res) => res));
  }
  getCountries(id: number = 0,country_name: string,code: number): Observable<product[]> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getcountries`;
    const body = { id, country_name,code };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: product[] }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }
 updateCountryStatus(category_id: number | string, status: number): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/updateCategoryStatusById`; 
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json'
  });
  const body = {category_id:category_id,status: status};
  console.log('Request Body:', body);

  return this.http.post(url, body, { headers });
}  
addNewcountry(country_name: string, country_code: string, country_flag: File): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  console.log('Token:', TOKEN);
  const url = `${this.apiUrl}/createCountry`;

  const body = new FormData();
  body.append('country_name', country_name);
  body.append('country_code', country_code);
  body.append('country_flag', country_flag); 

  const headers = new HttpHeaders({
    Authorization: `Bearer ${TOKEN}`,
  });

  return this.http.post(url, body, { headers });
}
   getCountryById(country_id: number): Observable<Country[]> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getCountryById`;
    const body = {country_id};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Country[] }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }
  
  updateCountryById(formData: FormData): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/updateCountry`;

  const headers = new HttpHeaders({
    Authorization: `Bearer ${TOKEN}`,
  });

  return this.http.post(url, formData, { headers });
} 

   deleteCountryById(country_id: number): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/deleteCountryById`;
    const body = { country_id };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  } 
  //customer-management
  getCustomers(customer_id:number= 0,page: number = 1, search: string = ''): Observable<any> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getCustomers`;
    const body = { customer_id,page, search };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Customer[] }>(url, body, { headers })
      .pipe(map((res) => res));
  }

  addCustomer(
    first_name: string,
    last_name: string,
    contact_number: number,
    whatsapp_number: number,
    email: string,
    password: number,
    profile: string,
    zipcode: number,
    country: string,
    state: string,
    city: string,
    address: string
  ) {
    console.log(first_name);

    const TOKEN = localStorage.getItem('TOKEN') || '';
    const response = this.http
      .post(
        'https://keepinbasket.ortdemo.com/api/add_customer',
        {
          first_name: first_name,
          last_name: last_name,
          contact_number: contact_number,
          whatsapp_number: whatsapp_number,
          email: email,
          password: password,
          profile: profile,
          zipcode: zipcode,
          country: country,
          state: state,
          city: city,
          address: address,
        },
        {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${TOKEN}`,
          },
        }
      )
      .subscribe(
        (response) => {
          console.log('Api Response:', response);
        },
        (error) => {
          console.error('Error:', error);
        }
      );
    console.log(response);
  }

  getCustomerInfoById(customer_id: number): Observable<Customer> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getParticularCustomerInfo`;
    const body = { customer_id };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Customer }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }

  updateCustomer( first_name: string,
    last_name: string,
    contact_number: number,
    whatsapp_number: number,
    email: string,
    customer_id: number,
    ): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/update_customer_info`; 
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json'
  });
  const body = { first_name: first_name,
          last_name: last_name,
          contact_number: contact_number,
          whatsapp_number: whatsapp_number,
          email: email,
          customer_id: customer_id};

  return this.http.post(url, body, { headers });
}

 updateCustomerStatus(customer_id: number | string, status: number): Observable<any> {
  const TOKEN = localStorage.getItem('TOKEN') || '';
  const url = `${this.apiUrl}/activationStatus`; 
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json'
  });
  const body = {customer_id:customer_id,status: status};
  console.log('Request Body:', body);

  return this.http.post(url, body, { headers });
}


  addCustomerAddressById(customer_id: number,full_name:string,mobile_number: number,address: string,
    zip_code: number,country: string,city:string,state: string): Observable<Address[]> {
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/addCustomerAddress`;
    const body = { customer_id ,full_name,mobile_number,address,zip_code,country,city,state};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: Address[] }>(url, body, { headers })
      .pipe(map((res) => res.data));
  }  
//   // add address in customer management
//  addCustomerAddress(formData: FormData): Observable<any> {
//   const TOKEN = localStorage.getItem('TOKEN') || '';
//   const url = `${this.apiUrl}/updateCountry`;

//   const headers = new HttpHeaders({
//     Authorization: `Bearer ${TOKEN}`,
//   });

//   return this.http.post(url, formData, { headers });
// }   
 deleteAddressById(customer_id: number,address_id:number): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/delete_customer_address`;
    const body = { customer_id,address_id };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  } 

  // update customer Details
 updateCustomerAddress(customer_id:number,address_id:number,full_name:string,mobile_no:number,address:string,
  zipcode:number,country:string,state:string,city:string): Observable<any>{
    
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/update_customer_address`;
    const body = {customer_id,address_id,full_name,mobile_no,address,zipcode,country,state,city};
    const headers = new HttpHeaders ({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
    .post <{status: boolean,data: any, errors?: any}> (url,body, {headers});
  }  
 

  // delete category by id
  deleteCategoryById(category_id: number): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/deleteCategoryById`;
    const body = { category_id };
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }  

  //add category
  addnewCategory(category_name: String,description: string):Observable<any>{
    // console.log(category_name);
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/createCategory`;
    const body = {category_name, description};
    const headers =  new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
   return this.http
      .post<{ data: any }>(url, body, { headers });
  }  
  // edit category
  getCategorybyId(cat_id: number) :Observable<any>{
   const TOKEN = localStorage.getItem('TOKEN') || '';
   const url = `${this.apiUrl}/getCategoryById`;
   const body = {id: cat_id};
   const headers =  new HttpHeaders({
    Accept: 'application/json',
    Authorization: `Bearer ${TOKEN}`,
   });
   return this.http
   .post <{data: any}> (url, body,{headers});
  } 

// update Category
  updateCategorybyId(category_id:number,category_name:string,description:string){
    
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/updateCategoryById`;
    const body = {
    category_id: category_id,
    category_name: category_name,
    description: description
    };
    const headers = new HttpHeaders ({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
    .post <{status: boolean,data: any, errors?: any}> (url,body, {headers});
  }  

 
    // delete category by id
  deleteProductById(id: number): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/deleteProductById`;
    const body = { id};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }
//chnage -price
 getChangePricelist(category_id:number,country_id: number,page: number, search:string): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getChangePriceProductlist`;
    const body = {category_id,country_id,page , search};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }
  getChangePrice(product_id:string,country_id: string, current_price: number,price:number): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/changeProductPrice`;
    const body = {product_id,country_id,current_price,price};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }  

    savenewPriceLog(product_id:string,price:number): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/changeProductPrice`;
    const body = {product_id,price};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }

 
getProductPrice(product_id): Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    const url = `${this.apiUrl}/getProductPriceLogs`;
    const body = {product_id};
    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    return this.http
      .post<{ data: any }>(url, body, { headers });
      // .pipe(map((res) => res.data));
  }


// import productprice excel 
 uploadProductpriceExcel(formData: FormData):Observable<any>{
    const TOKEN = localStorage.getItem('TOKEN') || '';
    console.log('Form Data:', formData);
    console.log('Token:', TOKEN);
    const url = `${this.apiUrl}/importProductListwithPrice`; 
    console.log('URL:', url);

  const headers = new HttpHeaders({
    Authorization: `Bearer ${TOKEN}`,
  });

  return this.http.post(url, formData, { headers });
}




}
