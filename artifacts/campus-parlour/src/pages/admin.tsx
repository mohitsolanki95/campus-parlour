import { Link } from "wouter";
import { useListBookings, useGetBookingStats } from "@workspace/api-client-react";
import { formatINR } from "@/lib/utils";
import { format } from "date-fns";
import { Scissors, ArrowLeft, Users, Calendar, TrendingUp, Tag, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetBookingStats();
  const { data: bookings, isLoading: bookingsLoading } = useListBookings();

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="h-6 w-px bg-border hidden md:block" />
            <div className="flex items-center gap-2 text-primary">
              <Scissors className="h-5 w-5" />
              <span className="font-serif font-bold text-lg">Admin Dashboard</span>
            </div>
          </div>
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
            Live System
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card className="bg-card shadow-sm border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-24" /> : (
                <div className="text-2xl font-bold text-foreground">{formatINR(stats?.totalRevenue || 0)}</div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold text-foreground">{stats?.totalBookings || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Unique Customers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold text-foreground">{stats?.uniqueCustomers || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Discounts Given</CardTitle>
              <Tag className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold text-foreground">{stats?.firstTimeDiscountsGiven || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Service</CardTitle>
              <Star className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-24" /> : (
                <div className="text-lg font-medium text-foreground truncate" title={stats?.topService || "N/A"}>
                  {stats?.topService || "None"}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bookings Table */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {bookingsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : !bookings || bookings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No bookings found.
              </div>
            ) : (
              <div className="rounded-md border border-border">
                <Table>
                  <TableHeader className="bg-accent/30">
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow key={booking.id} className="hover:bg-accent/20">
                        <TableCell>
                          <div className="font-medium">{booking.name}</div>
                          <div className="text-xs text-muted-foreground">{booking.phone}</div>
                        </TableCell>
                        <TableCell>{booking.serviceName}</TableCell>
                        <TableCell>
                          <div>{booking.date}</div>
                          <div className="text-xs text-muted-foreground">{booking.time}</div>
                        </TableCell>
                        <TableCell>
                          {booking.discountApplied ? (
                            <div className="flex flex-col">
                              <span className="font-medium text-primary">{formatINR(booking.finalPrice)}</span>
                              <span className="text-xs text-muted-foreground line-through">{formatINR(booking.originalPrice)}</span>
                            </div>
                          ) : (
                            <span className="font-medium">{formatINR(booking.finalPrice)}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {booking.discountApplied ? (
                            <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">1st Time</Badge>
                          ) : (
                            <Badge variant="outline">Standard</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

      </main>
    </div>
  );
}
