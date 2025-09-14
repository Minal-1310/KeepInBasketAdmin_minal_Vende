import { Component, NgModule, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgFor } from '@angular/common';
import { FormBuilder,FormGroup, FormsModule, Validators } from '@angular/forms';
import { MainServiceService } from '../../core/services/main-service.service';
import { ToastrService } from 'ngx-toastr';
import { UtilityService } from '../../core/services/utility.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { DEFAULT_GET_PRODUCT_LIST_DATA, GetProductListData, GetProductPriceLogsData, product } from '../../models/productmaster.model';
import { LoaderService } from '../../shared/loader/loader.service';


@Component({
  selector: 'app-product-master',
  imports: [NgFor,FormsModule,NgSelectModule],
  templateUrl: './product-master.component.html',
  styleUrl: './product-master.component.css'
})
export class ProductMasterComponent implements OnInit {
   PRODUCT_LIST: any[] = [];
   errorMsg = '';
   customer: any;
   PRODUCT_DETAILS: product | null = null;
   searchVal = "";
   selectedProduct: any = null;
   productExcelFile:any=null;
   previousStatus: boolean = false;
   pendingVisibilityStatus: boolean = false;
   isLoader= true;
   categoryId: number;
   countryId: number ;
   add_Product!: FormGroup;
   selectedProductId : number| null = null;
   categories: any[] = [];
  countries: any[] = [];
  // productListDetails: any;
   latestPrice: any;
   newPrice: number | null = null;
   productPriceLogsDetails: GetProductPriceLogsData[] = [];
    particularProductDetail: GetProductListData = DEFAULT_GET_PRODUCT_LIST_DATA;

    category_name:any;
    product_name:any;
    product_id : any;

 // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;
  
   constructor(public ProductMasterService:MainServiceService,  private router: Router,private fb:  FormBuilder, private utilityService: UtilityService, 
    private toastr: ToastrService, private loaderService: LoaderService){ };
   ngOnInit():void{
    // this.initForm();
    this.getProductlist();
    this.loadCategories();
    this.loadCountries();
    this.filterProductList();
  
   }
 
