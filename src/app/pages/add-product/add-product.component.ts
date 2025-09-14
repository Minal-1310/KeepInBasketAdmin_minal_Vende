import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, NgSelectOption, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MainServiceService } from '../../core/services/main-service.service';
import { ToastrService } from 'ngx-toastr';
import { UtilityService } from '../../core/services/utility.service';
import { NgFor, NgIf } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { product } from '../../models/productmaster.model';
import { LoaderService } from '../../shared/loader/loader.service';

@Component({
  selector: 'app-add-product',
  imports: [ReactiveFormsModule, NgIf, NgFor, NgSelectModule],
  templateUrl: './add-product.component.html',
  styleUrl: './add-product.component.css'
})
export class AddProductComponent implements OnInit {
  add_Product!: FormGroup;
  isLoading = false;
  isedit = false;
  router: any;
  thumbnailProductImagePreview: string[] = []; 
  productImagesPreview: string[] = [];
  selectedImagesPreview: File[] = [];
  categories: any[] = [];
  countries: any[] = [];
  PRODUCT_DETAILS: product | null = null;
  selectedProductId: any
  errorMsg: string;
  selectedThumbnailFile: File | null = null; 
  selectedProductFiles: File[] = []; 
  prod_id:any;

  constructor(
    public addProductService: MainServiceService, 
    private fb: FormBuilder, 
    private utilityService: UtilityService,
    private toastr: ToastrService, 
    private loaderService: LoaderService
  ) { };

  ngOnInit(): void {
    this.loaderService.hide();
    this.initForm();
    this.loadCountries();
    this.loadCategories();

    const data = this.utilityService.getLocalStorage("ProductDetails");
    if (data) {
      const productDetails = JSON.parse(data);

      if (productDetails.prodType === 'edit') {
        this.selectedProductId = productDetails.prodId;
        this.isedit = true;
        this.loadProductDetails(this.selectedProductId);
        this.loaderService.hide();
      }
    } else {
      this.selectedProductId = null;
    }
  }

  get name() {
    return this.add_Product.get('name')!;
  }
  
  get category() {
    return this.add_Product.get('category')!;
  }
  
  get countryId() {
    return this.add_Product.get('countryId')
  }
  
  get product_images() {
    return this.add_Product.get('product_images')!;
  }
  
  get thumbnail_product_image() {
    return this.add_Product.get('thumbnail_product_image')!;
  }
  
  get minimum_order_place() {
    return this.add_Product.get('minimum_order_place')!;
  }
  
  get maximum_order_place() {
    return this.add_Product.get('maximum_order_place')!;
  }
  
  get price() {
    return this.add_Product.get('price')!;
  }

