import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MainServiceService } from '../../core/services/main-service.service';
import { HttpClient } from '@angular/common/http';
import { ToastRef, ToastrService } from 'ngx-toastr';
import { UtilityService } from '../../core/services/utility.service';
import { Category } from '../../models/categorymaster.model';
import { LoaderService } from '../../shared/loader/loader.service';

@Component({
  selector: 'app-category-master',
  imports: [NgFor, FormsModule,CommonModule, ReactiveFormsModule],
  templateUrl: './category-master.component.html',
  styleUrl: './category-master.component.css'
})
export class CategoryMasterComponent implements OnInit {
  CATEGORY_LIST: any[] = [];
  errorMsg = '';
  category: any;
  searchVal = "";
  categoryExcelFile:any=null;
  isLoader= true;
  selectedCategory: any = null;
  CATEGORY_DETAILS: Category | null = null;
  previousStatus: boolean = false;
  pendingVisibilityStatus: boolean = false;
  selectedCategoryId : number| null = null;
  add_category!: FormGroup;

   // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;

  constructor(private http:HttpClient,
    private fb:  FormBuilder,
    private CategoryMasterService: MainServiceService,
    private utilityService: UtilityService,
    private toastr: ToastrService,
    private loaderService: LoaderService
  ) { };
  ngOnInit(): void{
    this.initForm();
    this.getCategory(0, 1, '', true);
  }
   get cat_name(){
    return this.add_category.get('cat_name')!;
   }
   get description(){
    return this.add_category.get('description')!;
   }
  private initForm():void{
    this.add_category= this.fb.group({
      category_id :[''],
      cat_name: ['',[Validators.required]],
      description : ['', [Validators.required]]
    })
  }
  getCategory(category_id:number=0,page: number = 1, search: string= '',showLoad: boolean):void{
     showLoad ? this.utilityService.showLoader() : "";

    let catReq = {
      category_id: category_id || 0,
      page: page || 0,
      search: search || "",
    };
    this.errorMsg ='';
    this.CategoryMasterService.getCategories(category_id,page,search).subscribe({
      next: (res) => {
        console.log(res.data);
      if (showLoad) this.utilityService.hideLoader();
      // next: (data)=>{
      this.CATEGORY_LIST = res.data.map(category => ({
      ...category,
      isChecked: category.visibility_status == 1
      }));
       this.totalItems = res.total || res.meta?.total || 0;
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
      error: (error)=>{
        console.error('Error',error);
      }
  })
    }

  onExportCategory() {
    this.CategoryMasterService.exportCategoryExcel().subscribe({
      next: (res) => {
        if(res?.status && res?.data){
          const fileUrl = res.data;
         this.utilityService.downloadFileFromUrl(fileUrl,'CategoryData.xlsx');
        } else {
          console.log('Invalid res' ,res);
        }
      },
      error: (err) => {
        console.error('Export failed', err);
      },
    });
  }


    selectExcelFile(event: any){
      var allowedExtensions = /.*\.(xlsx|xls|csv)/g;
      const file =event.target.files[0];
      // this.categoryExcelFile= event.target.files[0];
      const filePath = event.target.value.toLowerCase();

      if(!file||!allowedExtensions.test(filePath)) {
        this.toastr.info("Please upload file having extensions .csv, .xlsx,.xls only");
        event.target.value = '';
        this.categoryExcelFile= null;
        return
      }
      this.categoryExcelFile = file;
    }
     importCategoryExcel(fileInput: HTMLInputElement){
        if(!this.categoryExcelFile) {
          this.toastr.warning("No file selected, Please Choose a file to upload.");
          return;
        }
        this.isLoader= true;

        let formData =  new FormData();
        formData.append('file', this.categoryExcelFile);

        this.CategoryMasterService.uploadCategoryExcel(formData).subscribe({
          next: (res)=>{
            this.toastr.success("Category Excel Import Successfully.");
            this.isLoader= false;
            this.categoryExcelFile= null;
            fileInput.value = '';
            this.getCategory(0, 1, '', true);
         this.loaderService.hide();

          },
        error: (error)=> {
          console.error(error);
          this.toastr.error("Fialed to import category Excel.");
          this.isLoader= false;
        }
        })
      }  

  onToggleTemp(category: any) {
  this.selectedCategory = category;
  this.previousStatus = !category.isChecked; 
  this.pendingVisibilityStatus = category.isChecked;
}

  onConfirmVisibilityChange() {
  if (!this.selectedCategory) return;

  const updatedStatus = this.pendingVisibilityStatus ? 1 : 0;

  this.CategoryMasterService.updateCategoryStatus(this.selectedCategory.cat_id, updatedStatus)
    .subscribe({
      next: (res) => {
        console.log(res);
        
        this.toastr.success('Category Status Updated Successfully!');
        this.resetSelection();
         this.loaderService.hide();

      },
      error: (error) => {
        this.selectedCategory.isChecked = this.previousStatus;
        this.toastr.error('Failed to update visibility status.', 'Error');
        this.resetSelection();
      }
    });
}
resetSelection() {
  this.selectedCategory = null;
  this.previousStatus = false;
  this.pendingVisibilityStatus = false;
}    

onCancelVisibilityChange() {
  if (this.selectedCategory) {
    this.selectedCategory.isChecked = this.previousStatus;
    this.resetSelection();
  }
}
openDeleteModal(category_id: number= 0) {
  console.log("Modal open triggered for category:", category_id);
  this.selectedCategoryId = category_id;
  console.log( this.selectedCategoryId); 

}
confirmDeleteCategory(){
  console.log( this.selectedCategoryId); 

  if(this.selectedCategoryId !== null){


    this.CategoryMasterService.deleteCategoryById(this.selectedCategoryId).subscribe(
      (res)=>{
        console.log("API response:", res);
        if (res?.status) {
          this.toastr.success("Category Deleted Successfully!");
          this.getCategory(0, 1, '', true); // Refresh list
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
    this.selectedCategoryId = null;
  }
resetDeleteModal() {
  this.selectedCategoryId = null;
  // this.selectedCategoryName = '';
}  
async addCategory(){
  if(this.add_category.invalid){
    Object.keys(this.add_category.controls).forEach((key)=>{
      const control = this.add_category.get(key);
      control?.markAsTouched();
    });
    return
  }
  this.isLoader= true;
  const{cat_name,description}= this.add_category.value;
  try {
  const success = await this.CategoryMasterService.addnewCategory(cat_name,description).toPromise();  
  if(success?.status === true){
  this.toastr.success("Category added Successfully!");
  this.getCategory(0, 1, '', true);
  } else {
    this.toastr.error('Something went wrong')
  }
  }catch (e:any){

  }
} 

getCategoryDetails(cat_id: number) {
  const category = this.CATEGORY_LIST.find(cat => cat.cat_id === cat_id);
  if (category) {
    this.selectedCategoryId = category.cat_id;

    this.add_category.patchValue({
      cat_name: category.category_name,
      description: category.description
    });
  }
}


  
updateCategoryDetails() {
  if (this.add_category.invalid) {
    this.toastr.error("Please fill all required fields.");
    return;
  }

  const category_name = this.add_category.value.cat_name;
  const description = this.add_category.value.description;

  this.CategoryMasterService.updateCategorybyId(this.selectedCategoryId, category_name, description).subscribe({
    next: (res) => {
      if (res.status) {
        this.toastr.success("Category updated successfully!");
        this.getCategory(0, 1, '', true); 
      } else {
        this.toastr.error("Failed to update category");
      }
         this.loaderService.hide();

    },
    error: (err) => {
      console.error(err);
      this.toastr.error("Something went wrong.");
    }
  });
}
  // pagination
  changePage(direction: string) {
    if (direction === 'prev' && this.pageNumber > 1) {
      this.pageNumber--;
    } else if (direction === 'next' && this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }

    this.getCategory(this.category,this.pageNumber, this.searchVal, true);
    this.updateVisiblePages();
  }

  goToPage(page: number) {
    console.log(this.pageNumber);
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getCategory(this.category,this.pageNumber, this.searchVal, true);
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










