import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { RideService } from '../../services/ride.service';
import { Ride, VehicleType } from '../../models/ride.model';

@Component({
  selector: 'app-available-rides',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './available-rides.component.html',
  styleUrls: ['./available-rides.component.css']
})
export class AvailableRidesComponent implements OnInit, OnDestroy {
  rides: Ride[] = [];
  filteredRides: Ride[] = [];
  filterForm!: FormGroup;
  bookingForm!: FormGroup;
  selectedRide: Ride | null = null;
  vehicleTypes = Object.values(VehicleType);
  successMessage = '';
  errorMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private rideService: RideService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadRides();
    this.subscribeToRideChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize forms
   */
  private initializeForms(): void {
    this.filterForm = this.fb.group({
      time: [''],
      vehicleType: ['']
    });

    this.bookingForm = this.fb.group({
      employeeId: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9]+$/)
      ]]
    });

    // Apply filters when form values change
    this.filterForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.applyFilters());
  }

  /**
   * Subscribe to ride changes
   */
  private subscribeToRideChanges(): void {
    this.rideService.rides$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadRides();
      });
  }

  /**
   * Load rides from service
   */
  private loadRides(): void {
    this.rides = this.rideService.getAllRides();
    this.applyFilters();
  }

  /**
   * Apply filters to rides
   */
  applyFilters(): void {
    const { time, vehicleType } = this.filterForm.value;
    this.filteredRides = this.rideService.getAvailableRides(
      time || undefined,
      vehicleType || undefined
    );
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.filterForm.reset();
  }

  /**
   * Select a ride for booking
   */
  selectRide(ride: Ride): void {
    this.selectedRide = ride;
    this.bookingForm.reset();
    this.successMessage = '';
    this.errorMessage = '';
  }

  /**
   * Close booking modal
   */
  closeBooking(): void {
    this.selectedRide = null;
    this.bookingForm.reset();
    this.successMessage = '';
    this.errorMessage = '';
  }

  /**
   * Book the selected ride
   */
  bookRide(): void {
    if (this.bookingForm.invalid || !this.selectedRide) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const employeeId = this.bookingForm.value.employeeId;
    const result = this.rideService.bookRide({
      employeeId,
      rideId: this.selectedRide.id
    });

    if (result.success) {
      this.successMessage = result.message;
      this.errorMessage = '';
      this.bookingForm.reset();
      
      // Close modal after 2 seconds
      setTimeout(() => {
        this.closeBooking();
      }, 2000);
    } else {
      this.errorMessage = result.message;
      this.successMessage = '';
    }
  }

  /**
   * Check if booking form has errors
   */
  hasBookingError(fieldName: string): boolean {
    const field = this.bookingForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  /**
   * Get booking form error message
   */
  getBookingErrorMessage(fieldName: string): string {
    const field = this.bookingForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.hasError('required')) {
      return 'Employee ID is required';
    }
    if (field.hasError('pattern')) {
      return 'Employee ID must be alphanumeric';
    }
    return '';
  }

  /**
   * Format time for display
   */
  formatTime(time: string): string {
    return time;
  }

  /**
   * Get ride status badge class
   */
  getRideStatusClass(ride: Ride): string {
    if (ride.vacantSeats === 0) {
      return 'status-full';
    } else if (ride.vacantSeats <= 2) {
      return 'status-limited';
    }
    return 'status-available';
  }

  /**
   * Get status text
   */
  getStatusText(ride: Ride): string {
    if (ride.vacantSeats === 0) {
      return 'Full';
    } else if (ride.vacantSeats === 1) {
      return '1 seat left';
    }
    return `${ride.vacantSeats} seats available`;
  }
}
