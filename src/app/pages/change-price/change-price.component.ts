import { Component } from '@angular/core';
import { MainServiceService } from '../../core/services/main-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { UtilityService } from '../../core/services/utility.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../shared/loader/loader.service';


@Component({
  selector: 'app-change-price',
  standalone: true,
  imports: [CommonModule,FormsModule,NgSelectModule],
  templateUrl: './change-price.component.html',
  styleUrl: './change-price.component.css'
})
export class ChangePriceComponent {
 CHANGE_PRICELIST: any[] = [];
  errorMsg = '';
  customer: any;
  productId: number;
  productListDetails: any;
  searchVal = "";
  categories: any[] = [];
  countries: any[] = [];
  categoryId: number;
  countryId: number ;
  isLoader = true;
  productExcelFile:any=null;

   // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;

   constructor(public changePriceservice:MainServiceService,private utilityService:UtilityService,
    private router: Router, private toastr: ToastrService,private loaderService: LoaderService ){ };
    ngOnInit(): void {
    this.getproductPriceList();
    this.loadCategories();
    this.loadCountries(); 
    this.filterProductList();
  }

  getproductPriceList(category_id: number=0,country_id:number=0,page: number = 1, search: string = ''): void {
    this.errorMsg = '';

    this.changePriceservice.getChangePricelist(category_id, country_id, page, search).subscribe({
    next: (data)=>{
      this.CHANGE_PRICELIST = data.data
         // pagination
          this.totalItems = data.total;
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
    error: (error)=>{
      console.error('Error', error);
    }
    
  }); 
}
    importProductpriceExcel(fileInput: HTMLInputElement){
        if(!this.productExcelFile) {
          this.toastr.warning("No file selected, Please Choose a file to upload.");
          return;
        }
        this.isLoader= true;

        let formData =  new FormData();
        formData.append('excel', this.productExcelFile);

        this.changePriceservice.uploadProductExcel(formData).subscribe({
          next: (res)=>{
            this.toastr.success("product Excel Import Successfully.");
            this.isLoader= false;
            this.productExcelFile= null;
            fileInput.value = '';
            this.getproductPriceList();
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
  

    loadCategories(): void {
  this.changePriceservice.getActiveCategory().subscribe({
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
  this.productListDetails(this.productId, this.productId, 1, '', true);
}

onCountryChange(): void {
  this.productListDetails(this.productId, this.productId, 1, '', true);
}

loadCountries(): void {
  this.changePriceservice.getCountries(0, '', 0).subscribe({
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

  this.getproductPriceList(catId, countryId, page, search);
}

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
        formData.append('csv_file', this.productExcelFile);

       this.changePriceservice.uploadProductpriceExcel(formData).subscribe({
  next: (res) => {
    if (res.status === true) {
      this.toastr.success("Product Excel imported successfully.");
      this.getproductPriceList();
    } else {
      this.toastr.error(res.message || "Failed to import product Excel.");
    }
    this.isLoader = false;
    this.productExcelFile = null;
    fileInput.value = '';
    this.loaderService.hide();
  },
  error: (err) => {
    this.toastr.error("Invalid CSV format or server error.");
    console.error('Upload error details:', err);
    this.isLoader = false;
  }
});

      }  

updatePrice(product: any): void {
  const priceNum = parseFloat(product.current_price);

  if (isNaN(priceNum) || priceNum < 0) {
    this.toastr.error("Please enter a valid price");
    return;
  }

  this.utilityService.showLoader();

  this.changePriceservice.getChangePrice(
      String(product.id),                     
      String(product.country_name),           
      Number(product.previous_price || 0),
      priceNum
    )
    .subscribe({
      next: (res) => {
        this.utilityService.hideLoader();
        if (res && res.status === true) {
          this.toastr.success("Price updated successfully!");
          this.getproductPriceList(this.categoryId, this.countryId, 1, this.searchVal);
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
downloadCSV(): void {
  const formData = new FormData();
  formData.append('someKey', 'someValue');

  this.changePriceservice.downloadproductExcel(formData).subscribe({
    next: (response: Blob) => {
      const blob = new Blob([response], { type: 'text/csv' });
      const downloadURL = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = downloadURL;
      link.download = 'products.csv'; // File name for download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadURL);
      this.loaderService.hide();
    },
    error: (err) => {
      console.error('CSV download failed:', err);
    }
  });
}
  changePage(direction: string) {
    if (direction === 'prev' && this.pageNumber > 1) {
      this.pageNumber--;
    } else if (direction === 'next' && this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }

    this.getproductPriceList(this.categoryId, this.countryId, this.pageNumber, '');
    this.updateVisiblePages();
  }

  goToPage(page: number) {
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getproductPriceList(this.categoryId, this.countryId, this.pageNumber, '');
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

}