 getProductlist(category_id: number = 0, country_id: number = 0, page: number = 1, search: string = ''): void {
  this.errorMsg = '';

  this.ProductMasterService.getProductList(category_id, country_id, page, search).subscribe({
    next: (res) => {
      this.PRODUCT_LIST = res.data.map(product => ({
        ...product,
        isChecked: product.status === 1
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
         this.loaderService.hide();

          // pagination
    },
    error: (error) => {
      console.log('Error', error);
    }
  });
}


      loadCategories(): void {
  this.ProductMasterService.getActiveCategory().subscribe({
    next: (data) => {
      this.categories = data;
      this.loaderService.hide();

    },
    error: (err) => {
      console.error('Category load failed', err);
    }
  });
}
onCategoryChange(): void {
  this.getProductlist(this.categoryId, this.countryId, 1, '');
}

onCountryChange(): void {
  this.getProductlist(this.categoryId, this.countryId, 1, '');
}
loadCountries(): void {
  this.ProductMasterService.getCountries(0, '', 0).subscribe({
    next: (data) => {
      this.countries = data;
    this.loaderService.hide();

    },
    error: (err) => {
      console.error('Country load failed', err);
    }
  });
}
filterProductList(): void {
  const catId = this.categoryId || 0;
  const countryId = this.countryId || 0;
  const page = 1;
  const search = this.searchVal || '';

  this.getProductlist(catId,countryId, page, search);
}
   
onToggleTemp(product: any) {
  this.selectedProduct = product;
  this.previousStatus = !product.isChecked; 
  this.pendingVisibilityStatus = product.isChecked;
}
onConfirmVisibilityChange() {
  if (!this.selectedProduct) return;

  const updatedStatus = this.pendingVisibilityStatus ? 1 : 0;

  this.ProductMasterService.updateProductStatus(this.selectedProduct.product_id, updatedStatus)
    .subscribe({
      next: (res) => {
         this.toastr.success('visibility status updated successfully!');
        this.resetSelection();
        this.loaderService.hide();
      },
      error: (err) => {
        this.selectedProduct.isChecked = this.previousStatus;
        this.toastr.error('Failed to update visibility status.', 'Error');
        this.resetSelection();
      }
    });
}
resetSelection() {
  this.selectedProduct = null;
  this.previousStatus = false;
  this.pendingVisibilityStatus = false;
}
onCancelVisibilityChange() {
  if (this.selectedProduct) {
    this.selectedProduct.isChecked = this.previousStatus;
    this.resetSelection();
  }
}
//import export excel functions
  onExportProductExcel() {
    this.ProductMasterService.exportProductExcel().subscribe({
      next: (res) => {
        if(res?.status && res?.data){
          const fileUrl = res.data;
         this.utilityService.downloadFileFromUrl(fileUrl,'ProductData.xlsx');
        } else {
          console.log('Invalid res' ,res);
        }
        this.loaderService.hide();

      },
      error: (err) => {
        console.error('Export failed', err);
      },
    });
  }  
    // pagination
  changePage(direction: string) {
    if (direction === 'prev' && this.pageNumber > 1) {
      this.pageNumber--;
    } else if (direction === 'next' && this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }

    this.getProductlist(this.categoryId, this.countryId, this.pageNumber, this.searchVal);
    this.updateVisiblePages();
  }

  goToPage(page: number) {
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getProductlist(this.categoryId, this.countryId, this.pageNumber, this.searchVal);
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
    selectExcelFile(event: any){
      var allowedExtensions = /.*\.(xlsx|xls|csv)/g;
      const file =event.target.files[0];
      // this.categoryExcelFile= event.target.files[0];
      const filePath = event.target.value.toLowerCase();

      if(!file||!allowedExtensions.test(filePath)) {
        this.toastr.info("Please upload file having extensions .csv, .xlsx,.xls only");
        event.target.value = '';
        this.productExcelFile= null;
        return
      }
      this.productExcelFile = file;
    }
     importProductExcel(fileInput: HTMLInputElement){
        if(!this.productExcelFile) {
          this.toastr.warning("No file selected, Please Choose a file to upload.");
          return;
        }
        this.isLoader= true;

        let formData =  new FormData();
        formData.append('excel', this.productExcelFile);

        this.ProductMasterService.uploadProductExcel(formData).subscribe({
          next: (res)=>{
            this.toastr.success("product Excel Import Successfully.");
            this.isLoader= false;
            this.productExcelFile= null;
            fileInput.value = '';
            this.getProductlist();
            this.loaderService.hide();

          },
        error: (err) => {
  console.error('Upload error details:', err);
  const errMsg = err.error?.message || JSON.stringify(err.error) || err.statusText;
  this.toastr.error("Server Error: " + errMsg);
  console.error('Error details:', errMsg);
  this.isLoader = false;
}
        })
      }  
openDeleteModal(category_id: number= 0) {
  console.log("Modal open triggered for category:", category_id);
  this.selectedProductId = category_id;
  console.log( this.selectedProductId); 

}
// Editproduct(product_id: number) {}

  // this.seedilectedCategoryName = '';
 addeditprodcutpage(id: any, type: string){
    if(type == "add"){
      localStorage.removeItem("ProductDetails");
      this.router.navigate(['/admin/add-product']);
    }
    else{
      let productData = {
        prodId: id,
        prodType: type
      };
      this.utilityService.setLocalStorage("ProductDetails", JSON.stringify(productData));
      this.router.navigate(['/admin/add-product']);
    }   
  }
confirmDeleteProduct(){
  console.log( this.selectedProductId); 

  if(this.selectedProductId !== null){
  // console.log(this.selectedCategoryId);

    this.ProductMasterService.deleteProductById(this.selectedProductId).subscribe(
      (res)=>{
        console.log("API response:", res);
        if (res?.status) {
          this.toastr.success("Product Deleted Successfully");
          this.getProductlist(); // Refresh list
          this.loaderService.hide();

        } else {
          this.toastr.error("Failed to delete Product");
        }
        this.resetDeleteModal();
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
    this.selectedProductId = null;
  }
 resetDeleteModal() {
  this.selectedProductId = null;
  // this.seedilectedCategoryName = '';
} 

  productPriceHistory(product_id:number,category_name:any,product_name:any) {
    this.product_name=product_name;
    this.category_name=category_name;
    this.product_id= product_id;

     console.log(product_id);
    // this.particularProductDetail = product_id; 
    this.isLoader = true;

    this.ProductMasterService.getProductPrice(product_id)
      .subscribe({
        next: (res) => {
          if (res.status) {
            this.productPriceLogsDetails = res.data || [];
          } else {
            this.toastr.warning(res.message || "No history found.");
            this.productPriceLogsDetails = [];
          }
          this.isLoader = false;
           this.loaderService.hide();    
        },
        error: (err) => {
          this.toastr.error("Failed to fetch price history.");
          console.error(err);
          this.isLoader = false;
        }
      });
  }
  




saveNewPrice(): void {
  const priceNum = parseFloat(this.latestPrice);

  if (isNaN(priceNum) || priceNum < 0) {
    this.toastr.error("Please enter a valid price");
    return;
  }

  this.utilityService.showLoader();

  this.ProductMasterService.savenewPriceLog(
    String(this.product_id),
    priceNum
  ).subscribe({
    next: (res) => {
      this.utilityService.hideLoader();
      if (res && res.status === true) {
        this.toastr.success("Price updated successfully!");
        this.getProductlist(this.categoryId, this.countryId, 1, this.searchVal);
        // optionally reload price history
        this.productPriceHistory(this.product_id, this.product_name, this.category_name);
      } else {
        this.toastr.error(res.message || "Failed to update price.");
      }
       this.loaderService.hide();
    },
    error: (err) => {
      this.utilityService.hideLoader();
      console.error("Error updating price:", err);
      this.toastr.error("Something went wrong");
    }
  });
}

// product-details.component.ts
downloadPriceLogs(product_id: number) {
  console.log(product_id);
  this.utilityService.showLoader();

  this.ProductMasterService.exportProductpriceLogs(product_id).subscribe({
    next: (res) => {
      this.utilityService.hideLoader();
      if (res.status && res.filePath) {
       
        window.open(res.filePath, '_blank');
      } else {
        this.toastr.error(res.message || 'Unable to download file');
      }
     this.loaderService.hide();
    },
    error: (err) => {
      this.utilityService.hideLoader();
      this.toastr.error("Something went wrong");
      console.error(err);
    }
  });
}

  
}