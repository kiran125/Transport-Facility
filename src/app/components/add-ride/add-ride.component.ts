import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RideService } from '../../services/ride.service';
import { VehicleType } from '../../models/ride.model';
import { ValidationMessages } from '../../models/validation-messages';

@Component({
  selector: 'app-add-ride',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-ride.component.html',
  styleUrls: ['./add-ride.component.css']
})
export class AddRideComponent implements OnInit {
  rideForm!: FormGroup;
  vehicleTypes = Object.values(VehicleType);
  validationMessages = ValidationMessages;
  submitted = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private rideService: RideService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  /**
   * Initialize the ride form with validation
   */
  private initializeForm(): void {
    this.rideForm = this.fb.group({
      employeeId: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9]+$/)
      ]],
      vehicleType: ['', Validators.required],
      vehicleNo: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9-]+$/)
      ]],
      vacantSeats: ['', [
        Validators.required,
        Validators.min(1),
        Validators.pattern(/^[0-9]+$/)
      ]],
      time: ['', Validators.required],
      pickupPoint: ['', [
        Validators.required,
        Validators.minLength(3)
      ]],
      destination: ['', [
        Validators.required,
        Validators.minLength(3)
      ]]
    });
  }

  /**
   * Get form control for easy access in template
   */
  get f() {
    return this.rideForm.controls;
  }

  /**
   * Check if a field has errors and is touched or submitted
   */
  hasError(fieldName: string, errorType?: string): boolean {
    const field = this.rideForm.get(fieldName);
    if (!field) return false;

    if (errorType) {
      return !!(field.hasError(errorType) && (field.touched || this.submitted));
    }
    return !!(field.invalid && (field.touched || this.submitted));
  }

  /**
   * Get error message for a field
   */
  getErrorMessage(fieldName: string): string {
    const field = this.rideForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.hasError('required')) {
      switch (fieldName) {
        case 'employeeId': return ValidationMessages.EMPLOYEE_ID_REQUIRED;
        case 'vehicleType': return ValidationMessages.VEHICLE_TYPE_REQUIRED;
        case 'vehicleNo': return ValidationMessages.VEHICLE_NO_REQUIRED;
        case 'vacantSeats': return ValidationMessages.VACANT_SEATS_REQUIRED;
        case 'time': return ValidationMessages.TIME_REQUIRED;
        case 'pickupPoint': return ValidationMessages.PICKUP_POINT_REQUIRED;
        case 'destination': return ValidationMessages.DESTINATION_REQUIRED;
        default: return 'This field is required';
      }
    }

    if (field.hasError('pattern')) {
      if (fieldName === 'employeeId') {
        return ValidationMessages.EMPLOYEE_ID_PATTERN;
      }
      if (fieldName === 'vehicleNo') {
        return 'Vehicle Number must be alphanumeric';
      }
      if (fieldName === 'vacantSeats') {
        return 'Vacant Seats must be a number';
      }
    }

    if (field.hasError('min') && fieldName === 'vacantSeats') {
      return ValidationMessages.VACANT_SEATS_MIN;
    }

    if (field.hasError('minlength')) {
      return `Minimum length is ${field.errors['minlength'].requiredLength} characters`;
    }

    return '';
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    // Validate form
    if (this.rideForm.invalid) {
      this.markFormGroupTouched(this.rideForm);
      return;
    }

    const formValue = this.rideForm.value;

    // Check if employee ID is unique
    if (!this.rideService.isEmployeeIdUnique(formValue.employeeId)) {
      this.errorMessage = 'Employee ID already has a ride for today. Each employee can only add one ride per day.';
      return;
    }

    // Add the ride
    const success = this.rideService.addRide({
      employeeId: formValue.employeeId,
      vehicleType: formValue.vehicleType,
      vehicleNo: formValue.vehicleNo,
      vacantSeats: parseInt(formValue.vacantSeats, 10),
      time: formValue.time,
      pickupPoint: formValue.pickupPoint,
      destination: formValue.destination
    });

    if (success) {
      this.successMessage = 'Ride added successfully!';
      this.resetForm();
    } else {
      this.errorMessage = 'Failed to add ride. Please try again.';
    }
  }

  /**
   * Mark all fields as touched to show validation errors
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Reset the form
   */
  resetForm(): void {
    this.rideForm.reset();
    this.submitted = false;
  }
}
