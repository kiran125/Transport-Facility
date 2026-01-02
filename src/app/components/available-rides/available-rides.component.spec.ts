import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { AvailableRidesComponent } from './available-rides.component';
import { RideService } from '../../services/ride.service';
import { VehicleType } from '../../models/ride.model';

describe('AvailableRidesComponent', () => {
  let component: AvailableRidesComponent;
  let fixture: ComponentFixture<AvailableRidesComponent>;
  let rideService: RideService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailableRidesComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(AvailableRidesComponent);
    component = fixture.componentInstance;
    rideService = TestBed.inject(RideService);
    rideService.clearAllRides();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize forms', () => {
    expect(component.filterForm).toBeDefined();
    expect(component.bookingForm).toBeDefined();
  });

  describe('Rides Display', () => {
    beforeEach(() => {
      rideService.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      rideService.addRide({
        employeeId: 'EMP002',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA-02-CD-5678',
        vacantSeats: 1,
        time: '10:00',
        pickupPoint: 'Station',
        destination: 'Mall'
      });

      component.ngOnInit();
    });

    it('should load all rides on initialization', () => {
      expect(component.rides.length).toBe(2);
      expect(component.filteredRides.length).toBe(2);
    });

    it('should filter rides by vehicle type', () => {
      component.filterForm.patchValue({ vehicleType: VehicleType.CAR });
      component.applyFilters();

      expect(component.filteredRides.length).toBe(1);
      expect(component.filteredRides[0].vehicleType).toBe(VehicleType.CAR);
    });

    it('should filter rides by time', () => {
      component.filterForm.patchValue({ time: '09:30' });
      component.applyFilters();

      // Should include rides within ±60 minutes
      expect(component.filteredRides.length).toBe(2);
    });

    it('should clear filters', () => {
      component.filterForm.patchValue({
        time: '09:00',
        vehicleType: VehicleType.CAR
      });
      component.applyFilters();

      component.clearFilters();

      expect(component.filterForm.get('time')?.value).toBeNull();
      expect(component.filterForm.get('vehicleType')?.value).toBeNull();
    });
  });

  describe('Ride Booking', () => {
    let testRideId: string;

    beforeEach(() => {
      rideService.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      component.ngOnInit();
      testRideId = component.filteredRides[0].id;
    });

    it('should select a ride for booking', () => {
      const ride = component.filteredRides[0];
      component.selectRide(ride);

      expect(component.selectedRide).toBe(ride);
    });

    it('should close booking modal', () => {
      component.selectedRide = component.filteredRides[0];
      component.closeBooking();

      expect(component.selectedRide).toBeNull();
    });

    it('should book ride successfully', () => {
      const ride = component.filteredRides[0];
      component.selectRide(ride);
      component.bookingForm.patchValue({ employeeId: 'EMP002' });

      component.bookRide();

      expect(component.successMessage).toBe('Ride booked successfully');
      expect(component.errorMessage).toBe('');
    });

    it('should not allow booking own ride', () => {
      const ride = component.filteredRides[0];
      component.selectRide(ride);
      component.bookingForm.patchValue({ employeeId: 'EMP001' });

      component.bookRide();

      expect(component.errorMessage).toBe('You cannot book your own ride');
      expect(component.successMessage).toBe('');
    });

    it('should validate booking form', () => {
      const ride = component.filteredRides[0];
      component.selectRide(ride);

      component.bookRide();

      expect(component.bookingForm.get('employeeId')?.touched).toBe(true);
    });

    it('should update rides after booking', (done) => {
      const ride = component.filteredRides[0];
      const initialSeats = ride.vacantSeats;
      
      component.selectRide(ride);
      component.bookingForm.patchValue({ employeeId: 'EMP002' });
      component.bookRide();

      setTimeout(() => {
        const updatedRides = rideService.getAllRides();
        const updatedRide = updatedRides.find(r => r.id === ride.id);
        expect(updatedRide?.vacantSeats).toBe(initialSeats - 1);
        done();
      }, 100);
    });
  });

  describe('Status Display', () => {
    it('should return correct status class for available rides', () => {
      const ride = {
        id: '1',
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 5,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home',
        bookedBy: [],
        createdAt: new Date()
      };

      expect(component.getRideStatusClass(ride)).toBe('status-available');
    });

    it('should return correct status class for limited seats', () => {
      const ride = {
        id: '1',
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 2,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home',
        bookedBy: [],
        createdAt: new Date()
      };

      expect(component.getRideStatusClass(ride)).toBe('status-limited');
    });

    it('should return correct status class for full rides', () => {
      const ride = {
        id: '1',
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 0,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home',
        bookedBy: [],
        createdAt: new Date()
      };

      expect(component.getRideStatusClass(ride)).toBe('status-full');
    });

    it('should return correct status text', () => {
      const ride1 = { vacantSeats: 0 } as any;
      expect(component.getStatusText(ride1)).toBe('Full');

      const ride2 = { vacantSeats: 1 } as any;
      expect(component.getStatusText(ride2)).toBe('1 seat left');

      const ride3 = { vacantSeats: 3 } as any;
      expect(component.getStatusText(ride3)).toBe('3 seats available');
    });
  });

  describe('Cleanup', () => {
    it('should unsubscribe on destroy', () => {
      spyOn(component['destroy$'], 'next');
      spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(component['destroy$'].next).toHaveBeenCalled();
      expect(component['destroy$'].complete).toHaveBeenCalled();
    });
  });
});
