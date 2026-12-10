import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
export const metadata = {
  title: "CoolSense • Simulator AC",
  description: "Simulasi kendali AC ruang kelas dan biaya energi.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
