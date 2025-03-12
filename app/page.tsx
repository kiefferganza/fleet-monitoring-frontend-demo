"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity, AlertTriangle, Car, Clock, MapPin, Truck, Users } from "lucide-react"
import "leaflet/dist/leaflet.css"
import dynamic from "next/dynamic"
import { useTheme } from "next-themes"

// Dynamically import the VehicleMap component to avoid SSR issues with Leaflet
const VehicleMap = dynamic(() => import("@/components/vehicle-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] bg-muted/20 flex items-center justify-center">
      <p className="text-muted-foreground">Loading map...</p>
    </div>
  ),
})

// Static vehicle data for Sasa, Davao City
const vehicleData = [
  {
    id: 1,
    name: "Truck 101",
    type: "delivery",
    driver: "John Smith",
    status: "on-route",
    position: [7.1167, 125.65], // Sasa, Davao City center
    destination: "Sasa Port",
    eta: "10:30 AM",
    speed: 45,
  },
  {
    id: 2,
    name: "Van 202",
    type: "delivery",
    driver: "Sarah Johnson",
    status: "on-route",
    position: [7.1187, 125.652], // Near Sasa Wharf
    destination: "Sasa Public Market",
    eta: "11:15 AM",
    speed: 38,
  },
  {
    id: 3,
    name: "Car 303",
    type: "service",
    driver: "Mike Davis",
    status: "idle",
    position: [7.1147, 125.648], // Near Sasa Church
    destination: "Sasa Barangay Hall",
    eta: "09:45 AM",
    speed: 0,
  },
  {
    id: 4,
    name: "Truck 404",
    type: "delivery",
    driver: "Lisa Brown",
    status: "on-route",
    position: [7.1207, 125.651], // Near Sasa Elementary School
    destination: "NCCC Sasa",
    eta: "12:00 PM",
    speed: 42,
  },
  {
    id: 5,
    name: "Van 505",
    type: "service",
    driver: "Robert Wilson",
    status: "on-route",
    position: [7.1127, 125.649], // Near Sasa Health Center
    destination: "Davao International Container Terminal",
    eta: "10:15 AM",
    speed: 35,
  },
]

export default function Dashboard() {
  const [vehicles, setVehicles] = useState(vehicleData)
  const { theme } = useTheme()

  // Simulate vehicle movement
  useEffect(() => {
    const interval = setInterval(() => {
      setVehicles((prevVehicles) =>
        prevVehicles.map((vehicle) => {
          if (vehicle.status === "on-route") {
            // Simulate movement by slightly changing position
            // Keep movement smaller to stay within Sasa area
            return {
              ...vehicle,
              position: [
                vehicle.position[0] + (Math.random() - 0.5) * 0.0005,
                vehicle.position[1] + (Math.random() - 0.5) * 0.0005,
              ],
              speed: vehicle.speed + (Math.random() - 0.5) * 2, // Slightly change speed
            }
          }
          return vehicle
        }),
      )
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Calculate stats
  const activeVehicles = vehicles.filter((v) => v.status === "on-route").length
  const idleVehicles = vehicles.filter((v) => v.status === "idle").length
  const totalDrivers = vehicles.length
  const averageSpeed = Math.round(vehicles.reduce((acc, v) => acc + v.speed, 0) / vehicles.length)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6" />
          <h1 className="text-lg font-semibold">Sasa Fleet Dashboard</h1>
        </div>
      </header>
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Vehicles</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeVehicles}</div>
              <p className="text-xs text-muted-foreground">
                {((activeVehicles / totalDrivers) * 100).toFixed(0)}% of fleet in motion
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Idle Vehicles</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{idleVehicles}</div>
              <p className="text-xs text-muted-foreground">
                {((idleVehicles / totalDrivers) * 100).toFixed(0)}% of fleet stationary
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Drivers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDrivers}</div>
              <p className="text-xs text-muted-foreground">Active on the platform</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Speed</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageSpeed} mph</div>
              <p className="text-xs text-muted-foreground">Across all moving vehicles</p>
            </CardContent>
          </Card>
        </div>
        <Tabs defaultValue="map" className="space-y-4">
          <TabsList>
            <TabsTrigger value="map">Map View</TabsTrigger>
            <TabsTrigger value="list">List View</TabsTrigger>
          </TabsList>
          <TabsContent value="map" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vehicle Locations</CardTitle>
                <CardDescription>Real-time view of all vehicles in Sasa, Davao City</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[500px] w-full">
                  <VehicleMap vehicles={vehicles} theme={theme} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="list" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vehicle List</CardTitle>
                <CardDescription>Detailed information about each vehicle</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {vehicles.map((vehicle) => (
                    <Card key={vehicle.id}>
                      <CardContent className="p-4">
                        <div className="grid gap-2 md:grid-cols-3">
                          <div className="flex items-center gap-2">
                            {vehicle.type === "delivery" ? (
                              <Truck className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <Car className="h-4 w-4 text-muted-foreground" />
                            )}
                            <div>
                              <p className="font-medium">{vehicle.name}</p>
                              <p className="text-sm text-muted-foreground">{vehicle.driver}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">Destination</p>
                              <p className="text-sm text-muted-foreground">{vehicle.destination}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">ETA: {vehicle.eta}</p>
                              <p className="text-sm text-muted-foreground">Speed: {Math.round(vehicle.speed)} mph</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

