import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { AddRideComponent } from './add-ride.component';
import { RideService } from '../../services/ride.service';
import { VehicleType } from '../../models/ride.model';

describe('AddRideComponent', () => {
  let component: AddRideComponent;
  let fixture: ComponentFixture<AddRideComponent>;
  let rideService: RideService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddRideComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(AddRideComponent);
    component = fixture.componentInstance;
    rideService = TestBed.inject(RideService);
    rideService.clearAllRides();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.rideForm).toBeDefined();
    expect(component.rideForm.get('employeeId')?.value).toBe('');
    expect(component.rideForm.get('vehicleType')?.value).toBe('');
    expect(component.rideForm.get('vehicleNo')?.value).toBe('');
  });

  describe('Form Validation', () => {
    it('should invalidate form when fields are empty', () => {
      expect(component.rideForm.valid).toBe(false);
    });

    it('should validate employee ID pattern', () => {
      const employeeId = component.rideForm.get('employeeId');
      
      employeeId?.setValue('');
      expect(employeeId?.hasError('required')).toBe(true);

      employeeId?.setValue('EMP@001');
      expect(employeeId?.hasError('pattern')).toBe(true);

      employeeId?.setValue('EMP001');
      expect(employeeId?.valid).toBe(true);
    });

    it('should validate vacant seats', () => {
      const vacantSeats = component.rideForm.get('vacantSeats');
      
      vacantSeats?.setValue('');
      expect(vacantSeats?.hasError('required')).toBe(true);

      vacantSeats?.setValue('0');
      expect(vacantSeats?.hasError('min')).toBe(true);

      vacantSeats?.setValue('abc');
      expect(vacantSeats?.hasError('pattern')).toBe(true);

      vacantSeats?.setValue('3');
      expect(vacantSeats?.valid).toBe(true);
    });

    it('should validate all required fields', () => {
      const requiredFields = [
        'employeeId',
        'vehicleType',
        'vehicleNo',
        'vacantSeats',
        'time',
        'pickupPoint',
        'destination'
      ];

      requiredFields.forEach(field => {
        const control = component.rideForm.get(field);
        expect(control?.hasError('required')).toBe(true);
      });
    });
  });

  describe('Form Submission', () => {
    it('should not submit invalid form', () => {
      component.onSubmit();
      expect(component.submitted).toBe(true);
      expect(rideService.getAllRides().length).toBe(0);
    });

    it('should submit valid form successfully', () => {
      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: '3',
        time: '09:00',
        pickupPoint: 'Office Gate',
        destination: 'Main Street'
      });

      component.onSubmit();

      expect(component.successMessage).toBe('Ride added successfully!');
      expect(component.errorMessage).toBe('');
      expect(rideService.getAllRides().length).toBe(1);
    });

    it('should show error when employee already has a ride', () => {
      // Add first ride
      rideService.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      // Try to add second ride with same employee ID
      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA-02-CD-5678',
        vacantSeats: '1',
        time: '10:00',
        pickupPoint: 'Home',
        destination: 'Office'
      });

      component.onSubmit();

      expect(component.errorMessage).toContain('Employee ID already has a ride');
      expect(rideService.getAllRides().length).toBe(1);
    });

    it('should reset form after successful submission', () => {
      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: '3',
        time: '09:00',
        pickupPoint: 'Office Gate',
        destination: 'Main Street'
      });

      component.onSubmit();

      expect(component.rideForm.get('employeeId')?.value).toBeNull();
      expect(component.rideForm.get('vehicleType')?.value).toBeNull();
      expect(component.submitted).toBe(false);
    });
  });

  describe('Error Messages', () => {
    it('should return correct error message for employee ID', () => {
      const employeeId = component.rideForm.get('employeeId');
      
      employeeId?.setValue('');
      employeeId?.markAsTouched();
      expect(component.getErrorMessage('employeeId')).toBe('Employee ID is required');

      employeeId?.setValue('EMP@001');
      employeeId?.markAsTouched();
      expect(component.getErrorMessage('employeeId')).toBe('Employee ID must be alphanumeric');
    });

    it('should return correct error message for vacant seats', () => {
      const vacantSeats = component.rideForm.get('vacantSeats');
      
      vacantSeats?.setValue('');
      vacantSeats?.markAsTouched();
      expect(component.getErrorMessage('vacantSeats')).toBe('Vacant Seats is required');

      vacantSeats?.setValue('0');
      vacantSeats?.markAsTouched();
      expect(component.getErrorMessage('vacantSeats')).toBe('Vacant Seats must be at least 1');
    });
  });

  describe('Form Reset', () => {
    it('should reset form and clear messages', () => {
      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR
      });
      component.submitted = true;
      component.successMessage = 'Success';
      component.errorMessage = 'Error';

      component.resetForm();

      expect(component.rideForm.get('employeeId')?.value).toBeNull();
      expect(component.submitted).toBe(false);
    });
  });
});
