import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Check,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Star,
  ChevronDown,
  Clock,
  Users,
  Coffee,
  Quote,
  Maximize2,
} from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import BookingForm from "@/components/BookingForm";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  getPackages,
  seedDefaultPackages,
  subscribeToPackages,
  type PackageData,
} from "@/services/packageService";

const Index = () => {
  const [scrollY, setScrollY] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");

  const galleryRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ["start end", "end start"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["10%", "-10%"]);
  const y3 = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const y4 = useTransform(scrollYProgress, [0, 1], ["5%", "-5%"]);

  const galleryPhotos = [
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/a05b604b-0c93-4ea9-84f6-27b84b15c328.jpg",
      alt: "Pool Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/429ef7a8-5b16-421c-90c7-c4f33db547a6.jpg",
      alt: "Bedroom 1",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/73b354ae-6188-4498-8fe0-a2ce556df438.jpg",
      alt: "Living Room",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/161ef5ee-70c9-4ccf-b582-3cff7ea654b6.png",
      alt: "KTV Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/e20df1e7-1ee2-43f7-84f7-f5b6abf2017b.jpg",
      alt: "Private Resort",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/cfa19a0a-ee0f-43e1-b014-1c75d033cf26.png",
      alt: "Swimming Pool",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/6f18e2d7-b3b5-4b1f-bc89-d4e1abb54daf.jpg",
      alt: "Overnight Stay",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/c9350cce-b20e-4052-aa93-0414efe84b9c.png",
      alt: "Day Tour",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/a9fd92e2-2d90-4cd7-90be-b0ccf0aa7d1c.jpg",
      alt: "Family Friendly",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/b9b1fe88-d070-4443-b34c-f598388f524e.jpg",
      alt: "Free Parking",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/676cb5a6-6cf7-47cc-b70e-8ffc26475f58.png",
      alt: "KTV Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/9e107d1f-764a-4a1b-b416-656a377e082d.png",
      alt: "Billiards",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/d8dbc5b7-253b-4986-a22f-5fc1b8b1dd73.jpg",
      alt: "Bedroom 2",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/8a55bd10-7eaf-4ba6-b52c-29496e931f5a.jpg",
      alt: "Bedroom 3",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/a562e5f7-a7e6-4536-a606-e8afa1846e7d.jpg",
      alt: "Bathroom",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/d558cec4-5db9-4cd1-8040-498a2a9032fd.jpg",
      alt: "Outdoor Pool Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/6189898d-9025-43fe-a06e-b52bf76b30dd.jpg",
      alt: "Garden Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/7a98714f-fe8d-47a2-a943-8aef53c38fa7.jpg",
      alt: "Gazebo Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/f331f437-74ce-4ec2-b489-5a4a1c675388.jpg",
      alt: "Kitchen Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/eea89fd4-39b4-4524-935c-497a00f583c0.jpg",
      alt: "KTV Setup",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/c5328e18-d107-4920-ae94-860ab30379f2.jpg",
      alt: "Covered Event Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/28f1b2c1-49cd-4242-a4b8-5402ee137a3a.jpg",
      alt: "Outdoor Kitchen Area",
    },
    {
      src: "https://vibe.filesafe.space/1783004366128064956/attachments/7ae2ee23-b60e-442a-bad9-de36bd2af5cd.jpg",
      alt: "Outdoor Dining Area",
    },
  ];

  const openGallery = (index: number) => {
    setStartIndex(index);
    setGalleryOpen(true);
  };
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const initializePackages = async () => {
      try {
        const data = await getPackages();
        if (data.length === 0) {
          await seedDefaultPackages();
        }
      } catch (error) {
        console.error("Failed to seed packages:", error);
      }
    };
    initializePackages();

    const unsubscribe = subscribeToPackages((data) => {
      setPackages(data);
      setIsLoadingPackages(false);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Navigation */}
      <header className="absolute top-0 z-50 w-full bg-gradient-to-b from-black/90 via-black/40 to-transparent pt-4 pb-8">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img
              src="https://vibe.filesafe.space/1783004366128064956/attachments/6861814a-0323-4836-b8d7-13e30d3d8703.png"
              alt="Alwadi Resort Logo"
              className="h-10 w-auto"
            />
            <span className="text-xl font-medium tracking-tight text-[#f4bb3a]">
              Alwadi Private Resort
            </span>
          </div>
          <nav className="hidden md:flex gap-8">
            <a
              href="#features"
              className="text-xs font-medium tracking-widest text-white hover:text-white/80 transition-colors uppercase"
            >
              Features
            </a>
            <a
              href="#gallery"
              className="text-xs font-medium tracking-widest text-white hover:text-white/80 transition-colors uppercase"
            >
              Gallery
            </a>
            <a
              href="#packages"
              className="text-xs font-medium tracking-widest text-white hover:text-white/80 transition-colors uppercase"
            >
              Packages
            </a>
            <a
              href="#reviews"
              className="text-xs font-medium tracking-widest text-white hover:text-white/80 transition-colors uppercase"
            >
              Reviews
            </a>
            <a
              href="#faq"
              className="text-xs font-medium tracking-widest text-white hover:text-white/80 transition-colors uppercase"
            >
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <Button
              className="bg-[#FFC107] text-black hover:bg-[#FFC107]/90 font-semibold px-8 rounded-sm h-10 tracking-wider text-xs uppercase shadow-md hover:shadow-lg"
              onClick={() =>
                document
                  .getElementById("packages")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Book Now
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative h-[80vh] min-h-[600px] w-full overflow-hidden">
          <div
            className="absolute left-0 right-0 -top-[20%] h-[140%]"
            style={{ transform: `translateY(${scrollY * 0.15}px)` }}
          >
            <video
              src="https://assets.cdn.filesafe.space/IFpDfNMqphSoNDzgAR4x/media/6a4ec4f9708c41d4df0addcc.mov"
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
          </div>
          <div className="container relative mx-auto flex h-full flex-col items-center justify-center px-4 text-center">
            <h1 className="mb-6 max-w-4xl text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl">
              Experience Serenity. Celebrate Togetherness.{" "}
              <span className="text-secondary"></span>
            </h1>
            <p className="mb-10 max-w-2xl text-lg text-gray-200 sm:text-xl">
              Relax, unwind, and create unforgettable memories at Alwadi Private
              Resort.
            </p>
            <Button
              size="lg"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 rounded-md h-14 px-8 text-lg font-semibold shadow-lg bg-[#FFC107] text-black hover:bg-[#FFC107]/90"
              onClick={() =>
                document
                  .getElementById("packages")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Book Now
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="py-20 relative overflow-hidden bg-background"
        >
          <div className="absolute inset-0 z-0 opacity-80">
            <div className="absolute top-[-10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#2E7D32]/40 blur-[120px]" />
            <div className="absolute top-[20%] -right-[10%] w-[50%] h-[60%] rounded-full bg-[#C9A227]/40 blur-[120px]" />
            <div className="absolute -bottom-[10%] left-[10%] w-[60%] h-[50%] rounded-full bg-[#2E7D32]/40 blur-[120px]" />
            <div className="absolute top-[30%] left-[30%] w-[40%] h-[40%] rounded-full bg-[#C9A227]/30 blur-[120px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Resort Features
              </h2>
              <p className="mt-4 text-muted-foreground">
                Everything you need for a perfect getaway
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:gap-8">
              {[
                {
                  title: "Private Resort",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/e20df1e7-1ee2-43f7-84f7-f5b6abf2017b.jpg",
                },
                {
                  title: "Swimming Pool",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/cfa19a0a-ee0f-43e1-b014-1c75d033cf26.png",
                },
                {
                  title: "Overnight Stay",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/6f18e2d7-b3b5-4b1f-bc89-d4e1abb54daf.jpg",
                },
                {
                  title: "Day Tour",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/c9350cce-b20e-4052-aa93-0414efe84b9c.png",
                },
                {
                  title: "Family Friendly",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/a9fd92e2-2d90-4cd7-90be-b0ccf0aa7d1c.jpg",
                },
                {
                  title: "Free Parking",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/b9b1fe88-d070-4443-b34c-f598388f524e.jpg",
                },
                {
                  title: "KTV Area",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/676cb5a6-6cf7-47cc-b70e-8ffc26475f58.png",
                },
                {
                  title: "Billiards",
                  image:
                    "https://vibe.filesafe.space/1783004366128064956/attachments/9e107d1f-764a-4a1b-b416-656a377e082d.png",
                },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex flex-col overflow-hidden rounded-xl bg-card/40 backdrop-blur-md shadow-lg transition-all hover:shadow-xl border border-white/10 group"
                >
                  <div className="relative h-32 w-full overflow-hidden">
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 text-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-card/60 backdrop-blur-md text-primary -mt-8 relative z-10 border border-white/10 shadow-sm">
                      <Check className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-sm sm:text-base">
                      {feature.title}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section
          id="gallery"
          ref={galleryRef}
          className="py-20 relative overflow-hidden bg-background"
        >
          <div className="absolute inset-0 z-0 opacity-20">
            <div className="absolute top-[-10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#2E7D32]/30 blur-[120px]" />
            <div className="absolute top-[20%] -right-[10%] w-[50%] h-[60%] rounded-full bg-[#C9A227]/30 blur-[120px]" />
            <div className="absolute -bottom-[10%] left-[10%] w-[60%] h-[50%] rounded-full bg-[#2E7D32]/30 blur-[120px]" />
            <div className="absolute top-[30%] left-[30%] w-[40%] h-[40%] rounded-full bg-[#C9A227]/20 blur-[120px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Resort Gallery
              </h2>
              <p className="mt-4 text-muted-foreground">
                Take a look inside our private paradise
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[250px]">
              <div
                className="md:col-span-2 md:row-span-2 rounded-2xl overflow-hidden relative group cursor-pointer"
                onClick={() => openGallery(0)}
              >
                <motion.img
                  src="https://vibe.filesafe.space/1783004366128064956/attachments/a05b604b-0c93-4ea9-84f6-27b84b15c328.jpg"
                  alt="Resort Pool"
                  style={{ y: y1 }}
                  className="absolute w-full h-[120%] -top-[10%] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <span className="text-white font-medium text-lg">
                    Pool Area
                  </span>
                  <Maximize2 className="text-white ml-auto h-5 w-5" />
                </div>
              </div>
              <div
                className="rounded-2xl overflow-hidden relative group cursor-pointer"
                onClick={() => openGallery(1)}
              >
                <motion.img
                  src="https://vibe.filesafe.space/1783004366128064956/attachments/429ef7a8-5b16-421c-90c7-c4f33db547a6.jpg"
                  alt="Bedroom 1"
                  style={{ y: y2 }}
                  className="absolute w-full h-[120%] -top-[10%] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <span className="text-white font-medium text-lg">
                    Bedroom 1
                  </span>
                  <Maximize2 className="text-white ml-auto h-5 w-5" />
                </div>
              </div>
              <div
                className="rounded-2xl overflow-hidden relative group cursor-pointer"
                onClick={() => openGallery(2)}
              >
                <motion.img
                  src="https://vibe.filesafe.space/1783004366128064956/attachments/73b354ae-6188-4498-8fe0-a2ce556df438.jpg"
                  alt="Living Room"
                  style={{ y: y3 }}
                  className="absolute w-full h-[120%] -top-[10%] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <span className="text-white font-medium text-lg">
                    Living Room
                  </span>
                  <Maximize2 className="text-white ml-auto h-5 w-5" />
                </div>
              </div>
              <div
                className="md:col-span-3 rounded-2xl overflow-hidden relative group h-[300px] cursor-pointer"
                onClick={() => openGallery(3)}
              >
                <motion.img
                  src="https://vibe.filesafe.space/1783004366128064956/attachments/161ef5ee-70c9-4ccf-b582-3cff7ea654b6.png"
                  alt="KTV Area"
                  style={{ y: y4 }}
                  className="absolute w-full h-[130%] -top-[15%] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <span className="text-white font-medium text-lg">
                    KTV Area
                  </span>
                  <Maximize2 className="text-white ml-auto h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="mt-10 text-center">
              <Button
                variant="outline"
                className="gap-2 shadow-sm hover:shadow-md transition-all rounded-full px-8 bg-card/50 backdrop-blur-sm"
                onClick={() => openGallery(0)}
              >
                View More Photos
              </Button>
            </div>
          </div>
        </section>

        {/* Packages Section */}
        <section
          id="packages"
          className="py-20 relative overflow-hidden bg-background"
        >
          <div className="absolute inset-0 z-0 opacity-80">
            <div className="absolute top-[-10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#2E7D32]/40 blur-[120px]" />
            <div className="absolute top-[20%] -right-[10%] w-[50%] h-[60%] rounded-full bg-[#C9A227]/40 blur-[120px]" />
            <div className="absolute -bottom-[10%] left-[10%] w-[60%] h-[50%] rounded-full bg-[#2E7D32]/40 blur-[120px]" />
            <div className="absolute top-[30%] left-[30%] w-[40%] h-[40%] rounded-full bg-[#C9A227]/30 blur-[120px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Our Packages
              </h2>
              <p className="mt-4 text-muted-foreground">
                Choose the perfect package for your getaway
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {isLoadingPackages ? (
                <div className="col-span-full flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : packages.length === 0 ? (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No packages currently available.
                </div>
              ) : (
                packages.map((pkg, index) => (
                  <motion.div
                    key={pkg.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 * (index + 1) }}
                  >
                    <Card
                      className={`flex flex-col border-white/10 hover:border-primary transition-colors h-full bg-card/40 backdrop-blur-md shadow-lg relative overflow-hidden group`}
                    >
                      {pkg.isPopular && (
                        <div className="absolute top-0 right-0 z-20">
                          <span className="inline-flex items-center rounded-bl-2xl bg-[#f4bb3a] px-4 py-1.5 text-xs font-bold tracking-wider text-[#1a1a1a] shadow-md shadow-[#f4bb3a]/20">
                            POPULAR
                          </span>
                        </div>
                      )}
                      <CardHeader className={pkg.isPopular ? "pt-8" : ""}>
                        <CardTitle className="text-xl">{pkg.name}</CardTitle>
                        <CardDescription className="whitespace-pre-wrap mt-2">
                          {pkg.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1">
                        <div className="mb-6">
                          <span className="text-3xl font-bold text-primary">
                            {pkg.priceDisplay}
                          </span>
                        </div>
                        <ul className="space-y-3 text-sm">
                          {pkg.features.map((feature: string, i: number) => {
                            // Try to match common icons based on text
                            const featureLower = feature.toLowerCase();
                            let Icon = Check;
                            let iconColor = "text-primary";

                            if (
                              featureLower.includes("hour") ||
                              featureLower.includes(" am ") ||
                              featureLower.includes(" pm ")
                            ) {
                              Icon = Clock;
                              iconColor = "text-secondary";
                            } else if (
                              featureLower.includes("guest") ||
                              featureLower.includes("person") ||
                              featureLower.includes("pax")
                            ) {
                              Icon = Users;
                              iconColor = "text-secondary";
                            }

                            return (
                              <li key={i} className="flex items-center gap-2">
                                <Icon className={`h-4 w-4 ${iconColor}`} />
                                {feature}
                              </li>
                            );
                          })}
                        </ul>
                      </CardContent>
                      <CardFooter>
                        <Button
                          variant={
                            pkg.isPopular
                              ? "default"
                              : pkg.type === "daytour"
                                ? "outline"
                                : "default"
                          }
                          className="w-full shadow-sm hover:shadow-md"
                          onClick={() => {
                            setSelectedPackageId(pkg.id);
                            document
                              .getElementById("booking")
                              ?.scrollIntoView({ behavior: "smooth" });
                          }}
                        >
                          Book Package
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Booking Form Section */}
        <section
          id="booking"
          className="py-20 relative overflow-hidden bg-background"
        >
          <div className="container mx-auto px-4 max-w-5xl relative z-10">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Reserve Your Date
              </h2>
              <p className="mt-4 text-muted-foreground">
                Fill out the form below and we'll contact you to confirm your
                booking.
              </p>
            </div>

            <BookingForm preselectedPackageId={selectedPackageId} />
          </div>
        </section>

        {/* Reviews Section */}
        <section
          id="reviews"
          className="py-20 relative overflow-hidden bg-background"
        >
          <div className="absolute inset-0 z-0 opacity-20">
            <div className="absolute top-[-10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#2E7D32]/30 blur-[120px]" />
            <div className="absolute top-[20%] -right-[10%] w-[50%] h-[60%] rounded-full bg-[#C9A227]/30 blur-[120px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Guest Reviews
              </h2>
              <p className="mt-4 text-muted-foreground">
                What our guests have to say about their stay
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  name: "Maria Santos",
                  text: "The perfect place for our family reunion! The pool was clean and the rooms were very comfortable. Highly recommended!",
                },
                {
                  name: "John Reyes",
                  text: "We celebrated my wife's birthday here and it was amazing. The staff was very accommodating and the facilities are top-notch.",
                },
                {
                  name: "Sarah Lim",
                  text: "Beautiful resort! Very private and secure. We loved the outdoor dining area and the BBQ grill. Will definitely come back.",
                },
              ].map((review, i) => (
                <Card
                  key={i}
                  className="border-white/10 bg-card/40 backdrop-blur-md shadow-lg"
                >
                  <CardContent className="pt-6">
                    <div className="mb-4 flex text-[#FFC107]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="h-5 w-5 fill-current" />
                      ))}
                    </div>
                    <p className="mb-6 italic text-muted-foreground">
                      "{review.text}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                        {review.name.charAt(0)}
                      </div>
                      <span className="font-semibold">{review.name}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="py-20 relative overflow-hidden bg-background"
        >
          <div className="absolute inset-0 z-0 opacity-20">
            <div className="absolute -bottom-[10%] left-[10%] w-[60%] h-[50%] rounded-full bg-[#2E7D32]/30 blur-[120px]" />
            <div className="absolute top-[30%] left-[30%] w-[40%] h-[40%] rounded-full bg-[#C9A227]/20 blur-[120px]" />
          </div>
          <div className="container mx-auto px-4 max-w-3xl relative z-10">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-muted-foreground">
                Everything you need to know before your stay
              </p>
            </div>
            <Accordion type="single" collapsible className="space-y-4 w-full">
              {[
                {
                  q: "What time is check-in and check-out?",
                  a: "For overnight stays, check-in is at 2:00 PM and check-out is at 12:00 NN the next day. For day tours, it's from 8:00 AM to 5:00 PM.",
                },
                {
                  q: "Can we bring food and drinks?",
                  a: "Yes, you can bring your own food and drinks. We do not charge corkage fees for food. We also provide a BBQ grill for your use.",
                },
                {
                  q: "Are pets allowed?",
                  a: "We love animals, but to maintain the cleanliness of our resort and for the comfort of all guests, pets are currently not allowed.",
                },
                {
                  q: "How do we reserve our date?",
                  a: "You can reserve your date by filling out the booking form on this website. A 50% downpayment is required to secure your booking.",
                },
                {
                  q: "Is the pool heated?",
                  a: "Our pool is not heated, but the water temperature is perfectly refreshing, especially during the day.",
                },
              ].map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`item-${i}`}
                  className="border border-white/10 bg-card/40 backdrop-blur-md shadow-lg rounded-xl px-6 data-[state=open]:bg-card/60 transition-colors"
                >
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline text-left py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-base pb-6">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">
                  Get in Touch
                </h2>
                <p className="text-muted-foreground mb-8">
                  Have questions? We're here to help. Reach out to us through
                  any of the following channels.
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Location</h4>
                      <p className="text-muted-foreground">
                        123 Tropical Paradise Road, Paradise City, 1000
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                      <Phone className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Phone</h4>
                      <p className="text-muted-foreground">+63 912 345 6789</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Email</h4>
                      <p className="text-muted-foreground">
                        hello@alwadiresort.com
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex gap-4">
                  <Button className="flex-1 gap-2 bg-[#1877F2] hover:bg-[#1877F2]/90 text-white shadow-md hover:shadow-lg">
                    <Facebook className="h-5 w-5" /> Messenger
                  </Button>
                  <Button className="flex-1 gap-2 bg-[#25D366] hover:bg-[#25D366]/90 text-white shadow-md hover:shadow-lg">
                    <Phone className="h-5 w-5" /> WhatsApp
                  </Button>
                </div>
              </div>

              <div className="h-[400px] w-full rounded-xl overflow-hidden bg-muted">
                {/* Placeholder for Google Maps Embed */}
                <div className="w-full h-full flex items-center justify-center bg-card border">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Google Maps Integration
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0a1a10] text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute top-[-20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#2E7D32] blur-[120px]" />
          <div className="absolute bottom-[-20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-[#C9A227] blur-[120px]" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4 mb-12">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-white/10 p-2 rounded-lg backdrop-blur-md border border-white/20">
                  <img
                    src="https://vibe.filesafe.space/1783004366128064956/attachments/6861814a-0323-4836-b8d7-13e30d3d8703.png"
                    alt="Alwadi Resort Logo"
                    className="h-10 w-auto"
                  />
                </div>
                <span className="text-2xl font-bold tracking-tight text-[#C9A227]">
                  Alwadi Private Resort
                </span>
              </div>
              <p className="text-gray-400 max-w-md leading-relaxed mb-8">
                Escape to your private paradise. The perfect venue for family
                gatherings, team building, and intimate celebrations where
                serenity meets togetherness.
              </p>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 hover:bg-[#C9A227] hover:text-black transition-all border border-white/10 hover:border-[#C9A227]"
                >
                  <Facebook className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 hover:bg-[#C9A227] hover:text-black transition-all border border-white/10 hover:border-[#C9A227]"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 hover:bg-[#C9A227] hover:text-black transition-all border border-white/10 hover:border-[#C9A227]"
                >
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-lg text-white">
                Quick Links
              </h4>
              <ul className="space-y-3">
                <li>
                  <a
                    href="#features"
                    className="text-gray-400 hover:text-[#C9A227] transition-colors flex items-center gap-2"
                  >
                    <ChevronDown className="h-3 w-3 -rotate-90" /> Features
                  </a>
                </li>
                <li>
                  <a
                    href="#gallery"
                    className="text-gray-400 hover:text-[#C9A227] transition-colors flex items-center gap-2"
                  >
                    <ChevronDown className="h-3 w-3 -rotate-90" /> Gallery
                  </a>
                </li>
                <li>
                  <a
                    href="#packages"
                    className="text-gray-400 hover:text-[#C9A227] transition-colors flex items-center gap-2"
                  >
                    <ChevronDown className="h-3 w-3 -rotate-90" /> Packages
                  </a>
                </li>
                <li>
                  <a
                    href="#reviews"
                    className="text-gray-400 hover:text-[#C9A227] transition-colors flex items-center gap-2"
                  >
                    <ChevronDown className="h-3 w-3 -rotate-90" /> Reviews
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="text-gray-400 hover:text-[#C9A227] transition-colors flex items-center gap-2"
                  >
                    <ChevronDown className="h-3 w-3 -rotate-90" /> FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-lg text-white">
                Contact Info
              </h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-gray-400">
                  <MapPin className="h-5 w-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <span>123 Tropical Paradise Road, Paradise City, 1000</span>
                </li>
                <li className="flex items-center gap-3 text-gray-400">
                  <Phone className="h-5 w-5 text-[#C9A227] shrink-0" />
                  <span>+63 912 345 6789</span>
                </li>
                <li className="flex items-center gap-3 text-gray-400">
                  <Mail className="h-5 w-5 text-[#C9A227] shrink-0" />
                  <span>hello@alwadiresort.com</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Alwadi Private Resort. All rights
              reserved.
            </p>
            <div className="flex gap-6 text-sm text-gray-500">
              <a href="#" className="hover:text-[#C9A227] transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-[#C9A227] transition-colors">
                Terms of Service
              </a>
              <a href="#" className="hover:text-[#C9A227] transition-colors">
                Cancellation Policy
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Image Gallery Modal */}
      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent
          className="max-w-5xl bg-black/95 border-none p-0 overflow-hidden text-white"
          aria-describedby="gallery-modal"
        >
          <DialogTitle className="sr-only">Resort Photo Gallery</DialogTitle>
          <div className="relative w-full h-[80vh] flex items-center justify-center">
            {galleryOpen && (
              <Carousel
                opts={{ startIndex: startIndex, loop: true }}
                className="w-full h-full"
              >
                <CarouselContent className="h-full">
                  {galleryPhotos.map((photo, i) => (
                    <CarouselItem
                      key={i}
                      className="flex items-center justify-center p-4"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className="max-h-[75vh] max-w-full object-contain rounded-md"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-4 bg-white/10 hover:bg-white/20 text-white border-none" />
                <CarouselNext className="right-4 bg-white/10 hover:bg-white/20 text-white border-none" />
              </Carousel>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
