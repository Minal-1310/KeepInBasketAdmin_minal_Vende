import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, NgModule, OnInit, Renderer2, ViewChild } from '@angular/core';
import { MainServiceService } from '../../core/services/main-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UtilityService } from '../../core/services/utility.service';
import { Router } from '@angular/router';
import { DashboardData, DEFAULT_DASHBOARD_DATA } from '../../models/dashboarddata.model';
import { LoaderService } from '../../shared/loader/loader.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule,FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  DASHBOARD_DATA: DashboardData[] = [];
  isLoading = false;
  searchVal: "";
   dashboardData: DashboardData[] = [DEFAULT_DASHBOARD_DATA];
  @ViewChild('chart') chart!: ElementRef;


  // pagination
  pageNumber = 1
  totalItems = 0;
  totalPages = 1;
  pageNumbers: number[] = [];
  visiblePages: number[] = [];
  from: number = 0;
  to: number = 0;
  itemsPerPage = 10;


  constructor(private http: HttpClient,
    private dashboardService: MainServiceService,
    private utilityService: UtilityService,
    public router: Router,
    private renderer:Renderer2,
    private loaderService: LoaderService
  ) { }

  ngOnInit(): void {
    this.getDashboardData(1,"",true);
  }

getDashboardData(page:number = 1, search: string='',showLoad: boolean): void {
   showLoad ? this.utilityService.showLoader() : "";

    let dashboardReq = {
      page: page,   
      search: search,
    };
    this.dashboardService.getdashboardlist(page, search,showLoad).subscribe({
      next: (data) => {
        console.log('Dashboard Data:', data);
        if (data?.data) {
      this.DASHBOARD_DATA = data.data;  

        const graph = this.DASHBOARD_DATA[0]?.graphCount[0];
        const total = (graph?.delivery || 0) + (graph?.pending || 0) + (graph?.confirm || 0);
        if (total === 0) {
  this.renderer.setStyle(this.chart.nativeElement, 'background', '#D3D3D3');
} else {
  const deliveredPercent = (graph.delivery / total) * 100;
  const pendingPercent = (graph.pending / total) * 100;
  const confirmedPercent = (graph.confirm / total) * 100;

  const pendingEnd = deliveredPercent + pendingPercent;
  const confirmEnd = pendingEnd + confirmedPercent;

  this.handleChart(deliveredPercent, pendingEnd, confirmEnd);
}
    }
    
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
      error: (error) => {
        console.error('Error fetching dashboard data:', error);
      }
    });
  }

   changePage(direction: string) {
    if (direction === 'prev' && this.pageNumber > 1) {
      this.pageNumber--;
    } else if (direction === 'next' && this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }

    this.getDashboardData(this.pageNumber, this.searchVal, true);
    this.updateVisiblePages();
  }

  goToPage(page: number) {
    if (page !== this.pageNumber) {
      this.pageNumber = page;
      this.getDashboardData(this.pageNumber, this.searchVal, true);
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
   handleChart(delivery: number, pending: number, confirm: number) {
  setTimeout(() => {
    this.renderer.setStyle(
      this.chart.nativeElement,
      'background',
      'conic-gradient(' +
        '#28a745 0% ' + delivery + '%, ' +
        '#ffc107 ' + delivery + '% ' + pending + '%, ' +
        '#007bff ' + pending + '% ' + confirm + '%, ' +
        '#D3D3D3 ' + confirm + '% 100%)'
    );
  }, 0);
}

  viewOrder(order_id: string) {
  console.log("Navigating to View Order with ID:", order_id);
  this.utilityService.setLocalStorage("OrderDetails", JSON.stringify({orderId: order_id}));
  this.router.navigate(['/admin/view-order', order_id]);
} 

}
