import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Printer,
  ArrowLeft,
  Receipt,
  CreditCard,
  Loader2,
  Clock,
  Info,
  Upload,
  X,
  Image as ImageIcon,
  Copy,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { addBooking } from "@/services/bookingService";
import {
  getPackages,
  subscribeToPackages,
  PackageData,
} from "@/services/packageService";
import {
  subscribeToAvailability,
  updateAvailability,
  getAvailability,
} from "@/services/availabilityService";
import { addGuest, getGuests } from "@/services/guestService";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// We will fetch these dynamically
// const PACKAGES = [
//   { id: "overnight-a", name: "Overnight Package A", price: 8000, type: "overnight" },
//   { id: "overnight-b", name: "Overnight Package B", price: 10000, type: "overnight" },
//   { id: "day-tour-a", name: "Day Tour A (No Bungalow)", price: 3500, type: "day" },
//   { id: "day-tour-b", name: "Day Tour B (With Bungalow)", price: 5000, type: "day" },
// ];

const today = new Date();

const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number is required"),
  facebook: z.string().optional(),
  packageId: z.string().min(1, "Please select a package"),
  date: z.date({
    required_error: "Please select a preferred date",
  }),
  terms: z.boolean().refine((val) => val === true, {
    message: "You must agree to the terms and conditions",
  }),
});

type FormValues = z.infer<typeof formSchema>;

