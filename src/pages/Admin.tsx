import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Settings,
  Menu,
  Bell,
  Search,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  MoreVertical,
  LogOut,
  Home,
  Mail,
  Phone,
  MessageSquare,
  FileText,
  CalendarRange,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import { Calendar as BigCalendar, dateFnsLocalizer } from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Line,
  LineChart,
  Tooltip,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  getBookings,
  updateBookingStatus,
  subscribeToBookings,
  BookingData,
} from "@/services/bookingService";
import {
  getPackages,
  updatePackage,
  addPackage,
  deletePackage,
  subscribeToPackages,
  PackageData,
} from "@/services/packageService";
import {
  updateAvailability,
  subscribeToAvailability,
  getAvailability,
} from "@/services/availabilityService";
import {
  subscribeToGuests,
  addGuest,
  updateGuest,
  deleteGuest,
  GuestData,
} from "@/services/guestService";
import { toast } from "sonner";
import {
  Loader2,
  GripVertical,
  Edit,
  Trash,
  MoreHorizontal,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const DnDCalendar = withDragAndDrop(BigCalendar);

// The Booking type is now imported from bookingService

const STATS = [
  {
    title: "Total Revenue",
    value: "PHP 124,500",
    icon: CreditCard,
    trend: "+12.5%",
    color: "text-primary",
  },
  {
    title: "Active Bookings",
    value: "24",
    icon: CalendarDays,
    trend: "+4.2%",
    color: "text-secondary",
  },
  {
    title: "Pending Approvals",
    value: "7",
    icon: Clock,
    trend: "-2.1%",
    color: "text-amber-500",
  },
  {
    title: "Total Guests",
    value: "312",
    icon: Users,
    trend: "+18.2%",
    color: "text-blue-500",
  },
];

const REVENUE_DATA = [
  { name: "Mon", revenue: 12000 },
  { name: "Tue", revenue: 15000 },
  { name: "Wed", revenue: 8000 },
  { name: "Thu", revenue: 22000 },
  { name: "Fri", revenue: 35000 },
  { name: "Sat", revenue: 45000 },
  { name: "Sun", revenue: 40000 },
];

const BOOKINGS_DATA = [
  { name: "Mon", bookings: 3 },
  { name: "Tue", bookings: 4 },
  { name: "Wed", bookings: 2 },
  { name: "Thu", bookings: 6 },
  { name: "Fri", bookings: 12 },
  { name: "Sat", bookings: 15 },
  { name: "Sun", bookings: 14 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(var(--primary))",
  },
  bookings: {
    label: "Bookings",
    color: "hsl(var(--secondary))",
  },
};

const SortablePackageCard = ({
  pkg,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  pkg: PackageData;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pkg.id! });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <div ref={setNodeRef} style={style} className="h-full">
      <Card
        className={`border-none shadow-sm bg-card flex flex-col h-full relative ${isDragging ? "ring-2 ring-primary" : ""}`}
      >
        <div
          {...attributes}
          {...listeners}
          className="absolute top-6 left-3 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground z-10 p-1 bg-background/50 rounded-md backdrop-blur-sm"
        >
          <GripVertical className="h-5 w-5" />
        </div>
        <CardHeader className="pl-12">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{pkg.name}</CardTitle>
              <CardDescription className="whitespace-pre-wrap mt-1">
                {pkg.description}
              </CardDescription>
            </div>
            {pkg.isPopular && <Badge variant="secondary">Popular</Badge>}
          </div>
        </CardHeader>
        <CardContent className="flex-1 pl-12">
          <div className="mb-4">
            <span className="text-2xl font-bold text-primary">
              {pkg.priceDisplay}
            </span>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {pkg.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {feature}
              </li>
            ))}
          </ul>
        </CardContent>
        <div className="p-4 border-t flex flex-wrap justify-end gap-2 mt-auto relative z-20">
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
          >
            Duplicate
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            Edit
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            Delete
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default function Admin() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingData | null>(
    null,
  );
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [guests, setGuests] = useState<GuestData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPackagesLoading, setIsPackagesLoading] = useState(true);
  const [isGuestsLoading, setIsGuestsLoading] = useState(true);
  const [editingPackage, setEditingPackage] = useState<PackageData | null>(
    null,
  );
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestData | null>(null);
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = packages.findIndex((pkg) => pkg.id === active.id);
      const newIndex = packages.findIndex((pkg) => pkg.id === over.id);

      const newPackages = arrayMove(packages, oldIndex, newIndex);
      setPackages(newPackages);

      try {
        const updates = newPackages.map((pkg, index) => {
          if (pkg.order !== index) {
            return updatePackage(pkg.id!, { order: index });
          }
          return Promise.resolve();
        });

        await Promise.all(updates);
        toast.success("Package order updated");
      } catch (error) {
        toast.error("Failed to save new order");
      }
    }
  };

  useEffect(() => {
    const unsubscribeBookings = subscribeToBookings((data) => {
      setBookings(data);
      setIsLoading(false);
    });

    const unsubscribePackages = subscribeToPackages((data) => {
      setPackages(data);
      setIsPackagesLoading(false);
    });

    const unsubscribeAvailability = subscribeToAvailability((data) => {
      setDateStatus(data);
    });

    const unsubscribeGuests = subscribeToGuests((data) => {
      setGuests(data);
      setIsGuestsLoading(false);
    });

    return () => {
      unsubscribeBookings();
      unsubscribePackages();
      unsubscribeAvailability();
      unsubscribeGuests();
    };
  }, []);

  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [dateStatus, setDateStatus] = useState<Record<string, string>>({});
  const [statusToApply, setStatusToApply] = useState("Available");

  const handleViewDetails = (booking: BookingData) => {
    setSelectedBooking(booking);
    setIsDetailsModalOpen(true);
  };

  const handleUpdateStatus = async (
    id: string,
    status: "Pending" | "Confirmed" | "Cancelled",
  ) => {
    try {
      await updateBookingStatus(id, status);
      setBookings(bookings.map((b) => (b.id === id ? { ...b, status } : b)));
      toast.success(`Booking status updated to ${status}`);
      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking({ ...selectedBooking, status });
      }

      if (status === "Cancelled") {
        const booking = bookings.find((b) => b.id === id);
        if (booking && booking.date) {
          try {
            const dateObj = new Date(booking.date);
            const formattedDate = format(dateObj, "yyyy-MM-dd");
            const currentAvailability = await getAvailability();
            if (currentAvailability[formattedDate] === "Booked") {
              const newAvailability = { ...currentAvailability };
              delete newAvailability[formattedDate];
              await updateAvailability(newAvailability);
            }
          } catch (e) {
            console.error("Failed to unblock date", e);
          }
        }
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const now = new Date();

  const handleSavePackage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPackage) return;

    try {
      // Create a clean data object with only the fields we want to save
      // This avoids any hidden properties or undefined values that Firestore rejects
      const cleanData = {
        name: (editingPackage.name || "").trim(),
        description: (editingPackage.description || "").trim(),
        price: Number(editingPackage.price) || 0,
        priceDisplay: (editingPackage.priceDisplay || "").trim(),
        features: (editingPackage.features || [])
          .map((f) => (f || "").trim())
          .filter((f) => f !== ""),
        type: editingPackage.type || "overnight",
        order: Number(editingPackage.order) || 0,
        isPopular: Boolean(editingPackage.isPopular),
      };

      if (!cleanData.name) {
        toast.error("Package name is required");
        return;
      }

      if (editingPackage.id) {
        await updatePackage(editingPackage.id, cleanData);
        toast.success("Package updated successfully");
      } else {
        await addPackage(cleanData);
        toast.success("Package added successfully");
      }
      setIsPackageModalOpen(false);
    } catch (error: unknown) {
      console.error("Detailed Save Package Error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Check your Firebase configuration or permissions.";
      toast.error(`Failed to save package: ${errorMessage}`);
    }
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm("Are you sure you want to delete this package?")) return;
    try {
      await deletePackage(id);
      toast.success("Package deleted successfully");
    } catch (error) {
      toast.error("Failed to delete package");
    }
  };

  const handleSaveGuest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingGuest) return;

    try {
      const cleanData = {
        name: (editingGuest.name || "").trim(),
        email: (editingGuest.email || "").trim(),
        phone: (editingGuest.phone || "").trim(),
        totalBookings: Number(editingGuest.totalBookings) || 0,
        status: editingGuest.status || "Active",
        notes: (editingGuest.notes || "").trim(),
      };

      if (editingGuest.id) {
        await updateGuest(editingGuest.id, cleanData);
        toast.success("Guest updated successfully");
      } else {
        await addGuest(cleanData);
        toast.success("Guest added successfully");
      }
      setIsGuestModalOpen(false);
      setEditingGuest(null);
    } catch (error) {
      console.error("Error saving guest:", error);
      toast.error("Failed to save guest. Check console for details.");
    }
  };

  const handleDeleteGuest = async (id: string) => {
    if (!confirm("Are you sure you want to delete this guest?")) return;
    try {
      await deleteGuest(id);
      toast.success("Guest deleted successfully");
    } catch (error) {
      toast.error("Failed to delete guest");
    }
  };

  // Map Firebase bookings to calendar events
  const events = bookings.map((b) => {
    const startDate = new Date(b.date);
    startDate.setHours(14, 0, 0, 0); // Check-in at 2 PM

    const endDate = new Date(b.date);
    if (b.package.toLowerCase().includes("overnight")) {
      endDate.setDate(endDate.getDate() + 1);
      endDate.setHours(12, 0, 0, 0); // Check-out at 12 PM next day
    } else {
      endDate.setHours(22, 0, 0, 0); // Check-out at 10 PM same day
    }

    return {
      id: b.id,
      title: `${b.guest} - ${b.package}`,
      start: startDate,
      end: endDate,
      status: b.status,
    };
  });

  const moveEvent = (_args: { event: object; start: string | Date; end: string | Date }) => {
    // In a real app, you would update the date in Firebase here
    toast.info(
      "Updating dates via drag-and-drop requires additional implementation.",
    );
  };

  const resizeEvent = (_args: { event: object; start: string | Date; end: string | Date }) => {
    toast.info("Resizing events requires additional implementation.");
  };

  const NavItems = ({ collapsed = false }: { collapsed?: boolean }) => {
    const getBtnClass = (tab: string) =>
      `w-full ${collapsed ? "justify-center px-0" : "justify-start"} gap-3 ${activeTab === tab ? "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`;

    return (
      <>
        <Button
          variant="ghost"
          className={getBtnClass("dashboard")}
          onClick={() => setActiveTab("dashboard")}
          title={collapsed ? "Dashboard" : undefined}
        >
          <LayoutDashboard className="h-5 w-5 shrink-0" />{" "}
          {!collapsed && "Dashboard"}
        </Button>
        <Button
          variant="ghost"
          className={getBtnClass("bookings")}
          onClick={() => setActiveTab("bookings")}
          title={collapsed ? "Bookings" : undefined}
        >
          <CalendarDays className="h-5 w-5 shrink-0" />{" "}
          {!collapsed && "Bookings"}
        </Button>
        <Button
          variant="ghost"
          className={getBtnClass("availability")}
          onClick={() => setActiveTab("availability")}
          title={collapsed ? "Availability" : undefined}
        >
          <CalendarRange className="h-5 w-5 shrink-0" />{" "}
          {!collapsed && "Availability"}
        </Button>
        <Button
          variant="ghost"
          className={getBtnClass("packages")}
          onClick={() => setActiveTab("packages")}
          title={collapsed ? "Packages" : undefined}
        >
          <Package className="h-5 w-5 shrink-0" /> {!collapsed && "Packages"}
        </Button>
        <Button
          variant="ghost"
          className={getBtnClass("guests")}
          onClick={() => setActiveTab("guests")}
          title={collapsed ? "Guests" : undefined}
        >
          <Users className="h-5 w-5 shrink-0" /> {!collapsed && "Guests"}
        </Button>
        <Button
          variant="ghost"
          className={getBtnClass("settings")}
          onClick={() => setActiveTab("settings")}
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="h-5 w-5 shrink-0" /> {!collapsed && "Settings"}
        </Button>
      </>
    );
  };

  return (
    <div className="admin-theme min-h-screen bg-background text-foreground flex flex-col md:flex-row font-sans">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm z-20 transition-all duration-300 ${isSidebarCollapsed ? "w-20" : "w-64"}`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <div
            className={`flex items-center gap-2 ${isSidebarCollapsed ? "mx-auto" : ""}`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground font-bold">
              A
            </div>
            {!isSidebarCollapsed && (
              <span className="text-lg font-bold tracking-tight truncate">
                Alwadi Admin
              </span>
            )}
          </div>
          {!isSidebarCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={() => setIsSidebarCollapsed(true)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
          <NavItems collapsed={isSidebarCollapsed} />
        </div>
        <div className="p-3 border-t border-sidebar-border flex flex-col gap-2">
          {isSidebarCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="w-full text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={() => setIsSidebarCollapsed(false)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
          <Link to="/">
            <Button
              variant="ghost"
              className={`w-full ${isSidebarCollapsed ? "justify-center px-0" : "justify-start"} gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-sidebar-border`}
              title={isSidebarCollapsed ? "Back to Website" : undefined}
            >
              <Home className="h-5 w-5 shrink-0" />{" "}
              {!isSidebarCollapsed && "Back to Website"}
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 border-none bg-card shadow-sm sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="admin-theme w-64 p-0 bg-sidebar text-sidebar-foreground border-sidebar-border"
              >
                <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground font-bold">
                      A
                    </div>
                    <span className="text-lg font-bold tracking-tight">
                      Alwadi Admin
                    </span>
                  </div>
                </div>
                <div className="px-4 py-6 space-y-2">
                  <NavItems />
                </div>
              </SheetContent>
            </Sheet>

            <div className="hidden sm:flex relative w-64 md:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search bookings, guests..."
                className="pl-9 bg-muted/50 border-none focus-visible:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Popover
              open={isNotificationsOpen}
              onOpenChange={setIsNotificationsOpen}
            >
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {bookings.filter((b) => b.status === "Pending").length >
                    0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive animate-pulse"></span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="admin-theme w-80 p-0 rounded-xl shadow-lg border-border text-popover-foreground"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <h4 className="font-semibold text-sm">Notifications</h4>
                  <Badge variant="secondary" className="text-xs">
                    {bookings.filter((b) => b.status === "Pending").length} New
                  </Badge>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {bookings.filter((b) => b.status === "Pending").length ===
                  0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No new notifications
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {bookings
                        .filter((b) => b.status === "Pending")
                        .slice(0, 10)
                        .map((booking) => (
                          <div
                            key={booking.id}
                            className="px-4 py-3 border-b last:border-0 hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => {
                              setIsNotificationsOpen(false);
                              handleViewDetails(booking);
                            }}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <p className="text-sm font-medium leading-none">
                                {booking.guest}
                              </p>
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {booking.createdAt &&
                                typeof booking.createdAt.toDate === "function"
                                  ? booking.createdAt
                                      .toDate()
                                      .toLocaleDateString()
                                  : "New"}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                              New booking request for {booking.package}
                            </p>
                            <p className="text-xs font-medium text-primary mt-1">
                              {booking.date}
                            </p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
                {bookings.filter((b) => b.status === "Pending").length > 0 && (
                  <div className="p-2 border-t text-center">
                    <Button
                      variant="ghost"
                      className="w-full text-xs h-8 text-primary"
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        setActiveTab("dashboard");
                      }}
                    >
                      View all pending
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-primary-foreground font-medium">
                    AD
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="admin-theme w-56 rounded-xl shadow-lg border-border text-popover-foreground"
              >
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Billing</DropdownMenuItem>
                <DropdownMenuItem>Team</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeTab === "dashboard" && (
            <div className="max-w-7xl mx-auto space-y-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Dashboard Overview
                </h1>
                <p className="text-muted-foreground mt-1">
                  Welcome back. Here's what's happening at your resort today.
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {STATS.map((stat, i) => (
                  <Card key={i} className="border-none shadow-sm bg-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                      </CardTitle>
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{stat.value}</div>
                      <p className="text-sm mt-1 text-muted-foreground flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" /> {stat.trend} from
                        last month
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Charts Grid */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-none shadow-sm bg-card">
                  <CardHeader>
                    <CardTitle>Revenue Overview</CardTitle>
                    <CardDescription>
                      Daily revenue for the past 7 days.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer
                      config={chartConfig}
                      className="h-[300px] w-full"
                    >
                      <BarChart
                        data={REVENUE_DATA}
                        margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="hsl(var(--muted-foreground)/0.2)"
                        />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tickMargin={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(value) => `₱${value / 1000}k`}
                          width={40}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar
                          dataKey="revenue"
                          fill="var(--color-revenue)"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-card">
                  <CardHeader>
                    <CardTitle>Bookings Trend</CardTitle>
                    <CardDescription>
                      Daily bookings for the past 7 days.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer
                      config={chartConfig}
                      className="h-[300px] w-full"
                    >
                      <LineChart
                        data={BOOKINGS_DATA}
                        margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="hsl(var(--muted-foreground)/0.2)"
                        />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tickMargin={10}
                        />
                        <YAxis axisLine={false} tickLine={false} width={30} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="bookings"
                          stroke="var(--color-bookings)"
                          strokeWidth={3}
                          dot={{ r: 4, fill: "var(--color-bookings)" }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Bookings Table */}
              <Card className="border-none shadow-sm bg-card overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Bookings</CardTitle>
                    <CardDescription>
                      Manage your latest reservation requests.
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent border-b-primary/10">
                          <TableHead>Booking ID</TableHead>
                          <TableHead>Guest Name</TableHead>
                          <TableHead>Package</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-8">
                              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                              <p className="text-muted-foreground mt-2">
                                Loading bookings...
                              </p>
                            </TableCell>
                          </TableRow>
                        ) : bookings.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={7}
                              className="text-center py-8 text-muted-foreground"
                            >
                              No bookings found.
                            </TableCell>
                          </TableRow>
                        ) : (
                          bookings.map((booking) => (
                            <TableRow
                              key={booking.id}
                              className="hover:bg-muted/50 transition-colors"
                            >
                              <TableCell className="font-medium">
                                {booking.id?.substring(0, 8)}
                              </TableCell>
                              <TableCell>{booking.guest}</TableCell>
                              <TableCell>{booking.package}</TableCell>
                              <TableCell>{booking.date}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    booking.status === "Confirmed"
                                      ? "default"
                                      : booking.status === "Pending"
                                        ? "secondary"
                                        : "destructive"
                                  }
                                  className={
                                    booking.status === "Confirmed"
                                      ? "bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
                                      : booking.status === "Pending"
                                        ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20"
                                        : ""
                                  }
                                >
                                  {booking.status === "Confirmed" && (
                                    <CheckCircle2 className="mr-1 h-3 w-3" />
                                  )}
                                  {booking.status === "Pending" && (
                                    <Clock className="mr-1 h-3 w-3" />
                                  )}
                                  {booking.status === "Cancelled" && (
                                    <XCircle className="mr-1 h-3 w-3" />
                                  )}
                                  {booking.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                PHP {booking.amount.toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent
                                    align="end"
                                    className="admin-theme rounded-xl shadow-lg border-border text-popover-foreground"
                                  >
                                    <DropdownMenuItem
                                      onClick={() => handleViewDetails(booking)}
                                    >
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      Edit Booking
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-primary"
                                      onClick={() =>
                                        handleUpdateStatus(
                                          booking.id!,
                                          "Confirmed",
                                        )
                                      }
                                    >
                                      Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() =>
                                        handleUpdateStatus(
                                          booking.id!,
                                          "Cancelled",
                                        )
                                      }
                                    >
                                      Cancel Booking
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "bookings" && (
            <div className="max-w-7xl mx-auto space-y-8 h-full flex flex-col min-h-[800px]">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Booking Calendar
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage and schedule reservations with drag-and-drop.
                </p>
              </div>
              <Card className="flex-1 border-none shadow-sm bg-card p-4">
                <DnDCalendar
                  localizer={localizer}
                  events={events}
                  onEventDrop={moveEvent}
                  onEventResize={resizeEvent}
                  resizable
                  defaultView="month"
                  views={["month", "week", "day", "agenda"]}
                  style={{ height: "100%", minHeight: "600px" }}
                  eventPropGetter={(event) => ({
                    className:
                      "rounded-md border-none text-xs font-medium shadow-sm " +
                      ((event as { status?: string }).status === "Confirmed"
                        ? "bg-primary text-primary-foreground"
                        : "bg-amber-500 text-white"),
                  })}
                />
              </Card>
            </div>
          )}

          {activeTab === "availability" && (
            <div className="max-w-7xl mx-auto space-y-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Availability Management
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage resort calendar and block specific dates.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-12">
                <Card className="md:col-span-5 lg:col-span-4 border-none shadow-sm bg-card">
                  <CardHeader>
                    <CardTitle>Select Dates</CardTitle>
                    <CardDescription>
                      Choose dates to update their status.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center">
                    <Calendar
                      mode="multiple"
                      selected={selectedDates}
                      onSelect={(dates) => setSelectedDates(dates ?? [])}
                      className="rounded-md border-none bg-muted/30 shadow-sm"
                      modifiers={{
                        booked: Object.entries(dateStatus)
                          .filter(([_, s]) => s === "Booked")
                          .map(([d]) => new Date(d + "T00:00:00")),
                        maintenance: Object.entries(dateStatus)
                          .filter(([_, s]) => s === "Maintenance")
                          .map(([d]) => new Date(d + "T00:00:00")),
                      }}
                      modifiersClassNames={{
                        booked:
                          "font-semibold !bg-rose-500/20 !text-rose-500 ring-1 ring-inset ring-rose-500/30",
                        maintenance:
                          "opacity-50 !bg-slate-500/20 !text-slate-500 line-through",
                      }}
                    />
                    <div className="grid grid-cols-3 gap-2 text-xs mt-6 w-full text-muted-foreground">
                      <div className="flex items-center justify-center gap-2 bg-background/40 px-2 py-2 rounded-md border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-full bg-primary/40 border border-primary"></div>
                        <span>Available</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 bg-background/40 px-2 py-2 rounded-md border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500/40 border border-rose-500"></div>
                        <span>Booked</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 bg-background/40 px-2 py-2 rounded-md border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-500/40 border border-slate-500"></div>
                        <span>Maintenance</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-7 lg:col-span-8 border-none shadow-sm bg-card">
                  <CardHeader>
                    <CardTitle>Update Status</CardTitle>
                    <CardDescription>
                      Set availability for the selected dates.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium mb-2">
                          Selected Dates ({selectedDates?.length || 0})
                        </p>
                        <div className="flex flex-wrap gap-2 min-h-[40px] p-3 rounded-md border bg-muted/50">
                          {selectedDates && selectedDates.length > 0 ? (
                            selectedDates.map((d, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                                className="bg-background"
                              >
                                {format(d, "MMM dd, yyyy")}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              No dates selected
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Status</p>
                          <Select
                            value={statusToApply}
                            onValueChange={setStatusToApply}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent className="admin-theme rounded-xl shadow-lg border-border text-popover-foreground">
                              <SelectItem value="Available">
                                Available
                              </SelectItem>
                              <SelectItem value="Booked">Booked</SelectItem>
                              <SelectItem value="Maintenance">
                                Maintenance
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-end">
                          <Button
                            className="w-full"
                            disabled={
                              !selectedDates || selectedDates.length === 0
                            }
                            onClick={async () => {
                              const newStatus = { ...dateStatus };
                              selectedDates.forEach((d) => {
                                if (statusToApply === "Available") {
                                  delete newStatus[format(d, "yyyy-MM-dd")];
                                } else {
                                  newStatus[format(d, "yyyy-MM-dd")] =
                                    statusToApply;
                                }
                              });
                              try {
                                await updateAvailability(newStatus);
                                toast.success(
                                  "Availability updated successfully",
                                );
                                setSelectedDates([]);
                              } catch (error) {
                                toast.error("Failed to update availability");
                              }
                            }}
                          >
                            Apply Status
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Separator className="my-6" />

                    <div>
                      <h3 className="text-sm font-medium mb-4">
                        Current Status Overview
                      </h3>
                      <div className="space-y-3">
                        {["Booked", "Maintenance"].map((status) => {
                          const datesWithStatus = Object.entries(
                            dateStatus,
                          ).filter(([_, s]) => s === status);
                          if (datesWithStatus.length === 0) return null;

                          return (
                            <div
                              key={status}
                              className="flex items-center justify-between p-3 rounded-md border bg-card"
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`h-3 w-3 rounded-full ${
                                    status === "Booked"
                                      ? "bg-rose-500"
                                      : "bg-slate-500"
                                  }`}
                                />
                                <span className="font-medium">{status}</span>
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {datesWithStatus.length} dates
                              </span>
                            </div>
                          );
                        })}
                        {Object.keys(dateStatus).length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            All dates are currently available.
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "packages" && (
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    Package Management
                  </h1>
                  <p className="text-muted-foreground mt-1">
                    Manage resort packages, prices, and features.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setEditingPackage({
                      name: "",
                      description: "",
                      price: 0,
                      priceDisplay: "",
                      features: [""],
                      type: "overnight",
                      order: packages.length,
                      isPopular: false,
                    });
                    setIsPackageModalOpen(true);
                  }}
                >
                  Add Package
                </Button>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {isPackagesLoading ? (
                  <div className="col-span-full flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : packages.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    No packages found. Add one to get started.
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={packages.map((p) => p.id!)}
                      strategy={rectSortingStrategy}
                    >
                      {packages.map((pkg) => (
                        <SortablePackageCard
                          key={pkg.id}
                          pkg={pkg}
                          onEdit={() => {
                            setEditingPackage(pkg);
                            setIsPackageModalOpen(true);
                          }}
                          onDuplicate={() => {
                            const { id, ...rest } = pkg;
                            setEditingPackage({
                              ...rest,
                              name: `${rest.name} (Copy)`,
                            });
                            setIsPackageModalOpen(true);
                          }}
                          onDelete={() => handleDeletePackage(pkg.id!)}
                        />
                      ))}
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </div>
          )}

          {activeTab === "guests" && (
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    Guest Directory
                  </h1>
                  <p className="text-muted-foreground mt-1">
                    Manage guest profiles and history.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setEditingGuest({
                      name: "",
                      email: "",
                      phone: "",
                      totalBookings: 0,
                      status: "Active",
                    });
                    setIsGuestModalOpen(true);
                  }}
                >
                  Add Guest
                </Button>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>All Guests</CardTitle>
                </CardHeader>
                <CardContent>
                  {isGuestsLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : guests.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      No guests found.
                    </div>
                  ) : (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Bookings</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {guests.map((guest) => (
                            <TableRow key={guest.id}>
                              <TableCell className="font-medium">
                                {guest.name}
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col text-sm">
                                  <span>{guest.email}</span>
                                  <span className="text-muted-foreground">
                                    {guest.phone}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>{guest.totalBookings}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    guest.status === "VIP"
                                      ? "default"
                                      : guest.status === "Active"
                                        ? "secondary"
                                        : "outline"
                                  }
                                >
                                  {guest.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent
                                    align="end"
                                    className="admin-theme rounded-xl shadow-lg border-border text-popover-foreground"
                                  >
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setEditingGuest(guest);
                                        setIsGuestModalOpen(true);
                                      }}
                                    >
                                      <Edit className="mr-2 h-4 w-4" /> Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-destructive focus:text-destructive"
                                      onClick={() =>
                                        handleDeleteGuest(guest.id!)
                                      }
                                    >
                                      <Trash className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Booking Details Modal */}
      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="admin-theme sm:max-w-[600px] bg-card border-border shadow-xl rounded-2xl text-card-foreground">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              Booking Details
              {selectedBooking && (
                <Badge
                  variant={
                    selectedBooking.status === "Confirmed"
                      ? "default"
                      : selectedBooking.status === "Pending"
                        ? "secondary"
                        : "destructive"
                  }
                  className="ml-2"
                >
                  {selectedBooking.status}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              Reference ID: {selectedBooking?.id?.substring(0, 8)}
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Users className="h-4 w-4" /> Guest Name
                  </p>
                  <p className="font-medium">{selectedBooking.guest}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" /> Date
                  </p>
                  <p className="font-medium">{selectedBooking.date}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Mail className="h-4 w-4" /> Email
                  </p>
                  <p className="font-medium">{selectedBooking.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Phone className="h-4 w-4" /> Phone
                  </p>
                  <p className="font-medium">{selectedBooking.phone}</p>
                </div>
              </div>

              <Separator className="bg-primary/10" />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Package
                  </p>
                  <p className="font-medium">{selectedBooking.package}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Users className="h-4 w-4" /> Total Guests
                  </p>
                  <p className="font-medium">
                    {selectedBooking.guests} Persons
                  </p>
                </div>
                <div className="space-y-1 col-span-2">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <CreditCard className="h-4 w-4" /> Estimated Amount
                  </p>
                  <p className="text-xl font-bold text-primary">
                    PHP {selectedBooking.amount.toLocaleString()}
                  </p>
                </div>
              </div>

              {selectedBooking.specialRequests && (
                <>
                  <Separator className="bg-primary/10" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" /> Special Requests
                    </p>
                    <div className="bg-muted p-3 rounded-md text-sm border">
                      {selectedBooking.specialRequests}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter className="sm:justify-between">
            <Button
              variant="outline"
              onClick={() => setIsDetailsModalOpen(false)}
            >
              Close
            </Button>
            <div className="flex gap-2">
              {selectedBooking?.status === "Pending" && (
                <>
                  <Button
                    variant="destructive"
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id!, "Cancelled")
                    }
                  >
                    Reject
                  </Button>
                  <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id!, "Confirmed")
                    }
                  >
                    Approve Booking
                  </Button>
                </>
              )}
              {selectedBooking?.status === "Confirmed" && (
                <Button
                  variant="outline"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() =>
                    handleUpdateStatus(selectedBooking.id!, "Cancelled")
                  }
                >
                  Cancel Booking
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Package Edit Modal */}
      <Dialog open={isPackageModalOpen} onOpenChange={setIsPackageModalOpen}>
        <DialogContent className="admin-theme sm:max-w-[600px] bg-card border-border shadow-xl max-h-[90vh] overflow-y-auto rounded-2xl text-card-foreground">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {editingPackage?.id ? "Edit Package" : "Add Package"}
            </DialogTitle>
          </DialogHeader>
          {editingPackage && (
            <form onSubmit={handleSavePackage} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Package Name</label>
                  <Input
                    value={editingPackage.name}
                    onChange={(e) =>
                      setEditingPackage({
                        ...editingPackage,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Type</label>
                  <Select
                    value={editingPackage.type}
                    onValueChange={(val: "overnight" | "daytour") =>
                      setEditingPackage({ ...editingPackage, type: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="admin-theme rounded-xl shadow-lg border-border text-popover-foreground">
                      <SelectItem value="overnight">Overnight</SelectItem>
                      <SelectItem value="daytour">Day Tour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={editingPackage.description}
                  onChange={(e) =>
                    setEditingPackage({
                      ...editingPackage,
                      description: e.target.value,
                    })
                  }
                  required
                  className="min-h-[100px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Numeric Price (for calculations)
                  </label>
                  <Input
                    type="number"
                    value={editingPackage.price}
                    onChange={(e) =>
                      setEditingPackage({
                        ...editingPackage,
                        price: Number(e.target.value),
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Display Price (e.g. PHP 8,000)
                  </label>
                  <Input
                    value={editingPackage.priceDisplay}
                    onChange={(e) =>
                      setEditingPackage({
                        ...editingPackage,
                        priceDisplay: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Features</label>
                {editingPackage.features.map((feature, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      value={feature}
                      onChange={(e) => {
                        const newFeatures = [...editingPackage.features];
                        newFeatures[i] = e.target.value;
                        setEditingPackage({
                          ...editingPackage,
                          features: newFeatures,
                        });
                      }}
                      placeholder="e.g. 22 Hours Stay"
                      required
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => {
                        const newFeatures = editingPackage.features.filter(
                          (_, idx) => idx !== i,
                        );
                        setEditingPackage({
                          ...editingPackage,
                          features: newFeatures,
                        });
                      }}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() =>
                    setEditingPackage({
                      ...editingPackage,
                      features: [...editingPackage.features, ""],
                    })
                  }
                >
                  Add Feature
                </Button>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  id="isPopular"
                  checked={editingPackage.isPopular || false}
                  onChange={(e) =>
                    setEditingPackage({
                      ...editingPackage,
                      isPopular: e.target.checked,
                    })
                  }
                  className="rounded border-primary/20 text-primary"
                />
                <label htmlFor="isPopular" className="text-sm font-medium">
                  Mark as Popular Package
                </label>
              </div>

              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPackageModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Package</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Guest Modal */}
      <Dialog open={isGuestModalOpen} onOpenChange={setIsGuestModalOpen}>
        <DialogContent className="admin-theme sm:max-w-[500px] bg-card border-border shadow-xl rounded-2xl text-card-foreground">
          <DialogHeader>
            <DialogTitle>
              {editingGuest?.id ? "Edit Guest" : "Add New Guest"}
            </DialogTitle>
          </DialogHeader>

          {editingGuest && (
            <form onSubmit={handleSaveGuest} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={editingGuest.name || ""}
                  onChange={(e) =>
                    setEditingGuest({ ...editingGuest, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={editingGuest.email || ""}
                    onChange={(e) =>
                      setEditingGuest({
                        ...editingGuest,
                        email: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Phone</label>
                  <Input
                    value={editingGuest.phone || ""}
                    onChange={(e) =>
                      setEditingGuest({
                        ...editingGuest,
                        phone: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Total Bookings</label>
                  <Input
                    type="number"
                    min="0"
                    value={editingGuest.totalBookings || 0}
                    onChange={(e) =>
                      setEditingGuest({
                        ...editingGuest,
                        totalBookings: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={editingGuest.status || "Active"}
                    onValueChange={(value: "Active" | "Inactive" | "VIP") =>
                      setEditingGuest({ ...editingGuest, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="admin-theme rounded-xl shadow-lg border-border text-popover-foreground">
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">Notes</label>
                <Textarea
                  value={editingGuest.notes || ""}
                  onChange={(e) =>
                    setEditingGuest({ ...editingGuest, notes: e.target.value })
                  }
                  placeholder="Any special requests or preferences..."
                />
              </div>

              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsGuestModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Guest</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