  private initForm(): void {
    this.add_Product = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      category: ['', [Validators.required]],
      countryId: ['', [Validators.required]],
      product_images: [[], [Validators.required]],
      thumbnail_product_image: [null, [Validators.required]],
      minimum_order_place: ['', [Validators.required, Validators.min(1)]],
      maximum_order_place: ['', [Validators.required, Validators.max(10)]],
      price: ['', [Validators.required]]
    });
    if(this.isedit= true){
      this.add_Product.get('thumbnail_product_image')?.clearValidators();
      this.add_Product.get('product_images')?.clearValidators();
    }else {
      this.add_Product.get('thumbnail_product_image')?.setValidators([Validators.required]);
      this.add_Product.get('product_images')?.setValidators([Validators.required]);
    }
  }

  loadCategories(): void {
    this.addProductService.getActiveCategory().subscribe({
      next: (data) => {
        this.categories = data;
        this.loaderService.hide();
      },
      error: (err) => {
        console.error('Category load failed', err);
      }
    });
  }

  loadCountries(): void {
    this.addProductService.getCountries(0, '', 0).subscribe({
      next: (data) => {
        this.countries = data;
        this.loaderService.hide();
      },
      error: (err) => {
        console.error('Country load failed', err);
      }
    });
  }

  async addProduct() {
    if (this.add_Product.invalid) {
      Object.keys(this.add_Product.controls).forEach((key) => {
        const control = this.add_Product.get(key);
        control?.markAsTouched();
      });
      this.toastr.error(`Please fill up all details`);
      this.loaderService.hide();
      return;
    }

    // Check if files are selected
    if (!this.selectedThumbnailFile) {
      this.toastr.error('Please select a thumbnail image');
      return;
    }

    if (this.selectedProductFiles.length === 0) {
      this.toastr.error('Please select product images');
      return;
    }

    this.isLoading = true;
    this.loaderService.show();

    const { name, description, category, countryId, minimum_order_place, maximum_order_place, price } = this.add_Product.value;
    try {
    
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description || '');
      formData.append('category', category);
      formData.append('countryId', countryId);
      formData.append('minimum_order_place', minimum_order_place.toString());
      formData.append('maximum_order_place', maximum_order_place.toString());
      formData.append('price', price.toString());
      
     
      if (this.selectedThumbnailFile) {
        formData.append('thumbnail_product_image', this.selectedThumbnailFile, this.selectedThumbnailFile.name);
      }
      
      this.selectedProductFiles.forEach((file, index) => {
        formData.append(`product_images`, file, file.name);
      });    
      const success = await this.addProductService.addNewProduct(formData);
      this.toastr.success("Product Added Successfully");
    this.resetForm();
    } catch (e: any) {
      console.error('Error adding product:', e);
      this.toastr.error('Failed to add product');
    } finally {
      this.isLoading = false;
      this.loaderService.hide();
    }
  }

  onThumbnailFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.toastr.error('Please select a valid image file');
        return;
      }

      this.selectedThumbnailFile = file;
      console.log("Selected thumbnail file:", this.selectedThumbnailFile);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.thumbnailProductImagePreview = [e.target.result];
        this.add_Product.patchValue({ thumbnail_product_image: file });
        this.thumbnail_product_image.setErrors(null);
      };
      reader.readAsDataURL(file);
    }
  }

  onProductImagesSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedProductFiles = [];
      this.productImagesPreview = [];
      
      const files = Array.from(input.files);
      
      // Validate all files are images
      for (let file of files) {
        if (!file.type.startsWith('image/')) {
          this.toastr.error('Please select only image files');
          return;
        }
      }

    
      let processedCount = 0;
      files.forEach((file, index) => {
        this.selectedProductFiles.push(file);
        
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.productImagesPreview.push(e.target.result);
          processedCount++;
          
        
          if (processedCount === files.length) {
            this.add_Product.patchValue({ product_images: this.selectedProductFiles });
            this.product_images.setErrors(null);
          }
        };
        reader.readAsDataURL(file);
      });

      console.log("Selected product files:", this.selectedProductFiles);
    }
  }

  removeThumbnailImage(): void {
    this.thumbnailProductImagePreview = [];
    this.selectedThumbnailFile = null;
    this.add_Product.patchValue({ thumbnail_product_image: null });
    this.thumbnail_product_image.setErrors({ required: true });
  }

  removeProductImage(index: number): void {
    this.selectedProductFiles.splice(index, 1);
    this.productImagesPreview.splice(index, 1);

    this.add_Product.patchValue({ product_images: this.selectedProductFiles });

    if (this.selectedProductFiles.length === 0) {
      this.product_images.setErrors({ required: true });
    }
  }

  // loadProductDetails(id: number): void {
  //   console.log(id);
  //   this.addProductService.getProductInfoById(id).subscribe({
  //     next: (res: any) => {
  //       console.log(res);
  //       if (res && res.lenght>0) {
  //         this.add_Product.patchValue({
  //           name: res[0].name,
  //           description: res[0].description,
  //           category: res[0].category,
  //           countryId: res[0].country_id,
  //           minimum_order_place: res[0].minimum_order_place,
  //           maximum_order_place: res[0].maximum_order_place,
  //           price: res[0].price,
  //         });
  //         this.productImagesPreview = res[0].product_images || [];
  //         this.thumbnailProductImagePreview = res[0].thumbnail_product_image ? [res[0].thumbnail_product_image] : [];
  //         this.loaderService.hide();
  //       }
  //     },
  //     error: (err) => {
  //       console.error('Failed to load product details', err);
  //     }
  //   });
  // }

  // updateProductDetails(){
  //   if(this.add_Product.invalid){
  //     this.toastr.error('Please Fill all required fields');
  //     return;
  //   }
  //   console.log("this.prodId"+ this.prod_id);
  //   this.addProductService.updateproduct(
  //     // this.add_Product.get('product_id')?.value,
  //     this.add_Product.get('first')?.value,
  //     this.add_Product.get('description').value,
  //     this.add_Product.get('category').value,
  //     this.add_Product.get('countryId').value,
  //     this.add_Product.get('product_images').value,
  //     this.add_Product.get('thumbnail_product_image').value,
  //   this.prod_id,
  // ).subscribe({
  //   next:(res)=>{
  //     if(res.status){
  //       this.toastr.success("Product updated Successfully");
  //     }else {
  //       this.toastr.error("Failed to update Product");
  //     }
  //     this.loaderService.hide();
  //   },
  //   error: (err) => {
  //     console.error(err);
  //     this.toastr.error("Something went wrong.");
  //   }
  // }) 
    
  // }
  loadProductDetails(id: number): void {
  this.addProductService.getProductInfoById(id).subscribe({
    next: (res: any) => {
      if (res && res.length > 0) {
        const product = res[0];
        this.prod_id = product.product_id; 

        this.add_Product.patchValue({
          name: product.name,
          description: product.description,
          category: product.category,
          countryId: product.country_id,
          minimum_order_place: product.minimum_order_place,
          maximum_order_place: product.maximum_order_place,
          price: product.price,
        });

        this.productImagesPreview = product.product_images || [];
        this.thumbnailProductImagePreview = product.thumbnail_product_image
          ? [product.thumbnail_product_image]
          : [];
      }
    }
  });
}

  updateProductDetails() {
  if (this.add_Product.invalid) {
    this.toastr.error('Please fill all required fields');
    return;
  }

  const formData = new FormData();
  formData.append('product_id', String(this.prod_id));
  Object.entries(this.add_Product.value).forEach(([key, value]) => {
    
    if (value !== null && value !== undefined) {
      formData.append(key, String(value));
    }
  });

  if (this.selectedThumbnailFile) {
    formData.append('thumbnail_product_image', this.selectedThumbnailFile);
  }
  this.selectedProductFiles.forEach(file =>
    formData.append('product_images', file)
  );

  this.loaderService.show();
  this.addProductService.updateproduct(formData).subscribe({
    next: (res) => {
      if (res.status) {
        this.toastr.success('Product updated successfully');
      } else {
        this.toastr.error('Failed to update product');
      }
      this.loaderService.hide();
    },
    error: () => {
      this.toastr.error('Something went wrong.');
      this.loaderService.hide();
    }
  });
}
  onSubmit() {
    if (this.add_Product.invalid) {
      return; 
    }

    if (this.isedit) {
      this.updateProductDetails();
    } else {
      this.addProduct();
    }
  }
  private resetForm(): void {
    this.add_Product.reset();
    this.selectedThumbnailFile = null;
    this.selectedProductFiles = [];
    this.thumbnailProductImagePreview = [];
    this.productImagesPreview = [];
    this.initForm();
  }

}