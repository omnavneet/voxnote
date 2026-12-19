import "@fontsource-variable/dm-sans/index.css";
import "./globals.css";

export const metadata = {
  title: "VoxNote | Study desk",
  description: "Keep class notes, plan your week and run focused study sessions.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
