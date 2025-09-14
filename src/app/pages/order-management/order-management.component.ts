import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, NgFor } from '@angular/common';
import { MainServiceService } from '../../core/services/main-service.service';
import { DEFAULT_GET_ORDER_LIST_DATA, GetOrderListData, Order } from '../../models/ordermanagement.model';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DaterangepickerDirective, NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { UtilityService } from '../../core/services/utility.service';
import { ToastrService } from 'ngx-toastr';
import moment from 'moment';
import { ValidatorServiceService } from '../../core/services/validator-service.service';
import { LoaderService } from '../../shared/loader/loader.service';
declare var bootstrap: any;


@Component({
  selector: 'app-order-management',
  imports: [RouterLink,NgFor,CommonModule, FormsModule,ReactiveFormsModule, NgxDaterangepickerMd,],
  templateUrl: './order-management.component.html',
  styleUrl: './order-management.component.css'
})
export class OrderManagementComponent implements OnInit {
  ORDER_LIST: any[]=[]; 
  ORDER_DETAILS: Order | null = null;
  selectedOrderId: number | null = null;
  errorMsg: '';  
  order : any;
  orderStatusVal : number=1;
  searchVal = "";
  updateStatusForm!:FormGroup;
  statusDate = '';
  reasonCheck: boolean = false;

  particularOrderData: GetOrderListData = DEFAULT_GET_ORDER_LIST_DATA;
  selected:{ startDate: moment.Moment; endDate: moment.Moment } = {
    startDate: moment(),
    endDate: moment().add(7, 'days')
  };
  fromDate = '';
  endDate = '';
  @ViewChild(DaterangepickerDirective, { static: false }) pickerDirective!: DaterangepickerDirective;
  selectedStatusDate:{ startDate: moment.Moment; endDate: moment.Moment } = {
    startDate: moment(),
    endDate: moment()
  };
  // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;
  filterDate: string = '';
  invoiceFile: any;
   today = new Date();
   formattedDate = this.formatDateForPicker(this.today);
   formatDateForPicker(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }
OREDER_DETAILS_LIST:any;
 constructor(public ordermanagementService: MainServiceService,public utilityService:UtilityService,private fb: FormBuilder,
   private router: Router, private toastr: ToastrService, private validatorService : ValidatorServiceService, private el: ElementRef,private loaderService: LoaderService){};
  updateForm(){
    this.updateStatusForm = this.fb.group({
      order_id: [0],
      status: [0],
      date : [{
        startDate:moment(),
        endDate: moment()
      }],
      payment_status: [0],
      payment_mode: [''],
      invoice: [''],
      cancle_reason:[''],
      partially_paid_amount: [0],
    });
  }
  get order_item(): FormArray {
    return this.updateStatusForm.get('order_items') as FormArray;
  }

  addItems(data: any = null): FormGroup {
    const items = this.fb.group({
      order_item_id: [(data?.id || '')],
      order_item_status:[true],
      reason: [''],
      thumbnail_product_image: [data?.thumbnail_product_image || ''],
      product_name:[(data?.product_name || '')],
      product_price: [(data?.price || '')],
      product_quantity: [(data?.product_quantity || '')],
    });
    return items;
  }
    ngOnInit(): void{
           
          
    this.updateForm();
    this.getOrderlist(1,"",1,"",true);

    this.updateStatusForm.get('status')?.valueChanges.subscribe(()=>{
      const paymentStatusControl = this.updateStatusForm.get('payment_status');
      const cancleReasonControl = this.updateStatusForm.get('cancle_reason');

      [paymentStatusControl,cancleReasonControl].forEach(control => {
        control?.clearValidators();
      });
      if(this.updateStatusForm.get('status')?.value ===2) {
        paymentStatusControl?.setValidators([
          this.validatorService.requiredValidator('select','payment status'),
          this.validatorService.notZeroValidator('please select payment status'),
        ]);
      }
      else if (this.updateStatusForm.get('status')?.value ===5){
        cancleReasonControl?.setValidators([Validators.required]);
      }
       [paymentStatusControl, cancleReasonControl].forEach(control => {
        control?.updateValueAndValidity();
      });

      if(this.utilityService.isFilled(this.updateStatusForm.get('status')?.value) && this.updateStatusForm.get('status')?.value !==0)this.fillEachproductDetails(true);
    });
    this.updateStatusForm.get('payment_status')!.valueChanges.subscribe(() => {
      const amtPaidControl = this.updateStatusForm.get('partially_paid_amount');  

      amtPaidControl?.clearValidators();

      if (this.updateStatusForm.get('status')?.value == 2 && this.updateStatusForm.get('payment_status')?.value == 3) {
        amtPaidControl?.setValidators([
          this.validatorService.requiredValidator('text', 'Partial Amount'),
          this.validatorService.notZeroValidator('Please provide valid Partial Amount')
        ]);
      }
      
      amtPaidControl?.updateValueAndValidity();
    });
  }
 locale = {
    format: 'MM/DD/YYYY',
    displayFormat: 'MM/DD/YYYY',
    direction: 'ltr',
    weekLabel: 'W',
    separator: ' - ',
    cancelLabel: 'Cancel',
    applyLabel: 'Apply',
    clearLabel: 'Clear',
    customRangeLabel: 'Custom Range',
    daysOfWeek: moment.weekdaysMin(),
    monthNames: moment.monthsShort(),
    firstDay: moment.localeData().firstDayOfWeek()
  };
  getFormattedDate(): string {
    const dateValue = this.formattedDate;
    return dateValue || 'No date selected';
  }


