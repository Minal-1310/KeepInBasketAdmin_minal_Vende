import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faBarcode,
  faChartLine,
  faChevronDown,
  faLayerGroup,
  faPager,
  faRectangleList,
  faShop,
  faGlobe,
  faSterlingSign,
  faUsers,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { Subject, takeUntil } from 'rxjs';

interface NavItem {
  title: string;
  icon: string;
  link?: string;
  children?: NavItem[];
  expanded?: boolean;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, FontAwesomeModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
  animations: [
    trigger('expandCollapse', [
      state(
        'collapsed',
        style({
          height: '0px',
          overflow: 'hidden',
          opacity: 0,
        })
      ),
      state(
        'expanded',
        style({
          height: '*',
          overflow: 'hidden',
          opacity: 1,
        })
      ),
      transition('collapsed <=> expanded', [animate('300ms ease')]),
    ]),
  ],
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() isCollapsed = false;
  @Output() sidebarToggle = new EventEmitter<void>();

  constructor(private router: Router) {}

  navItems: NavItem[] = [
    {
      title: 'Dashboard',
      icon: 'dashboard',
      link: '/admin/dashboard',
    },
    {
      title: 'Order Management',
      icon: 'orders',
      link: '/admin/order-management',
    },
    {
      title: 'Product Management',
      icon: 'shop',
      children: [
        {
          title: 'Category Master',
          icon: 'categories',
          link: '/admin/category-master',
        },
        {
          title: 'Product Master',
          icon: 'products',
          link: '/admin/product-master',
        },
       
         {
          title: 'change Price',
          icon: 'price',
          link: '/admin/change-price',
        },
        
         {
          title: 'Country Master',
          icon: 'country',
          link: '/admin/country-master',
        },
      ],
    },
    {
      title: 'Customer Management',
      icon: 'users',
      link: '/admin/customer-management',
    }
    // {
    //   title: 'Reports & Analytics',
    //   icon: 'reports',
    //   link: '/admin/reports-and-analytics',
    // },
    // {
    //   title: 'User Management',
    //   icon: 'users',
    //   children: [
    //     {
    //       title: 'Users',
    //       icon: 'user',
    //       link: '/admin/users',
    //     },
    //     {
    //       title: 'Roles',
    //       icon: 'roles',
    //       link: '/admin/roles',
    //     },
    //   ],
    // },
    // {
    //   title: 'Content',
    //   icon: 'content',
    //   children: [
    //     {
    //       title: 'Pages',
    //       icon: 'pages',
    //       link: '/admin/pages',
    //     },
    //     {
    //       title: 'Blog',
    //       icon: 'blog',
    //       link: '/admin/blog',
    //     },
    //   ],
    // },
    // {
    //   title: 'Media',
    //   icon: 'media',
    //   link: '/admin/media',
    // },
    // {
    //   title: 'Settings',
    //   icon: 'settings',
    //   link: '/admin/settings',
    // },
  ];

  icons: Record<string, any> = {
    dashboard: faPager,
    orders: faRectangleList,
    products: faBarcode,
    reports: faChartLine,
    shop: faShop,
    country : faGlobe,
    price: faSterlingSign,
    categories: faLayerGroup,
    users: faUsers,
    chevron: faChevronDown,
    close: faXmark,
  };

  currentUrl = '';
  destroy$ = new Subject<boolean>();

  ngOnInit(): void {
    this.currentUrl = this.router.url;
    const currentActiveItem = this.navItems.find((item) => {
      if (item.children) {
        return item.children.some((item) => item.link === this.currentUrl);
      }
      return false;
    });
    if (currentActiveItem) {
      currentActiveItem.expanded = true;
    }

    this.router.events.pipe(takeUntil(this.destroy$)).subscribe({
      next: (event) => {
        if (event instanceof NavigationEnd) {
          this.currentUrl = event.urlAfterRedirects;
          if (window.innerWidth < 992 && this.isCollapsed === false) {
            this.toggleSidebar();
          }
        }
      },
    });
  }

  toggleSubMenu(clickedItem: NavItem): void {
    for (const item of this.navItems) {
      if (item !== clickedItem) {
        item.expanded = false;
      }
    }
    clickedItem.expanded = !clickedItem.expanded;
  }

  toggleSidebar(): void {
    this.sidebarToggle.emit();
  }

  isSubrouteActive(children: NavItem[]): boolean {
    return children.some((item) => item.link === this.currentUrl);
  }

  ngOnDestroy(): void {
    this.destroy$.next(true);
    this.destroy$.complete();
  }
}
