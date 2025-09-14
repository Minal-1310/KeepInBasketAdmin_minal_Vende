import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators,ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Customer, MainServiceService } from '../../core/services/main-service.service';
import { NgFor, NgIf } from '@angular/common';
import { UtilityService } from '../../core/services/utility.service';
import * as bootstrap from 'bootstrap';
import { LoaderService } from '../../shared/loader/loader.service';


@Component({
  selector: 'app-add-customer',
  imports: [ReactiveFormsModule,NgIf,NgFor],
  templateUrl: './add-customer.component.html',
  styleUrl: './add-customer.component.css'
})
export class AddCustomerComponent {
  add_customer!: FormGroup;
  isLoading = false;
  router: any;
  isedit = false;
  passwordVisible: boolean = false;
  confirmPasswordVisible: boolean = false;
   CUSTOMER_DETAILS: Customer | null = null;
  errorMsg: string;
  imagePreview: string |  null = null;
  profilePreviewUrl: string | null = null;
  selectedProfileFile: File | null = null;
  add_address_form!: FormGroup;
  selectedAddressId: number = 0;
  selectedcustomerId:number = 0;
isAddressEdit: boolean = false;
  addresses?: any[]; 
  //  customer_id!: number; 
  
  cust_id:any;
addressMode: 'add' | 'edit' = 'add';
// selectedAddressId: string | null = null; 
placeholderImg: string = '/assets/no-image.png';
  // loginForm: any;
editdata:any;
  constructor(private http: HttpClient,private utilityService:UtilityService,
    private fb:  FormBuilder,
    private customerManagementService :MainServiceService,
    private toastr: ToastrService,
    private loaderService: LoaderService
  ) { }
  ngOnInit(): void{
    this.initForm();
     let data=  this.utilityService.getLocalStorage("CustmoerDetails");
     console.log("data"+data)
     
     if(data!='add'){
      this.isedit=true;
     let CustmoerDetailsData=  this.utilityService.getLocalStorage("CustmoerDetailsData");
     this.editdata = CustmoerDetailsData;
      this.editdata=JSON.parse(CustmoerDetailsData);
     this.getCustomersDetails(this.editdata.prodId);
     this.cust_id=this.editdata.prodId;
     console.log("data"+this.editdata.prodId)
     }else{
      this.isedit=false;
     }
     this.loaderService.hide();
     this.initForm();
     

    // this.add_customer();
  }
  get first_name(){
    return this.add_customer.get('first_name')!;
  }
    get last_name(){
    return this.add_customer.get('last_name')!;
  }
    get email(){
    return this.add_customer.get('email')!;
  }
    get password(){
    return this.add_customer.get('password')!;
  }
    get contact_number(){
    return this.add_customer.get('contact_number')!;
  }
   get whatsapp_number(){
    return this.add_customer.get('whatsapp_number')!;
  }
    get profile(){
    return this.add_customer.get('profile')!;
  }
    get zipcode(){
    return this.add_customer.get('zipcode')!;
  }
    get country(){
    return this.add_customer.get('country')!;
  }
    get state(){
    return this.add_customer.get('state')!;
  }
     get city(){
    return this.add_customer.get('city')!;
  }
     get address(){
    return this.add_customer.get('address')!;
  }
     get confirmPassword(){
    return this.add_customer.get('confirmPassword')!;
  }
   private initForm(): void{
    this.add_customer = this.fb.group({
      first_name: ['',[Validators.required]],
      last_name: ['',[Validators.required]],
      whatsapp_number: ['',Validators.pattern(/^\d{10}$/)],
      email: ['',[Validators.required, Validators.maxLength(50),Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$")]],
      password: ['',[Validators.required, Validators.pattern(
      '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=\\[\\]{};:\'",.<>/?]).{8,}$'
    )]],
      contact_number: ['',[Validators.required]],
      profile: ['',[Validators.required]],
      // zipcode: ['',[Validators.required]],
      // country: ['',[Validators.required]],
      // state: ['',[Validators.required]],
      // city: ['',[Validators.required]],
      address: ['',[Validators.required]],
      confirmPassword: [''],
      customer_id:[],
    },
  {validators: this.passwordValidator()}
) 
this.add_address_form = this.fb.group({
      customer_id: ['',],
      full_name: ['', Validators.required],
      mobile_number: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      zip_code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      city: ['', Validators.required],
      state: ['', Validators.required],
      country: ['', Validators.required],
      address: [[], Validators.required],
      // phone_country_code: ['91', Validators.required]
    });
  if (this.isedit=true) {

    this.add_customer.get('password')?.clearValidators();
    this.add_customer.get('confirmPassword')?.clearValidators();
  } else {
    this.add_customer.get('password')?.setValidators([Validators.required]);
    this.add_customer.get('confirmPassword')?.setValidators([Validators.required]);
  }
    this.add_customer.get('password')?.updateValueAndValidity();
  this.add_customer.get('confirmPassword')?.updateValueAndValidity();

   } 
onProfileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    this.selectedProfileFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.profilePreviewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
}
removeProfile() {
  this.imagePreview = null;
  this.add_customer.patchValue({ profile: '' });

    const fileInput = document.getElementById('profileImage') as HTMLInputElement;
  if (fileInput) fileInput.value = '';
}
   private passwordValidator(): ValidatorFn{
    return(form:AbstractControl): ValidationErrors | null => {
      const password = form.get('password')?.value;
      const confirmPassword = form.get('confirmPassword')?.value;

      if(password && confirmPassword && password!== confirmPassword){
        form.get('confirmPassword')?.setErrors({mismatch:true});
        return{mismatch: true};
      }
      return null;
    };
   }
   async addCustomer(){
    if(this.add_customer.invalid){
      // console.log("dsgjb")
      Object.keys(this.add_customer.controls).forEach((key)=>{
        const control = this.add_customer.get(key);
        control?.markAsTouched();
      });
      //  this.toastr.error(`Please fill up all details`)
      return;  
    }
    this.isLoading = true;

      
    const {first_name,last_name, contact_number,whatsapp_number,email ,password , profile, zipcode, country,state,city,address} = this.add_customer.value;
  try{
    const success = await this.customerManagementService.addCustomer(first_name,last_name,contact_number, whatsapp_number,email ,password , profile, zipcode, country,state,city,address);
  }catch(e:any){

  }}
  togglePasswordVisibility(field: 'Password' | 'ConfirmPassword') {
    if(field === 'Password'){
      this.passwordVisible = !this.passwordVisible
    }else{
  this.confirmPasswordVisible = !this.confirmPasswordVisible;
    }

}
// updateCustomerDetails() {
//   if (this.add_customer.invalid) {
//     Object.keys(this.add_customer.controls).forEach((key) => {
//       this.add_customer.get(key)?.markAsTouched();
//       this.toastr.error('Please fill up all required details');
//     });
//     this.toastr.error('Please fill up all required details');
//     return;
//   }

//   this.isLoading = true;

//   this.customerManagementService.updateCustomer(
//     this.add_customer.get('first_name')?.value,
//     this.add_customer.get('last_name')?.value,
//     this.add_customer.get('contact_number')?.value,
//     this.add_customer.get('whatsapp_number')?.value,
//     this.add_customer.get('email')?.value,
//     this.editdata?.prodId,
//     this.add_customer.get('password')?.value
//   ).subscribe({
//     next: (response) => {
//       this.isLoading = false;
//       this.toastr.success('Customer details updated successfully');
//       this.getCustomersDetails(this.editdata.prodId);
//     },
//     error: (err) => {
//       this.isLoading = false;
//       console.error('Update customer error:', err);
//       this.toastr.error('Error updating customer details');
//     }
//   });
// }

updateCustomerDetails() {
  if (this.add_customer.invalid) {
    this.toastr.error("Please fill all required fields.");
    return;
  }
console.log("this.cust_id"+this.cust_id)
  this.customerManagementService.updateCustomer(
    this.add_customer.get('first_name')?.value,
    this.add_customer.get('last_name')?.value,
    this.add_customer.get('contact_number')?.value,
    this.add_customer.get('whatsapp_number')?.value,
    this.add_customer.get('email')?.value,
    
   this.cust_id,
  //  this.add_customer.get('password')?.value,  
  ).subscribe({
    next: (res) => {
      if (res.status) {
        this.toastr.success("Customer updated successfully!");
      } else {
        this.toastr.error("Failed to update customer");
      }
      this.loaderService.hide();
    },
    error: (err) => {
      console.error(err);
      this.toastr.error("Something went wrong.");
    }
  });
}

getCustomersDetails(id: number) {
  this.customerManagementService.getCustomerInfoById(id).subscribe({
    next: (data) => {
      const customer = data[0];
      this.CUSTOMER_DETAILS = { ...customer, id };

      this.add_customer.patchValue({
        first_name: customer.first_name,
        last_name: customer.last_name,
        email: customer.email,
        contact_number: customer.phone_no,
        whatsapp_number: customer.whatsapp_no,
        zipcode: customer.zipcode,
        city: customer.city,
        state: customer.state,
        country: customer.country,
        profile:customer.profile_pic,
        address: customer.addresses?.[0]?.address || '',
        
      });
      this.loaderService.hide();
    },
    error: (error) => {
      console.error('Error fetching customer details', error);
    }
  });
}  


bindAddressForm(addressData: any) {
  console.log('Binding address data:', addressData);
  
  this.add_address_form.patchValue({
    customer_id: addressData.customer_id || this.editdata?.prodId || '',
    full_name: addressData.full_name || '',
    mobile_number: addressData.mobile_no || '',  
    address: addressData.address || '',
    zip_code: addressData.zipcode || '',
    city: addressData.city || '',
    state: addressData.state || '',
    country: addressData.country || ''
  });
}

openAddressModal(isAddressUpdate: boolean, addressData?: any) {
  this.isedit = isAddressUpdate;

  if (isAddressUpdate && addressData) {
    this.bindAddressForm(addressData);
  } 
  else {
    this.add_address_form.reset({
      customer_id: this.editdata?.prodId || '',
    });
  }

  const modalElement = new bootstrap.Modal(
    document.getElementById('addAddressModal') as HTMLElement
  );
  modalElement.show();
  modalElement.close();
}

saveAddress() {
  if (this.add_address_form.invalid) {
    Object.keys(this.add_address_form.controls).forEach((key) => {
      const control = this.add_address_form.get(key);
      console.log(`Invalid field: ${key}`, control?.errors);
      control?.markAsTouched();
    });
    this.loaderService.hide();
    this.toastr.error('Please fill up all details');
    return;
  }

  this.isLoading = true;
  const formValues = this.add_address_form.value;

  if (this.isAddressEdit && this.selectedAddressId > 0) {
    // this.updateCustomer();
  } else {
    this.addCustomerAddress();
  }
}



addCustomerAddress() {
  const formValues = this.add_address_form.value;
  this.customerManagementService
    .addCustomerAddressById(
      formValues.customer_id || this.editdata?.prodId,
      formValues.full_name,
      formValues.mobile_number,
      formValues.address,
      formValues.zip_code,
      formValues.country,
      formValues.city,
      formValues.state
    )
    .subscribe({
      next: (response) => {
        this.isLoading = false;
        this.toastr.success('Address added successfully');
        this.add_address_form.reset();

        const modalElement = bootstrap.Modal.getInstance(
          document.getElementById('addAddressModal') as HTMLElement
        );
        modalElement?.hide();
        
        this.getCustomersDetails(this.editdata.prodId);
        this.loaderService.hide();
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error('Error adding address');
        console.error('Add address error:', err);
      }
    });
}





// openAddAddressModal() {
//   this.addressMode = 'add';
//   this.add_address_form.reset(); 
//   this.selectedAddressId = null;
//   const modal = new bootstrap.Modal(document.getElementById('addAddressModal')!);
//   modal.show();
// }


openDeleteModal(customer_id: number,address_id:number) {
  console.log("Modal open triggered for category:", customer_id);
  this.selectedAddressId = address_id;
  this.selectedcustomerId= customer_id;
  console.log( this.selectedAddressId); 

}
  confirmDeleteAddress(){
  console.log( this.selectedcustomerId, this.selectedAddressId);
   if(this.selectedcustomerId && this.selectedAddressId !== null){


    this.customerManagementService.deleteAddressById(this.selectedcustomerId,this.selectedAddressId).subscribe(
      (res)=>{
        console.log("API response:", res);
        if (res?.status) {
          this.toastr.success("Category Deleted Successfully!");
          this.getCustomersDetails(1); 
        } else {
          this.toastr.error("Failed to delete Category");
        }
        this.resetDeleteModal();
        this.loaderService.hide();
      },
      (error) => {
        console.error("API error:", error);
        this.toastr.error("Error while deleting");
        this.resetDeleteModal();
      }
    );
  }else {
        console.warn("No category selected for deletion.");
  }
    this.selectedAddressId = null;
  this.selectedcustomerId= null;
  }
  resetDeleteModal() {
  this.selectedAddressId = null;
  this.selectedcustomerId= null;
} 
}  