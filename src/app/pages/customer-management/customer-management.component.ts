import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Route, Router, RouterLink } from '@angular/router';
import { Customer, MainServiceService ,Address} from '../../core/services/main-service.service';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { UtilityService } from '../../core/services/utility.service';
import { LoaderService } from '../../shared/loader/loader.service';


@Component({
  selector: 'app-customer-management',
  imports: [ NgFor, FormsModule, ReactiveFormsModule],
  templateUrl: './customer-management.component.html',
  styleUrl: './customer-management.component.css',
})
export class CustomerManagementComponent implements OnInit {
  CUSTOMER_LIST: any[] = [];
  errorMsg = '';
  getCustomerDetailservice: any;
  CUSTOMER_DETAILS: Customer | null = null;
  ADDRESS_DETAILS: any | null;
  EDIT_CUSTOMER: Customer| null = null;
  update_customer!: FormGroup;
  isLoading = false;
  customer: any;
  customer_id:any;
  selectedCustomer: any = null;
  previousStatus: boolean = false;
  pendingVisibilityStatus: boolean = false;
  password:any ;
  searchVal= '';


  // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;

   constructor( private http: HttpClient,
    private fb: FormBuilder,
    private CustomerManagementService:MainServiceService, private router: Router,
    private utilityService:UtilityService,
    private toastr: ToastrService,private loaderService: LoaderService){ };
   ngOnInit(): void {
    this.getCustomers();
    this.initForm();

    // this.getCustomersDetails(),
  }
private initForm(): void{
      this.update_customer = this.fb.group({
      first_name: ['',[Validators.required]],
      last_name: ['',[Validators.required]],
      whatsapp_number: ['',Validators.pattern("^((\\+91-?)|0)?[6-9]\\d{9}$")],
      email: ['',[Validators.required, Validators.maxLength(50),Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$")]],
      password: [''],
      contact_number: ['',[Validators.required, Validators.pattern("^((\\+91-?)|0)?[6-9]\\d{9}$")]],
        })
        
      }
      passwords(password){
        this.password=password;
        console.log(password);
      }
  getCustomers(customer_id:number=0,page: number = 1, search: string = ''): void {
    this.errorMsg = '';
    this.CustomerManagementService.getCustomers(customer_id,page, search).subscribe({
      next: (res: any) => {
        this.CUSTOMER_LIST =res.data.map((customer: any) =>({
          ...customer,
          isChecked : customer.visibilty_status === "1"
        }));

           // pagination
          this.totalItems = res.total;
          this.totalPages = Math.ceil(this.totalItems / 10);
          this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1);

          const start = (this.pageNumber - 1) * this.itemsPerPage;
          const end = start + this.itemsPerPage;
          this.from = this.totalItems == 0 ? 0 : start + 1;
          this.to = end > this.totalItems ? this.totalItems : end;

          this.updateVisiblePages();
          // pagination
          this.loaderService.hide();
      },
      error: (error) => {
        console.error('Error', error);
      }
    });
  }
  
   getCustomersDetails(id: number){
    console.log(id);

   this.errorMsg= '';
  this.CustomerManagementService.getCustomerInfoById(id).subscribe({
    next: (data) =>{
      this.CUSTOMER_DETAILS = data[0];
      this.CUSTOMER_DETAILS.id=id;
      this.loaderService.hide();
    },
    error: (error)=> {
      console.error('Error',error);
    }
  });
  } 

  async updateCustomer(first_name:string,last_name:string,contact_number: number, whatsapp_number:number,
    email:string,customer_id:number ){ 
    this.isLoading= true;
  try{
    const success = await this.CustomerManagementService.updateCustomer(first_name,last_name,contact_number, whatsapp_number,
      email, customer_id);   
     if(success){ 
        this.toastr.success(' Customer Edit  successfully !');
         this.getCustomers();
         this.loaderService.hide();
      }
      else{
        this.toastr.error('failed to Edit successfully!')
      }
  }catch(e:any){

  }}
  
onToggleTemp(customer: any) {
  this.selectedCustomer = customer;
  this.previousStatus = !customer.isChecked; 
  this.pendingVisibilityStatus = customer.isChecked;
}
onConfirmVisibilityChange() {
  if (this.selectedCustomer) {
    const status = this.selectedCustomer.isChecked ? 1 : 0;
    this.CustomerManagementService.updateCustomerStatus(this.selectedCustomer.id, status).subscribe(
      (res) => {
        if (res.status) {
        
          this.selectedCustomer.visibilty_status = status.toString();
        } else {
          
          this.selectedCustomer.isChecked = !this.selectedCustomer.isChecked;
        }
      },
      (error) => {
        this.selectedCustomer.isChecked = !this.selectedCustomer.isChecked;
      }
    );
  }
}

resetSelection() {
  this.selectedCustomer = null;
  this.previousStatus = false;
  this.pendingVisibilityStatus = false;
}
onCancelVisibilityChange() {
  if (this.selectedCustomer) {
    this.selectedCustomer.isChecked = this.previousStatus;
    this.resetSelection();
  }
}

 addeditcustomerpage(type: string,id:any){
  console.log("type"+type)
    if(type == "add"){
         this.utilityService.setLocalStorage("CustmoerDetails", type);
      this.router.navigate(['/admin/add-customer']);
      this.loaderService.hide();
    }
    else{
      let productData = {
        prodId: id,
        prodType: type
      };
      this.utilityService.setLocalStorage("CustmoerDetails", type);
        this.utilityService.setLocalStorage("CustmoerDetailsData", JSON.stringify(productData));
      this.router.navigate(['/admin/add-customer']);
    }   
  }  
    // pagination
changePage(direction: 'prev' | 'next') {
  if (direction === 'prev' && this.pageNumber > 1) {
    this.pageNumber--;
  } else if (direction === 'next' && this.pageNumber < this.totalPages) {
    this.pageNumber++;
  }
  this.getCustomers();
}
  goToPage(page: number) {
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getCustomers(this.customer_id, page, '');
      this.updateVisiblePages();

    }
  }

  updateVisiblePages() {
    const maxVisible = 3;
    const visiblePages: number[] = [];

    visiblePages.push(1);

    const start = Math.max(2, this.pageNumber - Math.floor(maxVisible / 2));
    const end = Math.min(this.totalPages - 1, start + maxVisible - 1);

    if (start > 2) {
      visiblePages.push(-1);
    }

    for (let i = start; i <= end; i++) {
      visiblePages.push(i);
    }

    if (end < this.totalPages - 1) {
      visiblePages.push(-1);
    }

    if (this.totalPages > 1) {
      visiblePages.push(this.totalPages);
    }

    this.visiblePages = visiblePages;
  }
  // pagination
}




