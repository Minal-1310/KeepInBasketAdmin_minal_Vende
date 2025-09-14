import { NgFor, NgIf } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MainServiceService } from '../../core/services/main-service.service';
import { ToastrService } from 'ngx-toastr';
import { Country, GetCountryListData } from '../../models/countrymaster.model';
import { LoaderService } from '../../shared/loader/loader.service';
declare var bootstrap: any;

@Component({
  selector: 'app-country-master',
  imports: [NgFor,FormsModule,ReactiveFormsModule,NgIf],
  templateUrl: './country-master.component.html',
  styleUrl: './country-master.component.css'
})
export class CountryMasterComponent implements OnInit{
  COUNTRY_LIST :any[]=[];
  COUNTRY_DETAILS: Country | null = null;
  errorMsg= '';
  searchVal = "";
  category: any;
  isLoading= false;
  selectedCountry: any = null;
  previousStatus: boolean = false;
  pendingVisibilityStatus: boolean = false;
  addCountryForm!: FormGroup;
  flagPreviewUrl: string |ArrayBuffer |null = null;
  placeholderImg: string = '/assets/no-image.png';
  selectedFlagFile: File | null = null;
  selectedCountryId : number| null = null;
  isUpdate: boolean = false;
  existingFlagUrl: string | null = null;
  isEditMode: boolean = false;

  // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;



