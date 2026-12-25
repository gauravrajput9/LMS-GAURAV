import React, { useMemo, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const MOCK_EVENTS = [
  {
    id: "1",
    title: "AI & Machine Learning Workshop",
    club: "Tech Club",
    category: "Technical",
    date: "2025-12-10",
    time: "03:00 PM - 05:00 PM",
    location: "CS Lab 1",
    description: "Hands-on session on building ML models with Python.",
  },
  {
    id: "2",
    title: "Inter-College Football Tournament",
    club: "Sports Council",
    category: "Sports",
    date: "2025-12-08",
    time: "09:00 AM - 01:00 PM",
    location: "Main Ground",
    description: "Knockout football tournament. Open for all years.",
  },
  {
    id: "3",
    title: "Cultural Night - Folk Fest",
    club: "Cultural Club",
    category: "Cultural",
    date: "2025-12-12",
    time: "06:00 PM - 10:00 PM",
    location: "Auditorium",
    description: "An evening of music, dance, and drama performances.",
  },
  {
    id: "4",
    title: "Web Dev Bootcamp",
    club: "Code Cell",
    category: "Technical",
    date: "2025-12-07",
    time: "11:00 AM - 02:00 PM",
    location: "Lab 3",
    description: "Learn modern web development with React in 3 hours.",
  },
];

const CATEGORIES = ["All", "Technical", "Cultural", "Sports"];

const EventDashboard = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [registeredIds, setRegisteredIds] = useState([]);

  const eventsByDate = useMemo(() => {
    const filtered =
      activeCategory === "All"
        ? MOCK_EVENTS
        : MOCK_EVENTS.filter((e) => e.category === activeCategory);

    const grouped = filtered.reduce((acc, event) => {
      if (!acc[event.date]) acc[event.date] = [];
      acc[event.date].push(event);
      return acc;
    }, {});

    const sortedDates = Object.keys(grouped).sort();
    return sortedDates.map((date) => ({
      date,
      events: grouped[date],
    }));
  }, [activeCategory]);

  const handleRegister = (id) => {
    // Here you would call your backend API.
    setRegisteredIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="space-y-1.5 pb-6 border-b">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Campus Event Hub
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Discover upcoming workshops, seminars, and club events. Filter by
          category and register in one click.
        </p>
      </div>

      <Tabs
        value={activeCategory}
        onValueChange={setActiveCategory}
        className="space-y-6"
      >
        <TabsList>
          {CATEGORIES.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory}>
          {eventsByDate.length === 0 ? (
            <div className="rounded-lg border bg-card text-center text-sm text-muted-foreground py-12">
              No events found for this category.
            </div>
          ) : (
            <div className="space-y-8">
              {eventsByDate.map(({ date, events }) => (
                <section key={date} className="space-y-3">
                  <div className="flex items-baseline gap-3">
                    <h2 className="text-base font-semibold text-foreground">
                      {new Date(date).toLocaleDateString(undefined, {
                        weekday: "long",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {events.length} event{events.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {events.map((event) => {
                      const isRegistered = registeredIds.includes(event.id);
                      return (
                        <Card key={event.id} className="shadow-none">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <CardTitle className="text-base">
                                  {event.title}
                                </CardTitle>
                                <CardDescription className="mt-1">
                                  {event.club} · {event.category}
                                </CardDescription>
                              </div>
                              <span className="shrink-0 rounded bg-accent text-accent-foreground px-2 py-0.5 text-xs font-medium">
                                {event.time}
                              </span>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-2 pt-0">
                            <p className="text-sm text-muted-foreground">
                              {event.description}
                            </p>
                            <p className="text-xs font-medium text-foreground">
                              Location: {event.location}
                            </p>
                          </CardContent>
                          <CardFooter className="flex justify-end pt-0">
                            <Button
                              size="sm"
                              variant={isRegistered ? "outline" : "default"}
                              disabled={isRegistered}
                              onClick={() => handleRegister(event.id)}
                            >
                              {isRegistered ? "Registered" : "Register"}
                            </Button>
                          </CardFooter>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EventDashboard;


