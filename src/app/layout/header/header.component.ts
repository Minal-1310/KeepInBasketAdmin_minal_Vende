import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCircleUser } from '@fortawesome/free-regular-svg-icons';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, FontAwesomeModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  @Input() isCollapsed = false;
  @Output() sidebarToggle = new EventEmitter<void>();

  icons = {
    hamburger: faBars,
    user: faCircleUser,
  };

  userName:any = '';
user:any;
  constructor(private authService: AuthService) {}

  ngOnInit(): void {
     this.user = this.authService.getCurrentUser();
    // console.log(user);
    if (this.user) {
      this.userName = this.user.name || this.user.name;
    }
  }

  toggleSidebar(): void {
    this.sidebarToggle.emit();
  }

  logout(): void {
    this.authService.logout();
  }
}
