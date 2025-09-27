import React, { useState, useEffect } from "react";
import { toast } from "sonner";

const schedule = [
  {
    startTime: "2025-08-23T22:30:00+00:00",
    endTime: "2025-08-24T02:29:59+00:00",
  },
  {
    startTime: "2025-08-25T01:30:00+00:00",
    endTime: "2025-08-25T04:59:59+00:00",
  },
  {
    startTime: "2025-08-25T11:00:00+00:00",
    endTime: "2025-08-25T19:29:59+00:00",
  },
  {
    startTime: "2025-08-27T02:30:00+00:00",
    endTime: "2025-08-27T06:59:59+00:00",
  },
  {
    startTime: "2025-08-28T23:00:00+00:00",
    endTime: "2025-08-29T08:29:59+00:00",
  },
  {
    startTime: "2025-08-30T22:30:00+00:00",
    endTime: "2025-08-31T02:29:59+00:00",
  },
  {
    startTime: "2025-09-01T01:30:00+00:00",
    endTime: "2025-09-01T04:59:59+00:00",
  },
  {
    startTime: "2025-09-01T11:00:00+00:00",
    endTime: "2025-09-01T19:29:59+00:00",
  },
];

const lessons = [
  {
    id: 52,
    duration: 60,
    startTime: "2025-08-25T13:30:00+00:00",
    endTime: "2025-08-25T14:29:59+00:00",
    student: "Alex",
  },
];

function App() {
  const [view, setView] = useState("week");
  const [startDate, setStartDate] = useState(new Date("2025-08-25"));

  // responsive view
  useEffect(() => {
    const updateView = () => {
      if (window.innerWidth < 640) setView("day");
      else if (window.innerWidth < 1024) setView("3days");
      else setView("week");
    };
    updateView();
    window.addEventListener("resize", updateView);
    return () => window.removeEventListener("resize", updateView);
  }, []);

  // 30 min slots
  const timeSlots = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      timeSlots.push(
        `${hour.toString().padStart(2, "0")}:${minute
          .toString()
          .padStart(2, "0")}`
      );
    }
  }

  const getDaysCount = () => (view === "day" ? 1 : view === "3days" ? 3 : 7);

  // left button
  const handlePrev = () => {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() - getDaysCount());
    setStartDate(newDate);
  };

  // right button
  const handleNext = () => {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() + getDaysCount());
    setStartDate(newDate);
  };

  const weekDays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const days = [];
  for (let i = 0; i < getDaysCount(); i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    days.push({ date: d, label: weekDays[d.getDay()] });
  }

  // UTC → Moscow (UTC+3)
  const toMoscow = (date) => new Date(date.getTime() + 3 * 60 * 60 * 1000);

  const formatMoscowTime = (date) => {
    const moscow = toMoscow(date);
    const h = moscow.getUTCHours().toString().padStart(2, "0");
    const m = moscow.getUTCMinutes().toString().padStart(2, "0");
    return `${h}:${m}`;
  };

  // creating slot (Moscow local time)
  const makeSlotDate = (dayDate, time) => {
    const [h, m] = time.split(":").map(Number);
    const slot = new Date(dayDate);
    slot.setHours(h, m, 0, 0);
    return slot;
  };

  const findLesson = (slotDate) =>
    lessons.find((l) => {
      const start = toMoscow(new Date(l.startTime));
      const end = toMoscow(new Date(l.endTime));
      return start <= slotDate && slotDate < end;
    });

  const isInSchedule = (slotDate) =>
    schedule.some((s) => {
      const start = toMoscow(new Date(s.startTime));
      const end = toMoscow(new Date(s.endTime));
      return start <= slotDate && slotDate < end;
    });

  return (
    <div className="container mx-auto p-4">
      {/* Navigation */}
      <div className="flex justify-center items-center mb-4 title">
        <button
          onClick={handlePrev}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 w-[20px] relative right-5"
        >
          &lt;
        </button>
        <h1 className="text-xl font-bold">
          {startDate.toDateString()} ({view})
        </h1>
        <button
          onClick={handleNext}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 w-[20px] relative left-5"
        >
          &gt;
        </button>
      </div>

      {/* table */}
      <div className="overflow-x-auto">
        <div
          className="grid min-w-max"
          style={{ gridTemplateColumns: `100px repeat(${days.length}, 1fr)` }}
        >
          {/* Header */}
          <div className="border p-2 font-bold bg-gray-100 text-center">
            Time
          </div>
          {days.map((day) => (
            <div
              key={day.date}
              className="border p-2 font-bold bg-gray-100 text-center"
            >
              {day.label} <br /> {day.date.toLocaleDateString()}
            </div>
          ))}

          {/* Slots */}
          {timeSlots.map((time) => (
            <React.Fragment key={time}>
              <div className="border text-center p-1 text-sm bg-white">
                {time}
              </div>
              {days.map((day) => {
                const slotDate = makeSlotDate(day.date, time);
                const lesson = findLesson(slotDate);
                const available = isInSchedule(slotDate);

                let color = "bg-gray-100";
                if (lesson)
                  color = "bg-red-300 hover:bg-red-400 cursor-pointer";
                else if (available)
                  color = "bg-green-200 hover:bg-green-300 cursor-pointer";

                return (
                  <div
                    key={day.date + time}
                    className={`border h-8 ${color}`}
                    onClick={
                      lesson || available
                        ? () =>
                            toast.success(
                              lesson
                                ? `Lesson with ${
                                    lesson.student
                                  } at ${formatMoscowTime(
                                    new Date(lesson.startTime)
                                  )}`
                                : `Available: ${slotDate.toLocaleString()}`
                            )
                        : undefined
                    }
                  ></div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
