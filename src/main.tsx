import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ApiError } from "@/lib/api";
import { TimetableScreen } from "@/screens/timetable/timetable-screen";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    // An answer from the server is final; only a lost connection is worth one more try.
    queries: { retry: (count, error) => count < 1 && !(error instanceof ApiError) },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <TimetableScreen />
    </QueryClientProvider>
  </StrictMode>,
);