  constructor(public CountrymasterService: MainServiceService,private toastr: ToastrService,private fb:FormBuilder,
    private el: ElementRef,private loaderService: LoaderService){};
  ngOnInit(): void {
    this.initForm(false, {} as GetCountryListData);
    this.getCountrylist();
    
  }
  get country_name() {
    return this.addCountryForm.get('country_name');
  }
  get country_code() {
    return this.addCountryForm.get('country_code');
  }
  get country_flag() {
    return this.addCountryForm.get('country_flag');
  }
  private initForm(isUpdate: boolean, data: GetCountryListData): void {
    
    this.addCountryForm = this.fb.group({
  country_name: ['', Validators.required],
  country_code: ['', Validators.required],
  country_flag: [null] 
});

  }
getCountrylist(country_id: number = 1,page:number= 1 , search: string=''):void{
  this.errorMsg= '';
  this.CountrymasterService.getcountrylist(country_id,page,search).subscribe({
    next: (res)=>{
      this.COUNTRY_LIST = res.data.map(country=>({
        ...country,
        isChecked: country.status === 1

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
    error: (error)=>{
      console.error('Error', error);
    }
  }); 
}

onFlagSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    this.selectedFlagFile = file;
    console.log("this"+this.selectedFlagFile);
    // Preview new image
    const reader = new FileReader();
    reader.onload = () => {
      this.flagPreviewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
}


async addCountry() {
  if (this.addCountryForm.invalid || !this.selectedFlagFile) {
    Object.keys(this.addCountryForm.controls).forEach((key) => {
      const control = this.addCountryForm.get(key);
      control?.markAsTouched();
    }); 

    if (!this.selectedFlagFile) {
      this.toastr.error('Please select a country flag');
    } else {
      this.toastr.error('Please fill up all details');
    }
    return;
  }

  this.isLoading = true;
  const { country_name, country_code } = this.addCountryForm.value;
console.log("data"+ this.selectedFlagFile)
  try {
    const success = await this.CountrymasterService
      .addNewcountry(country_name, country_code, this.selectedFlagFile)
      .toPromise();

    if (success?.status === true) {
      this.toastr.success("Country added successfully!");
    } else {
      this.toastr.error('Something went wrong');
    }
    this.loaderService.hide();
  } catch (error) {
    this.toastr.error('API Error');
    console.error(error);
  } finally {
    this.isLoading = false;
  }
}
onToggleTemp(country: any) {
  this.selectedCountry = country;
  this.previousStatus = !country.isChecked; 
  this.pendingVisibilityStatus = country.isChecked;
}
onConfirmVisibilityChange() {
  if (!this.selectedCountry) return;

  const updatedStatus = this.pendingVisibilityStatus ? 1 : 0;

  this.CountrymasterService.updateProductStatus(this.selectedCountry.country_id, updatedStatus)
    .subscribe({
      next: (res) => {
        this.toastr.success('visibility status updated successfully!');
        this.resetSelection();
        this.loaderService.hide();
      },
      error: (err) => {
        this.selectedCountry.isChecked = this.previousStatus;
        this.toastr.error('Failed to update visibility status.', 'Error');
        this.resetSelection();
      }
    });
}
resetSelection() {
  this.selectedCountry = null;
  this.previousStatus = false;
  this.pendingVisibilityStatus = false;
}
onCancelVisibilityChange() {
  if (this.selectedCountry) {
    this.selectedCountry.isChecked = this.previousStatus;
    this.resetSelection();
  }
}

openDeleteModal(country_id: number= 0) {
  console.log("Modal open triggered for category:", country_id);
  this.selectedCountryId = country_id;
  console.log( this.selectedCountryId); 

}
confirmDeleteCountry(){
  console.log( this.selectedCountryId); 

  if(this.selectedCountryId !== null){
  // console.log(this.selectedCountryId);

    this.CountrymasterService.deleteCountryById(this.selectedCountryId).subscribe(
      (res)=>{
        console.log("API response:", res);
        if (res?.status) {
          this.toastr.success("Category Deleted Successfully!");
          this.getCountrylist(); 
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
    this.selectedCountryId = null;
  }
resetDeleteModal() {
  this.selectedCountryId = null;
}
//country details
openCollapse(isEdit: boolean, country: any): void {
  this.isEditMode = isEdit;

  if (isEdit && country) {
    this.selectedCountryId = country.id;

    console.log(this.selectedCountryId)
    this.addCountryForm.patchValue({
      country_name: country.country_name,
      country_code: country.code,
      country_flag: null
    });

    this.flagPreviewUrl = country.country_flag;
    this.existingFlagUrl = country.country_flag;
  } else {
    // Reset form for Add
    this.addCountryForm.reset();
    this.selectedCountryId = null;
    this.selectedFlagFile = null;
    this.flagPreviewUrl = null;
    this.existingFlagUrl = null;
  }

  // Open collapse
  const collapseElement = document.getElementById('addcountryCollapse');
  if (collapseElement) {
    const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseElement);
    bsCollapse.show();
  }
}


updateCountry(): void {
  // console.log("adka"+this.selectedCountryId)
  if (this.addCountryForm.invalid) {
    this.toastr.error("Please fill all required fields.");
    return;
  }

  const country_name = this.addCountryForm.value.country_name;
  const country_code = this.addCountryForm.value.country_code;

  const formData = new FormData();
  formData.append('country_id', this.selectedCountryId.toString());
  formData.append('country_name', country_name);
  formData.append('country_code', country_code);
  if (this.selectedFlagFile) {
  
    formData.append('country_flag', this.selectedFlagFile);
  } else if (this.existingFlagUrl) {
  
    formData.append('existing_flag_url', this.existingFlagUrl);
  }

  this.CountrymasterService.updateCountryById(formData).subscribe({
    next: (res) => {
      if (res.status) {
        this.toastr.success("Country updated successfully!");
        this.getCountrylist();
        this.selectedFlagFile = null;
        this.existingFlagUrl = null;
      } else {
        this.toastr.error("Failed to update country.");
      }
      this.loaderService.hide();
    },
    error: (err) => {
      console.error(err);
      this.toastr.error("Something went wrong.");
    }
  });
}

addupdatecontry(){
  console.log(this.isEditMode)
if( this.isEditMode==true){
  this.updateCountry()
}else{
  this.isEditMode=false;
  this.addCountry()
}
}
addconutry(){
  this.isEditMode=false;
   this.flagPreviewUrl="";
  this.addCountryForm.get('country_name')?.setValue("");
  console.log( this.addCountryForm.get('country_name'))
  this.addCountryForm.get('country_code')?.setValue("");
  
  this.addCountryForm.get('country_flag')?.setValue("");
  this.addCountryForm.get('country_id')?.setValue("");
}  

    // pagination
  changePage(direction: string) {
    if (direction === 'prev' && this.pageNumber > 1) {
      this.pageNumber--;
    } else if (direction === 'next' && this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }

    this.getCountrylist(1,this.pageNumber,this.searchVal);
    this.updateVisiblePages();
  }

  goToPage(page: number) {
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getCountrylist(1,this.pageNumber,this.searchVal);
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