export const metadata = {
  title: "Machine Display Simulator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0c0c0c", fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
