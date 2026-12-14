
export interface Vehicle {
    id: string;
    name: string;
    capacity: string;
    icon: string;
    baseFare: number;
    perKm: number;
    perMinute: number;
  }
  
  export interface VehicleFare extends Vehicle {
    distanceCharge: number;
    timeCharge: number;
    totalFare: number;
  }
  
  export const VEHICLES: Vehicle[] = [
    {
      id: '2-wheeler',
      name: '2 Wheeler',
      capacity: 'Up to 20 kg',
      icon: '🏍️',
      baseFare: 40,
      perKm: 10,
      perMinute: 1,
    },
    {
      id: '3-wheeler',
      name: '3 Wheeler',
      capacity: 'Up to 500 kg',
      icon: '🛺',
      baseFare: 180,
      perKm: 14,
      perMinute: 3,
    },
    {
      id: 'tata-ace',
      name: 'Tata Ace',
      capacity: 'Up to 750 kg',
      icon: '🚚',
      baseFare: 270,
      perKm: 25,
      perMinute: 3,
    },
    {
      id: 'pickup-8ft',
      name: 'Pickup 8ft',
      capacity: 'Up to 1,200 kg',
      icon: '🛻',
      baseFare: 350,
      perKm: 28,
      perMinute: 3.5,
    },
    {
      id: 'tata-407',
      name: 'Tata 407',
      capacity: 'Up to 2,500 kg',
      icon: '🚛',
      baseFare: 800,
      perKm: 45,
      perMinute: 4,
    },
  ];
  
  export const calculateVehicleFare = (
    vehicle: Vehicle,
    distanceKm: number,
    durationMinutes: number
  ): VehicleFare => {
    const distanceCharge = distanceKm * vehicle.perKm;
  
    const timeCharge =
      durationMinutes * vehicle.perMinute;
  
    const totalFare = Math.round(
      vehicle.baseFare + distanceCharge + timeCharge
    );
  
    return {
      ...vehicle,
      distanceCharge,
      timeCharge,
      totalFare,
    };
  };
  