export default function BookingForm({
  preselectedPackageId,
}: {
  preselectedPackageId?: string;
}) {
  const [step, setStep] = useState<"form" | "summary" | "invoice">("form");
  const [bookingData, setBookingData] = useState<FormValues | null>(null);
  const [receiptNo, setReceiptNo] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [availability, setAvailability] = useState<Record<string, string>>({});
  const [paymentReceipt, setPaymentReceipt] = useState<string | null>(null);
  const [paymentReceiptName, setPaymentReceiptName] = useState<string>("");
  const [receiptError, setReceiptError] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText("09912057863");
      setCopiedNumber(true);
      toast.success("GCash number copied to clipboard!");
      setTimeout(() => setCopiedNumber(false), 2000);
    } catch (err) {
      toast.error("Failed to copy number. Please copy it manually.");
    }
  };

  useEffect(() => {
    const unsubscribePackages = subscribeToPackages((data) => {
      setPackages(data);
    });
    const unsubscribeAvailability = subscribeToAvailability((data) => {
      setAvailability(data);
    });
    return () => {
      unsubscribePackages();
      unsubscribeAvailability();
    };
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      facebook: "",
      packageId: "",
      terms: false,
    },
  });

  useEffect(() => {
    if (preselectedPackageId) {
      form.setValue("packageId", preselectedPackageId);
    }
  }, [preselectedPackageId, form]);

  const selectedPackageId = form.watch("packageId");
  const selectedPackage = packages.find((p) => p.id === selectedPackageId);

  const bookedDates = Object.entries(availability)
    .filter(([_, status]) => status === "Booked")
    .map(([date]) => new Date(date));

  const maintenanceDates = Object.entries(availability)
    .filter(([_, status]) => status === "Maintenance")
    .map(([date]) => new Date(date));

  const onSubmit = (data: FormValues) => {
    setBookingData(data);
    setStep("summary");
  };

  const handleConfirm = async () => {
    if (!bookingData || !selectedPackage) return;

    if (!paymentReceipt) {
      setReceiptError(true);
      toast.error("Please upload your GCash payment receipt to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedReceipt = `RES-${Math.floor(100000 + Math.random() * 900000)}`;

      await addBooking({
        guest: bookingData.fullName,
        email: bookingData.email,
        phone: bookingData.phone,
        package: selectedPackage.name,
        date: format(bookingData.date, "yyyy-MM-dd"),
        status: "Pending",
        amount: selectedPackage.price,
        guests: 0, // No longer collecting detailed guest count
      });

      try {
        const currentAvailability = await getAvailability();
        const newAvailability = { ...currentAvailability };
        newAvailability[format(bookingData.date, "yyyy-MM-dd")] = "Booked";
        await updateAvailability(newAvailability);
      } catch (availError) {
        console.error("Failed to update availability status", availError);
      }

      try {
        const existingGuests = await getGuests();
        const duplicateGuest = existingGuests.find(
          (g) =>
            (g.email &&
              bookingData.email &&
              g.email.toLowerCase() === bookingData.email.toLowerCase()) ||
            (g.phone && bookingData.phone && g.phone === bookingData.phone),
        );

        if (!duplicateGuest) {
          await addGuest({
            name: bookingData.fullName,
            email: bookingData.email,
            phone: bookingData.phone,
            totalBookings: 1,
            status: "Active",
          });
        }
      } catch (guestError) {
        console.error("Failed to check/add guest to directory", guestError);
      }

      setReceiptNo(generatedReceipt);
      setBookingDate(new Date().toISOString());
      setStep("invoice");
      toast.success("Booking submitted successfully!");
    } catch (error) {
      toast.error(
        "Failed to submit booking. Please check your Firebase config.",
      );
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file of your GCash receipt.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is too large. Please upload an image under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPaymentReceipt(reader.result as string);
      setPaymentReceiptName(file.name);
      setReceiptError(false);
    };
    reader.readAsDataURL(file);
  };

  const removeReceipt = () => {
    setPaymentReceipt(null);
    setPaymentReceiptName("");
  };

  if (step === "invoice" && bookingData && selectedPackage) {
    return (
      <Card className="w-full max-w-3xl mx-auto border-white/20 shadow-2xl bg-background/60 backdrop-blur-xl print:shadow-none print:border-none print:bg-white">
        <CardHeader className="text-center pb-8 border-b border-border/50">
          <div className="flex justify-center mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-xl">
              A
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight">
            Booking Receipt
          </CardTitle>
          <CardDescription className="text-base mt-2">
            Alwadi Private Resort
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Billed To
              </h3>
              <p className="font-medium text-lg">{bookingData.fullName}</p>
              <p className="text-muted-foreground">{bookingData.email}</p>
              <p className="text-muted-foreground">{bookingData.phone}</p>
            </div>
            <div className="md:text-right">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Receipt Details
              </h3>
              <p>
                <span className="text-muted-foreground">Receipt No:</span>{" "}
                <span className="font-medium">{receiptNo}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Date Issued:</span>{" "}
                <span className="font-medium">
                  {format(new Date(bookingDate), "MMM dd, yyyy")}
                </span>
              </p>
              <p>
                <span className="text-muted-foreground">Status:</span>{" "}
                <span className="font-medium text-green-600 dark:text-green-400">
                  Confirmed
                </span>
              </p>
            </div>
          </div>

          <div className="rounded-lg border bg-muted/30 overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 border-b bg-muted/50 font-semibold text-sm">
              <div className="col-span-8">Description</div>
              <div className="col-span-4 text-right">Amount</div>
            </div>
            <div className="grid grid-cols-12 gap-4 p-4 items-center">
              <div className="col-span-8">
                <p className="font-medium">{selectedPackage.name}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Schedule:{" "}
                  {selectedPackage.type === "daytour"
                    ? `${format(bookingData.date, "MMMM dd, yyyy")} • 8:00 AM - 6:00 PM`
                    : `${format(bookingData.date, "MMM dd")} - ${format(new Date(bookingData.date.getTime() + 24 * 60 * 60 * 1000), "MMM dd, yyyy")} • 2:00 PM - 12:00 PM`}
                </p>
              </div>
              <div className="col-span-4 text-right font-medium">
                PHP {selectedPackage.price.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <div className="w-full max-w-sm">
              <div className="flex justify-between py-3 border-b">
                <span className="text-muted-foreground">Subtotal</span>
                <span>PHP {selectedPackage.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-muted-foreground">
                  Tax (12% VAT inc.)
                </span>
                <span>PHP 0.00</span>
              </div>
              <div className="flex justify-between py-4 text-xl font-bold">
                <span>Total</span>
                <span className="text-primary">
                  PHP {selectedPackage.price.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-muted-foreground">Downpayment (50%)</span>
                <span>
                  PHP {Math.round(selectedPackage.price / 2).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-muted-foreground">Platform Fee</span>
                <span>
                  PHP{" "}
                  {(selectedPackage.type === "daytour"
                    ? 100
                    : 150
                  ).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-4 text-xl font-bold">
                <span>Downpayment Due</span>
                <span className="text-primary">
                  PHP{" "}
                  {Math.round(
                    selectedPackage.price / 2 +
                      (selectedPackage.type === "daytour" ? 100 : 150),
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {paymentReceipt && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Payment Proof (GCash Receipt)
              </h3>
              <div className="inline-block rounded-lg border border-border/60 overflow-hidden bg-white p-2 shadow-sm">
                <img
                  src={paymentReceipt}
                  alt="GCash payment receipt"
                  className="h-48 w-auto object-contain"
                />
              </div>
            </div>
          )}

          <div className="mt-12 text-center text-sm text-muted-foreground">
            <p>Thank you for choosing Alwadi Private Resort!</p>
            <p>
              If you have any questions about this receipt, please contact us at
              hello@alwadiresort.com.
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-center gap-4 pt-6 pb-8 print:hidden border-t mt-8">
          <Button
            variant="outline"
            onClick={() => setStep("form")}
            className="w-full sm:w-auto"
          >
            Book Another Date
          </Button>
          <Button onClick={handlePrint} className="w-full sm:w-auto gap-2">
            <Printer className="h-4 w-4" /> Print Receipt
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (step === "summary" && bookingData && selectedPackage) {
    return (
      <Card className="w-full max-w-2xl mx-auto border-white/20 shadow-2xl bg-background/60 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Receipt className="h-6 w-6 text-primary" /> Booking Summary
          </CardTitle>
          <CardDescription>
            Please review your booking details before confirming.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">
                Guest Details
              </h4>
              <p className="font-medium">{bookingData.fullName}</p>
              <p className="text-sm">{bookingData.email}</p>
              <p className="text-sm">{bookingData.phone}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">
                Reservation Date
              </h4>
              <p className="font-medium">
                {selectedPackage.type === "daytour"
                  ? format(bookingData.date, "MMMM dd, yyyy")
                  : `${format(bookingData.date, "MMMM dd, yyyy")} - ${format(new Date(bookingData.date.getTime() + 24 * 60 * 60 * 1000), "MMMM dd, yyyy")}`}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Package Details
            </h4>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/50 p-4 rounded-lg border">
              <div>
                <p className="font-medium text-lg">{selectedPackage.name}</p>
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {selectedPackage.type === "daytour"
                    ? "8:00 AM - 6:00 PM"
                    : "2:00 PM - 12:00 PM (next day)"}
                </p>
              </div>
              <div className="text-left sm:text-right w-full sm:w-auto border-t sm:border-0 pt-3 sm:pt-0 border-border/50">
                <p className="text-2xl font-bold text-primary">
                  PHP {selectedPackage.price.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center gap-4 mt-3 px-4 py-3 rounded-lg bg-primary/5 border border-primary/20">
              <span className="font-semibold">Grand Total</span>
              <span className="text-xl font-bold text-primary">
                PHP {selectedPackage.price.toLocaleString()}
              </span>
            </div>
            <div className="flex flex-col gap-1 mt-3 px-4 py-3 rounded-lg bg-muted/40 border border-border/40">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Downpayment (50%)</span>
                <span className="font-medium">
                  PHP {Math.round(selectedPackage.price / 2).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  Online Booking Platform Fee
                </span>
                <span className="font-medium">
                  PHP{" "}
                  {(selectedPackage.type === "daytour"
                    ? 100
                    : 150
                  ).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 mt-1 border-t border-border/40">
                <span className="font-semibold">Downpayment Due</span>
                <span className="text-lg font-bold text-primary">
                  PHP{" "}
                  {Math.round(
                    selectedPackage.price / 2 +
                      (selectedPackage.type === "daytour" ? 100 : 150),
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Payment Details (50% Downpayment Required)
            </h4>
            <div className="bg-gradient-to-br from-[#0066cc]/10 to-[#0066cc]/5 border border-[#0066cc]/20 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="shrink-0 rounded-xl overflow-hidden border-2 border-white/60 shadow-lg bg-white p-3">
                  <img
                    src="https://vibe.filesafe.space/1783004366128064956/attachments/df3f4e85-d465-4519-8c52-a9268bda4d10.jpg"
                    alt="InstaPay QR Code"
                    className="h-40 w-40 object-contain"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <div className="bg-[#0066cc] text-white font-bold px-3 py-1 rounded-md text-sm">
                      GCash
                    </div>
                    <span className="text-sm text-muted-foreground">
                      Scan to Pay
                    </span>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">
                        Account Name:
                      </span>{" "}
                      <span className="text-muted-foreground">Elijah T.</span>
                    </p>
                    <p className="text-sm flex items-center gap-1.5">
                      <span className="font-semibold text-foreground">
                        Mobile Number:
                      </span>{" "}
                      <span className="text-muted-foreground font-mono tracking-wide">
                        09912057863
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyNumber}
                        className="inline-flex items-center justify-center h-6 w-6 rounded-md bg-[#0066cc]/10 hover:bg-[#0066cc]/20 text-[#0066cc] transition-colors"
                        aria-label="Copy GCash number"
                        title="Copy to clipboard"
                      >
                        {copiedNumber ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">
                        Amount:
                      </span>{" "}
                      <span className="text-primary font-bold">
                        PHP{" "}
                        {Math.round(
                          selectedPackage.price / 2 +
                            (selectedPackage.type === "daytour" ? 100 : 150),
                        ).toLocaleString()}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        (50% downpayment + platform fee)
                      </span>
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-center text-muted-foreground pt-2 border-t border-[#0066cc]/10">
                Please send your downpayment and keep the receipt as proof of
                reservation. Transfer fees may apply.
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-1.5">
              Upload GCash Payment Receipt
              <span className="text-destructive">*</span>
            </h4>
            <div
              className={cn(
                "rounded-xl border-2 border-dashed p-5 transition-colors",
                receiptError
                  ? "border-destructive/60 bg-destructive/5"
                  : "border-border/60 bg-muted/30",
              )}
            >
              {!paymentReceipt ? (
                <label className="flex flex-col items-center justify-center gap-3 cursor-pointer py-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      Click to upload your payment receipt
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG, or JPEG up to 5MB
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative shrink-0 rounded-lg overflow-hidden border border-border/60 bg-white">
                    <img
                      src={paymentReceipt}
                      alt="GCash payment receipt"
                      className="h-28 w-28 object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeReceipt}
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                      aria-label="Remove receipt"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-sm font-medium">
                      <ImageIcon className="h-4 w-4 text-primary" />
                      <span className="truncate max-w-[180px]">
                        {paymentReceiptName}
                      </span>
                    </div>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center justify-center sm:justify-start gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Receipt uploaded successfully
                    </p>
                    <button
                      type="button"
                      onClick={removeReceipt}
                      className="text-xs text-muted-foreground hover:text-destructive underline mt-2 transition-colors"
                    >
                      Replace image
                    </button>
                  </div>
                </div>
              )}
            </div>
            {receiptError && (
              <p className="text-sm text-destructive mt-2 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" />A GCash payment receipt is
                required to confirm your booking.
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-between border-t pt-6 gap-4">
          <Button
            variant="ghost"
            onClick={() => setStep("form")}
            className="w-full sm:w-auto gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Edit
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="w-full sm:w-auto gap-2"
            size="lg"
          >
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-5 w-5" />
            )}
            {isSubmitting ? "Confirming..." : "Confirm & Generate Receipt"}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full border-white/20 shadow-2xl bg-background/60 backdrop-blur-xl overflow-hidden">
      <CardContent className="p-4 sm:p-6 md:p-8">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-8 sm:space-y-10"
          >
            {/* Personal Details */}
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-semibold border-b pb-3">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Juan Dela Cruz" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="juan@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobile Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+63 912 345 6789" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="facebook"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Facebook Profile{" "}
                        <span className="text-muted-foreground text-xs font-normal">
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="facebook.com/username" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Booking Details */}
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-semibold border-b pb-3">
                Booking Details
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="packageId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Package</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || undefined}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a package" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {packages.map((pkg) => (
                              <SelectItem key={pkg.id} value={pkg.id!}>
                                {pkg.name} - {pkg.priceDisplay}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {selectedPackage && (
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-sm flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="font-medium text-primary flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Schedule Information
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-1 bg-background/50 rounded-lg p-3 border border-border/50">
                        <div>
                          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider flex items-center gap-1.5 mb-1">
                            Check-in
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  className="cursor-help"
                                  tabIndex={-1}
                                  onClick={(e) => e.preventDefault()}
                                >
                                  <Info className="h-3.5 w-3.5 opacity-70 hover:opacity-100 transition-opacity" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent side="top">
                                <p className="text-xs max-w-[200px]">
                                  Standard check-in time. Early check-in is
                                  subject to availability and prior approval.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </span>
                          <span className="font-semibold">
                            {selectedPackage.type === "daytour"
                              ? "8:00 AM"
                              : "2:00 PM"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider flex items-center gap-1.5 mb-1">
                            Check-out
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  className="cursor-help"
                                  tabIndex={-1}
                                  onClick={(e) => e.preventDefault()}
                                >
                                  <Info className="h-3.5 w-3.5 opacity-70 hover:opacity-100 transition-opacity" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent side="top">
                                <p className="text-xs max-w-[200px]">
                                  Standard check-out time. Late check-out may
                                  incur additional charges.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </span>
                          <span className="font-semibold">
                            {selectedPackage.type === "daytour"
                              ? "6:00 PM"
                              : "12:00 PM (next day)"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-5 flex flex-col items-center lg:items-start w-full">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col w-full items-center lg:items-start">
                        <FormLabel className="w-full text-left font-medium mb-3">
                          Availability Calendar Preview
                        </FormLabel>
                        <div className="rounded-2xl border bg-card/60 backdrop-blur-xl p-3 sm:p-5 w-full max-w-full shadow-2xl overflow-x-auto ring-1 ring-white/10 flex flex-col items-center">
                          <div className="mb-4 px-2 pb-3 border-b border-white/10 flex items-center justify-between w-full min-w-[260px] sm:min-w-[280px]">
                            <span className="text-sm font-medium text-muted-foreground">
                              Select your preferred date
                            </span>
                            <CalendarIcon className="h-4 w-4 text-primary shrink-0 ml-2" />
                          </div>
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date <
                                new Date(new Date().setHours(0, 0, 0, 0)) ||
                              bookedDates.some(
                                (bd) =>
                                  bd.toDateString() === date.toDateString(),
                              ) ||
                              maintenanceDates.some(
                                (md) =>
                                  md.toDateString() === date.toDateString(),
                              )
                            }
                            modifiers={{
                              booked: bookedDates,
                              maintenance: maintenanceDates,
                            }}
                            modifiersStyles={{
                              booked: { textDecoration: "none" },
                            }}
                            modifiersClassNames={{
                              booked:
                                "opacity-40 cursor-not-allowed !bg-destructive/10 !text-destructive hover:!bg-destructive/10",
                              maintenance:
                                "opacity-50 cursor-not-allowed !bg-slate-500/20 !text-slate-500 line-through hover:!bg-slate-500/20",
                            }}
                            className="bg-transparent pointer-events-auto"
                            classNames={{
                              day_selected:
                                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)] font-bold scale-105 transition-all duration-200",
                              day: "h-8 w-8 sm:h-10 sm:w-10 p-0 font-normal aria-selected:opacity-100 rounded-full transition-all hover:bg-primary/20 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background",
                              head_cell:
                                "text-muted-foreground rounded-md w-8 sm:w-10 font-medium text-[0.75rem] sm:text-[0.8rem] pb-2 uppercase tracking-wider",
                              cell: "h-8 w-8 sm:h-10 sm:w-10 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                              caption:
                                "flex justify-between pt-1 relative items-center mb-4 px-1 sm:px-2 w-full",
                              caption_label:
                                "text-sm sm:text-base font-semibold tracking-tight",
                              nav: "space-x-1 flex items-center",
                              nav_button:
                                "h-8 w-8 bg-transparent p-0 opacity-70 hover:opacity-100 hover:bg-muted rounded-full flex items-center justify-center transition-colors",
                              nav_button_previous: "static",
                              nav_button_next: "static",
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs mt-4 w-full max-w-[340px] text-muted-foreground">
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-1 sm:gap-2 bg-background/40 px-2 py-2 rounded-md border border-white/5 transition-colors hover:bg-background/60 text-center sm:text-left">
                            <div className="w-2.5 h-2.5 rounded-full bg-primary/40 border border-primary animate-pulse shrink-0 mt-0.5"></div>
                            <span className="font-medium text-[10px] sm:text-xs">
                              Available
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-1 sm:gap-2 bg-background/40 px-2 py-2 rounded-md border border-white/5 transition-colors hover:bg-background/60 text-center sm:text-left">
                            <div className="w-2.5 h-2.5 rounded-full bg-destructive/40 border border-destructive shrink-0 mt-0.5"></div>
                            <span className="font-medium text-[10px] sm:text-xs">
                              Booked
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-1 sm:gap-2 bg-background/40 px-2 py-2 rounded-md border border-white/5 transition-colors hover:bg-background/60 text-center sm:text-left">
                            <div className="w-2.5 h-2.5 rounded-full bg-slate-500/40 border border-slate-500 shrink-0 mt-0.5"></div>
                            <span className="font-medium text-[10px] sm:text-xs">
                              Maintenance
                            </span>
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Total Preview & Submit */}
            <div className="bg-background/40 backdrop-blur-md p-5 sm:p-6 md:p-8 rounded-xl border border-white/10 shadow-inner space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="font-semibold text-lg sm:text-xl">
                    Estimated Total
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Based on selected package
                  </p>
                </div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary self-end sm:self-auto">
                  PHP{" "}
                  {selectedPackage
                    ? selectedPackage.price.toLocaleString()
                    : "0"}
                </div>
              </div>

              <Separator className="bg-white/10" />

              <FormField
                control={form.control}
                name="terms"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-sm font-normal">
                        I agree to the booking terms, cancellation policy, and
                        privacy policy.
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              <Button type="submit" size="lg" className="w-full text-lg h-14">
                Review Booking
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
