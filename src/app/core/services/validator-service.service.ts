import { Injectable } from '@angular/core';
import { UtilityService } from './utility.service';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class ValidatorServiceService {

  constructor(private utilityService: UtilityService) { }
    requiredValidator(type: 'text' | 'select', name: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      let space=!String(value).trim().length;

      if (value === null || value === undefined || value === '' || value=="undefined" || value=="null" || space) {
        if (type === 'text') {
          return { message: `Please provide ${name}` };
        } 
        else if (type === 'select') {
          return { message: `Please select ${name}` };
        }
      }

      return null;
    };
  }
    notZeroValidator(msg: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      return value === 0 ? { message: msg } : null;
    };
  }
}
