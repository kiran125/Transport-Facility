import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Ride, VehicleType, RideBooking } from '../models/ride.model';

@Injectable({
  providedIn: 'root'
})
export class RideService {
  private readonly STORAGE_KEY = 'transport_facility_rides';
  private ridesSubject: BehaviorSubject<Ride[]>;
  public rides$: Observable<Ride[]>;

  constructor() {
    const storedRides = this.loadRidesFromStorage();
    this.ridesSubject = new BehaviorSubject<Ride[]>(storedRides);
    this.rides$ = this.ridesSubject.asObservable();
  }

  /**
   * Load rides from localStorage
   */
  private loadRidesFromStorage(): Ride[] {
    try {
      const ridesJson = localStorage.getItem(this.STORAGE_KEY);
      if (ridesJson) {
        const rides = JSON.parse(ridesJson);
        // Filter only today's rides
        return this.filterTodayRides(rides);
      }
    } catch (error) {
      console.error('Error loading rides from storage:', error);
    }
    return [];
  }

  /**
   * Save rides to localStorage
   */
  private saveRidesToStorage(rides: Ride[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(rides));
    } catch (error) {
      console.error('Error saving rides to storage:', error);
    }
  }

  /**
   * Filter rides to only include today's rides
   */
  private filterTodayRides(rides: Ride[]): Ride[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return rides.filter(ride => {
      const rideDate = new Date(ride.createdAt);
      rideDate.setHours(0, 0, 0, 0);
      return rideDate.getTime() === today.getTime();
    });
  }

  /**
   * Get all rides
   */
  getAllRides(): Ride[] {
    return this.ridesSubject.value;
  }

  /**
   * Add a new ride
   */
  addRide(ride: Omit<Ride, 'id' | 'bookedBy' | 'createdAt'>): boolean {
    // Check if employee already has a ride for today
    const existingRides = this.getAllRides();
    const hasExistingRide = existingRides.some(r => r.employeeId === ride.employeeId);
    
    if (hasExistingRide) {
      return false;
    }

    const newRide: Ride = {
      ...ride,
      id: this.generateId(),
      bookedBy: [],
      createdAt: new Date()
    };

    const updatedRides = [...existingRides, newRide];
    this.ridesSubject.next(updatedRides);
    this.saveRidesToStorage(updatedRides);
    return true;
  }

  /**
   * Book a ride
   */
  bookRide(booking: RideBooking): { success: boolean; message: string } {
    const rides = this.getAllRides();
    const rideIndex = rides.findIndex(r => r.id === booking.rideId);

    if (rideIndex === -1) {
      return { success: false, message: 'Ride not found' };
    }

    const ride = rides[rideIndex];

    // Check if employee is the ride owner
    if (ride.employeeId === booking.employeeId) {
      return { success: false, message: 'You cannot book your own ride' };
    }

    // Check if employee already booked this ride
    if (ride.bookedBy.includes(booking.employeeId)) {
      return { success: false, message: 'You have already booked this ride' };
    }

    // Check if seats are available
    if (ride.vacantSeats <= 0) {
      return { success: false, message: 'No vacant seats available' };
    }

    // Update ride
    const updatedRide = {
      ...ride,
      vacantSeats: ride.vacantSeats - 1,
      bookedBy: [...ride.bookedBy, booking.employeeId]
    };

    const updatedRides = [...rides];
    updatedRides[rideIndex] = updatedRide;

    this.ridesSubject.next(updatedRides);
    this.saveRidesToStorage(updatedRides);

    return { success: true, message: 'Ride booked successfully' };
  }

  /**
   * Get available rides with time matching (±60 minutes)
   */
  getAvailableRides(time?: string, vehicleType?: VehicleType): Ride[] {
    let rides = this.getAllRides();

    // Filter by time if provided (±60 minutes)
    if (time) {
      rides = this.filterByTime(rides, time);
    }

    // Filter by vehicle type if provided
    if (vehicleType) {
      rides = rides.filter(r => r.vehicleType === vehicleType);
    }

    // Only return rides with vacant seats
    return rides.filter(r => r.vacantSeats > 0);
  }

  /**
   * Filter rides by time with ±60 minutes buffer
   */
  private filterByTime(rides: Ride[], targetTime: string): Ride[] {
    const [targetHour, targetMinute] = targetTime.split(':').map(Number);
    const targetMinutes = targetHour * 60 + targetMinute;
    const bufferMinutes = 60;

    return rides.filter(ride => {
      const [rideHour, rideMinute] = ride.time.split(':').map(Number);
      const rideMinutes = rideHour * 60 + rideMinute;
      const difference = Math.abs(targetMinutes - rideMinutes);
      return difference <= bufferMinutes;
    });
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `ride_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if employee ID is unique (not already added a ride)
   */
  isEmployeeIdUnique(employeeId: string): boolean {
    const rides = this.getAllRides();
    return !rides.some(r => r.employeeId === employeeId);
  }

  /**
   * Clear all rides (for testing purposes)
   */
  clearAllRides(): void {
    this.ridesSubject.next([]);
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
