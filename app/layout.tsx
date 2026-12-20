import "./globals.css";
export const metadata = {
  title: "Cat Adopt Delhi • Cat Rescue & Adoption",
  description:
    "Meet rescue cats in Delhi, apply to adopt or foster, and support independent cat rescue with Shivam.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
