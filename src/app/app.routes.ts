import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
// import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./layout/admin-layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent
      ),
    // canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
      },
      {
        path: 'order-management',
        loadComponent: () =>
          import('./pages/order-management/order-management.component').then(
            (m) => m.OrderManagementComponent
          ),
      },
      {
        path: 'category-master',
        loadComponent: () =>
          import('./pages/category-master/category-master.component').then(
            (m) => m.CategoryMasterComponent
          ),
      },
      {
        path: 'product-master',
        loadComponent: () =>
          import('./pages/product-master/product-master.component').then(
            (m) => m.ProductMasterComponent
          ),
      },
      {
        path: 'change-price',
        loadComponent: () =>
          import('./pages/change-price/change-price.component').then(
            (m) => m.ChangePriceComponent
          ),
      },
      {
        path: 'customer-management',
        loadComponent: () =>
          import(
            './pages/customer-management/customer-management.component'
          ).then((m) => m.CustomerManagementComponent),
      },
      // {
      //   path: 'reports-and-analytics',
      //   loadComponent: () =>
      //     import(
      //       './pages/reports-and-analytics/reports-and-analytics.component'
      //     ).then((m) => m.ReportsAndAnalyticsComponent),
      // },
      
      {
        path: 'country-master',
        loadComponent: () =>
          import(
            './pages/country-master/country-master.component'
          ).then((m) => m.CountryMasterComponent),
      },
      {
       path: 'view-order/:order_id',
        loadComponent: () =>
          import(
            './pages/view-order/view-order.component'
          ).then((m) => m.ViewOrderComponent),
      },
      {
        path: 'add-product',
        loadComponent: () =>
          import(
            './pages/add-product/add-product.component'
          ).then((m) => m.AddProductComponent),
      },

       {
        path: 'add-customer',
        loadComponent: () =>
          import(
            './pages/add-customer/add-customer.component'
          ).then((m) => m.AddCustomerComponent),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/login',
  },
];
