import "./globals.css";
import { Workspace } from "./workspace";

export const metadata = {
  title: "Campus Check-In",
  description: "A little space to reflect on college life.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body><Workspace>{children}</Workspace></body></html>;
}
