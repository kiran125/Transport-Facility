export enum VehicleType {
  BIKE = 'Bike',
  CAR = 'Car'
}

export interface Ride {
  id: string;
  employeeId: string;
  vehicleType: VehicleType;
  vehicleNo: string;
  vacantSeats: number;
  time: string;
  pickupPoint: string;
  destination: string;
  bookedBy: string[];
  createdAt: Date;
}

export interface RideBooking {
  employeeId: string;
  rideId: string;
}
