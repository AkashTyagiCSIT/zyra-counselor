import { useEffect, useState } from "react";

export interface RealTimeNotification {
  id: string;
  message: string;
  timestamp: string;
}

export function useRealTime(studentId: string) {
  const [notifications, setNotifications] = useState<RealTimeNotification[]>([]);

  useEffect(() => {
    if (!studentId) return;

    const source = new EventSource(`/students/${studentId}/stream`);

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "notification") {
          const newNotif: RealTimeNotification = {
            id: Math.random().toString(36).substring(2, 9),
            message: data.message,
            timestamp: new Date().toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit"
            }),
          };
          setNotifications((prev) => [newNotif, ...prev].slice(0, 5));
        }
      } catch (err) {
        console.error("Error parsing real-time SSE stream:", err);
      }
    };

    return () => {
      source.close();
    };
  }, [studentId]);

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return { notifications, clearNotification };
}