 getOrderlist(page: any, search: string = '', order_status:any,filter_date: string, showLoad: boolean): void{
   showLoad ? this.utilityService.showLoader() : "";

    this.orderStatusVal = order_status;
    this.errorMsg = '';
    
  this.ordermanagementService.getOrderlist(page, search, order_status,filter_date,showLoad).subscribe({
    next: (res : any)=> {
      showLoad ? this.utilityService.hideLoader() : "";
      if(res.status== true){
      this.ORDER_LIST= res.data;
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
          
        
      }else {
        this.ORDER_LIST= [];
        this.totalItems=0;
        this.totalPages=0;
        this.pageNumbers = [];
        this.from = 0;
        this.to = 0;
        this.visiblePages = [];
        this.updateVisiblePages();
      }
      this.loaderService.hide();
    }, 
       
    error: (error)=>{
      console.log("Error",error);
    }
    
  });   
 }  
 
   openDatepicker() {
    this.pickerDirective.open();
   
  }
  onDateChange(event: any) {
    if (event?.startDate && event?.endDate) {
      this.fromDate = event?.startDate?.format('DD-MM-YYYY');
      this.endDate = event?.endDate?.format('DD-MM-YYYY');
       console.log(this.fromDate);
       console.log(this.endDate);
      this.getOrderlist(1, "",1, `${this.fromDate} - ${this.endDate}`, true);
    }
    else{
      this.fromDate = "";
      this.endDate = "";
      this.getOrderlist(1, "", 1,"", true);
    }
  }
    onStatusDateChange(event: any) {
    if (event?.startDate && event?.endDate) {
      this.statusDate = event?.startDate?.format('DD-MM-YYYY');
    }
    else{
      this.statusDate = "";
    }
  }
  
viewOrder(order_id: number,type:string) {
  console.log("Navigating to View Order with ID:", order_id);
  
  this.utilityService.setLocalStorage("OrderDetails", JSON.stringify({orderId: order_id, orderType: type}));
  this.router.navigate(['/admin/view-order', order_id]);
} 

  // pagination
changePage(direction: 'prev' | 'next') {
  if (direction === 'prev' && this.pageNumber > 1) {
    this.pageNumber--;
  } else if (direction === 'next' && this.pageNumber < this.totalPages) {
    this.pageNumber++;
  }
  this.getOrderlist(this.pageNumber, this.searchVal, this.orderStatusVal, '', false);
}


