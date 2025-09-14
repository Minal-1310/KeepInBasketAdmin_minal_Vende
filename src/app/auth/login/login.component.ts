import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { ToastrService } from 'ngx-toastr';

import { AuthService } from '../../core/services/auth.service';
import { LoaderService } from '../../shared/loader/loader.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  loginForm!: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private toastr: ToastrService,
    private loaderService: LoaderService
  ) {}

  ngOnInit(): void {
    this.loaderService.hide();
    this.initForm();
  }

  get usernameControl() {
    return this.loginForm.get('username')!;
  }

  get passwordControl() {
    return this.loginForm.get('password')!;
  }

  private initForm(): void {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  async onLogin() {
    console.log('Login form value:', this.loginForm.value);
    if (this.loginForm.invalid) {
      // Mark all form controls as touched to trigger validation messages
      Object.keys(this.loginForm.controls).forEach((key) => {
        const control = this.loginForm.get(key);
        control?.markAsTouched();
        this.loaderService.hide();
      });
      return;
    }

    this.isLoading = true;

    const { username, password } = this.loginForm.value;

    try {
      const success = await this.authService.login(username, password);
      
      if (success) {
        this.router.navigate(['/admin/dashboard']);
      } else {
        this.toastr.error('Invalid credentials');
      }
        this.loaderService.hide();

    } catch (error) {
      this.toastr.error('An error occured during login');
      console.error('Login error:', error);
    } finally {
      this.isLoading = false;
    }
  }


}
