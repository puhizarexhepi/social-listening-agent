// app/layout.js
// The outer HTML shell shared by every page.
import "./globals.css";

export const metadata = {
  title: "Social Listening Agent",
  description: "Find public posts about life events and draft respectful, human-reviewed outreach messages.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