  goToPage(page: number) {
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getOrderlist(this.pageNumber,this.searchVal, this.orderStatusVal, `${this.fromDate} - ${this.endDate}`,  true);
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

openModal(data: GetOrderListData) {
  // Reset and patch status & date
  this.updateStatusForm.reset();
this.selectedOrderId =data.order_id;
  this.updateStatusForm.patchValue({
    order_id: data.order_id,
    status: data.order_status ?? 0,
    date: {
      startDate: moment(data?.order_date || moment()),
      endDate: moment(data?.order_date || moment()),
    },
    payment_status: data.payment_status ?? 0,
    invoice: data.invoice ?? '',
  });

  // Remove existing FormArray
  this.updateStatusForm.removeControl("order_items");

  // Save current order
  this.particularOrderData = data;

  // Show the modal
  const modalElement = new bootstrap.Modal(
    this.el.nativeElement.querySelector('#changeStatusModal')
  );
  // modalElement.show();
   if(data.order_id){
    this.getOrderDetails(data.order_id);
    }
}
 getOrderDetails(order_id: number){
    // console.log(order_id);
    this.errorMsg= '';
    this.ordermanagementService.getOrderInfoById(order_id).subscribe({
      next: (data) => {
        console.log("Order details fetched:", data);
        // this.OREDER_DETAILS = data[0].order_items;
        // this.OREDER_DETAILS.order_id= order_id;
        // console.log(this.OREDER_DETAILS);
        // this.orderForm.patchValue({
        //   payment_mode: this.OREDER_DETAILS.payment_mode || '',
        //   payment_status: this.OREDER_DETAILS.payment_status || ''
        // })
        this.loaderService.hide();
      },
      
      error:(error)=> {
        console.error('Error',error);
      }
    })

 } 
fillEachproductDetails(showLoad: boolean) {
  const orderId = this.updateStatusForm.get('order_id')?.value;

  if (!orderId) return;

  if (showLoad) this.utilityService.showLoader();

  this.ordermanagementService.getOrderlist(this.pageNumber, this.searchVal, this.orderStatusVal,this.filterDate, true).subscribe({
    next: (res: any) => {
      if (showLoad) this.utilityService.hideLoader();

      if (res.status === true && res.data) {
        const order = res.data;
        this.ORDER_DETAILS = order;

        // Clear previous items
        this.updateStatusForm.setControl('order_items', this.fb.array([]));

        const orderItemsArray = this.updateStatusForm.get('order_items') as FormArray;

        order.order_items.forEach((item: any) => {
          const itemGroup = this.addItems({
            id: item.order_item_id,
            thumbnail_product_image: item.thumbnail_product_image,
            product_name: item.product_name,
            price: item.product_price,
            product_quantity: item.product_quantity
          });

          orderItemsArray.push(itemGroup);
        });
      } else {
        this.toastr.error(res.message || 'Failed to fetch order items');
      }
      this.loaderService.hide();
    },
    error: err => {
      if (showLoad) this.utilityService.hideLoader();
      this.toastr.error('Something went wrong while fetching order details');
    }
  });
}
submitStatusUpdate() {
  if (this.updateStatusForm.invalid) {
    this.toastr.error('Please complete all required fields');
    return;
  }

  const payload = this.updateStatusForm.value;

  // Format dates
  const formattedStart = payload.date.startDate.format("YYYY-MM-DD");
  const formattedEnd = payload.date.endDate.format("YYYY-MM-DD");

  console.log("Final Payload:", {
    ...payload,
    date: {
      start: formattedStart,
      end: formattedEnd
    }
  });

}
 handleInvoiceFile(event: any) {
    var allowedExtensions =/.*\.(jpg|jpeg|png|pdf)/g;
    this.invoiceFile=event.target.files[0];
    var filePath = event.target.value.toLowerCase();
    const file = event.target.files[0];
    
    if (!allowedExtensions.exec(filePath)) {
      this.toastr.info("Please upload file having extensions .jpg,.jpeg,.png,.pdf only.");
      event.target.value = '';
    }

    setTimeout(() => {
      this.updateStatusForm.patchValue({invoice:file});
    }, 0);
  }


editOrderStatus(): void {
  console.log(this.selectedOrderId )
  if (this.updateStatusForm.invalid) {
    this.toastr.success('Please fill all required fields.', 'danger');
    this.updateStatusForm.markAllAsTouched();
    return;
  }

  const formValue = this.updateStatusForm.value;

  // Prepare form values
  const order_id = this.selectedOrderId || 0;
  const payment_mode = formValue.payment_mode;
  const payment_status = +formValue.payment_status;
  const order_status = +formValue.status;
  const invoice = this.invoiceFile || null; // optional

  this.utilityService.showLoader();

  this.ordermanagementService
    .editOrder(order_id, payment_mode, payment_status, order_status, invoice)
    .subscribe({
      next: (res) => {
        this.utilityService.hideLoader();
        this.toastr.success('Order updated successfully.', 'success');

        // Refresh order list
        this.getOrderlist(this.pageNumber, this.searchVal, this.orderStatusVal, this.filterDate, false);

        // Optionally reset the form or close modal
        this.updateStatusForm.reset();
        this.selectedOrderId = null;
        this.invoiceFile = null;
        this.loaderService.hide();
      },
      
      error: (err) => {
        this.utilityService.hideLoader();
        console.error(err);
        this.toastr.error('Something went wrong. Try again later.', 'danger');
      }
    });
}



}


// constructor(private http: HttpClient) {}
//   ngOnInit(): void{
//     this.getOrderList();  
//   }
//   ORDER_LIST: any[]=[];  
//   // Method to fetch order list from the API
//   getOrderList(){
//     const TOKEN = localStorage.getItem('TOKEN');
//     this.http.post<{data : any[]}>("https://keepinbasket.ortdemo.com/api/getOrderlist", {
//     "order_status":1,
//     "page":1,
//     "search":""
// },{headers:{"Accept":"application/json","Authorization":`Bearer ${TOKEN} `}}).subscribe(Response=> {
//   console.log('Api response:',Response);
//   this.ORDER_LIST = Response.data;
// },error =>{
//   console.error("Error:", error);
// })};
// getOrderDetails(orderId: number){
//   console.log(orderId);
// }
// }


  


