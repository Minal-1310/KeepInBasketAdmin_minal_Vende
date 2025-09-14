import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

interface User {
  id: number;
  username: string;
  role: string;
  displayName: string;
  email: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUser: User | null = null;
 constructor(private http: HttpClient,private router: Router){
  this.loadUserFromStorage();
 }
   
    login(username: string, password: string): Promise<boolean> {
  return new Promise((resolve) => {
    this.http.post('https://keepinbasket.ortdemo.com/api/sign-in', {
      email: username,
      password: password
    })
    .subscribe({
      next: (response: any) => {
        console.log('API Response:', response);

        if (response?.status && response?.data?.length > 0) {
          const token = response.data[0].token;
          this.setCurrentUser(response.data[0]);
          localStorage.setItem('TOKEN', token);
          console.log('Token:', token);
          resolve(true); 
        } else {
          resolve(false); 
        }
      },
      error: (err) => {
        console.error('Error:', err);
        resolve(false); 
      }
    });
  });
}

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUser = null;
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.currentUser;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  private setCurrentUser(user: User): void {
    this.currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  private loadUserFromStorage(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
      } catch (e) {
        console.error('Error parsing stored user', e);
        this.currentUser = null;
      }
    }
  }
 

  onLogin(obj : any) : Observable<any> {
    return this.http.post('https://keepinbasket.ortdemo.com/api/',obj);
  }
}
