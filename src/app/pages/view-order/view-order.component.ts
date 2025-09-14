import { Component, Input, OnInit } from '@angular/core';
import { MainServiceService } from '../../core/services/main-service.service';
import { ActivatedRoute } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { Order } from '../../models/ordermanagement.model';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { UtilityService } from '../../core/services/utility.service';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../shared/loader/loader.service';

@Component({
  selector: 'app-view-order',
  imports: [NgFor, ReactiveFormsModule],
  templateUrl: './view-order.component.html',
  styleUrl: './view-order.component.css'
})
export class ViewOrderComponent implements OnInit  {
  //  @Input() order_id: number | null = null;
   OREDER_DETAILS: Order | null = null;
   isUpdate: boolean = false;
   isLoading: true;
   errorMsg: '';
   order : any;
   orderForm: FormGroup;
   editOrderForm: FormGroup;

  constructor(private viewOrderservice: MainServiceService,private route:ActivatedRoute, private fb:FormBuilder, public utilityservice:UtilityService,
    private toastr: ToastrService,private loaderService: LoaderService) {
    this.initForm();
  }
   ngOnInit(): void{
    this.initForm();
    const order_id_str = this.route.snapshot.paramMap.get('order_id');
     const order_id = order_id_str ? +order_id_str : null;
    //  console.log(order_id);
    if(order_id){
    this.getOrderDetails(order_id);
    }
    else{
       console.error("No order_id found ");
    }
   let data= this.utilityservice.getLocalStorage("OrderDetails");
  console.log("Order Details from Local Storage:", data);
  if (data) {
    const orderDetails = JSON.parse(data);
    this.OREDER_DETAILS = orderDetails.orderType;
    if( orderDetails.orderType=='Edit' )
    this.isUpdate = true;
    // console.log("Parsed Order Details:", this.OREDER_DETAILS);  
  }
}
  initForm(isUpdate: boolean= false,data: any = null) {
    this.orderForm = this.fb.group({
    payment_mode: [''],
    payment_status: ['']
  });
    this.editOrderForm= this.fb.group({
      payment_mode:[(data?.payment_mode || null)],
      payment_status: [(data?.payment_status || 0)],
      order_status: [(data?.order_status || '')],
      invoice: [''],
      ...(isUpdate ? { order_id: [data?.id] } : {})
    });
    
    
  }
 getOrderDetails(order_id: number){
    // console.log(order_id);
    this.errorMsg= '';
    this.viewOrderservice.getOrderInfoById(order_id).subscribe({
      next: (data) => {
        console.log("Order details fetched:", data);
        this.OREDER_DETAILS = data[0];
        this.OREDER_DETAILS.order_id= order_id;
        console.log(this.OREDER_DETAILS);
        this.orderForm.patchValue({
          payment_mode: this.OREDER_DETAILS.payment_mode || '',
          payment_status: this.OREDER_DETAILS.payment_status || ''
        })
        this.loaderService.hide();
      },
      error:(error)=> {
        console.error('Error',error);
      }
    })

 } 
 editOrderDetails(){
  if(this.utilityservice.isFilled(this.editOrderForm.get('payment_mode')?.value)){
    this.toastr.error('Please Provide Payment mode');
    return;
  }
  else if(this.utilityservice.isFilled(this.editOrderForm.get('payment_status')?.value)){
    this.toastr.error('Please provoide payment status');
    return;
  }
  else if(this.editOrderForm.get('payment_satatus')?.value==0){
    this.toastr.error('Please provoide valid payment status');
    return;
  }
  if(this.editOrderForm.valid){
    this.viewOrderservice.isLoading();

    const formData= new FormData();
    formData.append("order_id", this.editOrderForm.get('order_id')?.value);
    formData.append("payment_mode", this.editOrderForm.get('payment_mode')?.value);
    formData.append("payment_status", this.editOrderForm.get('payment_status')?.value);
    formData.append("order_status", this.editOrderForm.get('order_status')?.value);
    formData.append("invoice", this.editOrderForm.get('invoice')?.value);
 this.viewOrderservice.updateOrderDetails(formData).subscribe({
    next: (res) => {
      this.toastr.success('Order updated successfully');
      this.isUpdate = false;  
      this.getOrderDetails(this.editOrderForm.get('order_id')?.value); 
      this.loaderService.hide();
    },
    error: (err) => {
      this.toastr.error('Failed to fetch update order');
      console.error(err);
    }
  });
  }
  
 }

}
