import { TestBed } from '@angular/core/testing';
import { RideService } from './ride.service';
import { VehicleType, Ride } from '../models/ride.model';

describe('RideService', () => {
  let service: RideService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RideService);
    // Clear localStorage before each test
    localStorage.clear();
    service.clearAllRides();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('addRide', () => {
    it('should add a new ride successfully', () => {
      const ride = {
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office Gate',
        destination: 'Main Street'
      };

      const result = service.addRide(ride);
      expect(result).toBe(true);
      
      const rides = service.getAllRides();
      expect(rides.length).toBe(1);
      expect(rides[0].employeeId).toBe('EMP001');
    });

    it('should not allow same employee to add multiple rides', () => {
      const ride1 = {
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office Gate',
        destination: 'Main Street'
      };

      const ride2 = {
        employeeId: 'EMP001',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA-02-CD-5678',
        vacantSeats: 1,
        time: '10:00',
        pickupPoint: 'Home',
        destination: 'Office'
      };

      service.addRide(ride1);
      const result = service.addRide(ride2);
      
      expect(result).toBe(false);
      expect(service.getAllRides().length).toBe(1);
    });

    it('should generate unique IDs for rides', () => {
      const ride1 = {
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office Gate',
        destination: 'Main Street'
      };

      const ride2 = {
        employeeId: 'EMP002',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA-02-CD-5678',
        vacantSeats: 1,
        time: '10:00',
        pickupPoint: 'Home',
        destination: 'Office'
      };

      service.addRide(ride1);
      service.addRide(ride2);

      const rides = service.getAllRides();
      expect(rides[0].id).toBeTruthy();
      expect(rides[1].id).toBeTruthy();
      expect(rides[0].id).not.toBe(rides[1].id);
    });
  });

  describe('bookRide', () => {
    let testRide: any;

    beforeEach(() => {
      testRide = {
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office Gate',
        destination: 'Main Street'
      };
      service.addRide(testRide);
    });

    it('should book a ride successfully', () => {
      const rides = service.getAllRides();
      const rideId = rides[0].id;

      const result = service.bookRide({
        employeeId: 'EMP002',
        rideId: rideId
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe('Ride booked successfully');

      const updatedRides = service.getAllRides();
      expect(updatedRides[0].vacantSeats).toBe(2);
      expect(updatedRides[0].bookedBy).toContain('EMP002');
    });

    it('should not allow employee to book their own ride', () => {
      const rides = service.getAllRides();
      const rideId = rides[0].id;

      const result = service.bookRide({
        employeeId: 'EMP001',
        rideId: rideId
      });

      expect(result.success).toBe(false);
      expect(result.message).toBe('You cannot book your own ride');
    });

    it('should not allow same employee to book ride twice', () => {
      const rides = service.getAllRides();
      const rideId = rides[0].id;

      service.bookRide({ employeeId: 'EMP002', rideId: rideId });
      const result = service.bookRide({ employeeId: 'EMP002', rideId: rideId });

      expect(result.success).toBe(false);
      expect(result.message).toBe('You have already booked this ride');
    });

    it('should not allow booking when no seats available', () => {
      // Book all seats
      const rides = service.getAllRides();
      const rideId = rides[0].id;

      service.bookRide({ employeeId: 'EMP002', rideId: rideId });
      service.bookRide({ employeeId: 'EMP003', rideId: rideId });
      service.bookRide({ employeeId: 'EMP004', rideId: rideId });

      const result = service.bookRide({ employeeId: 'EMP005', rideId: rideId });

      expect(result.success).toBe(false);
      expect(result.message).toBe('No vacant seats available');
    });

    it('should return error for non-existent ride', () => {
      const result = service.bookRide({
        employeeId: 'EMP002',
        rideId: 'non-existent-id'
      });

      expect(result.success).toBe(false);
      expect(result.message).toBe('Ride not found');
    });
  });

  describe('getAvailableRides', () => {
    beforeEach(() => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      service.addRide({
        employeeId: 'EMP002',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA-02-CD-5678',
        vacantSeats: 1,
        time: '10:30',
        pickupPoint: 'Station',
        destination: 'Mall'
      });

      service.addRide({
        employeeId: 'EMP003',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-03-EF-9012',
        vacantSeats: 2,
        time: '11:00',
        pickupPoint: 'Park',
        destination: 'Office'
      });
    });

    it('should return all available rides when no filter applied', () => {
      const rides = service.getAvailableRides();
      expect(rides.length).toBe(3);
    });

    it('should filter rides by vehicle type', () => {
      const carRides = service.getAvailableRides(undefined, VehicleType.CAR);
      expect(carRides.length).toBe(2);
      carRides.forEach(ride => {
        expect(ride.vehicleType).toBe(VehicleType.CAR);
      });

      const bikeRides = service.getAvailableRides(undefined, VehicleType.BIKE);
      expect(bikeRides.length).toBe(1);
      expect(bikeRides[0].vehicleType).toBe(VehicleType.BIKE);
    });

    it('should filter rides by time with ±60 minutes buffer', () => {
      const rides = service.getAvailableRides('09:30');
      // Should match 09:00 (30 min before) and 10:30 (60 min after)
      expect(rides.length).toBe(2);
    });

    it('should filter rides by both time and vehicle type', () => {
      const rides = service.getAvailableRides('09:30', VehicleType.CAR);
      // Should match only 09:00 CAR
      expect(rides.length).toBe(1);
      expect(rides[0].vehicleType).toBe(VehicleType.CAR);
      expect(rides[0].time).toBe('09:00');
    });

    it('should exclude rides with no vacant seats', () => {
      const rides = service.getAllRides();
      const rideWithNoSeats = rides[0];

      // Book all seats
      service.bookRide({ employeeId: 'EMP004', rideId: rideWithNoSeats.id });
      service.bookRide({ employeeId: 'EMP005', rideId: rideWithNoSeats.id });
      service.bookRide({ employeeId: 'EMP006', rideId: rideWithNoSeats.id });

      const availableRides = service.getAvailableRides();
      expect(availableRides.length).toBe(2);
      expect(availableRides.some(r => r.id === rideWithNoSeats.id)).toBe(false);
    });
  });

  describe('isEmployeeIdUnique', () => {
    it('should return true for new employee ID', () => {
      expect(service.isEmployeeIdUnique('EMP001')).toBe(true);
    });

    it('should return false for existing employee ID', () => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      expect(service.isEmployeeIdUnique('EMP001')).toBe(false);
    });
  });

  describe('localStorage persistence', () => {
    it('should save rides to localStorage', () => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      const stored = localStorage.getItem('transport_facility_rides');
      expect(stored).toBeTruthy();
      
      const rides = JSON.parse(stored!);
      expect(rides.length).toBe(1);
      expect(rides[0].employeeId).toBe('EMP001');
    });

    it('should load rides from localStorage on initialization', () => {
      // Add ride using first service instance
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA-01-AB-1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Office',
        destination: 'Home'
      });

      // Create new service instance
      const newService = new RideService();
      const rides = newService.getAllRides();
      
      expect(rides.length).toBe(1);
      expect(rides[0].employeeId).toBe('EMP001');
    });
  });
});
