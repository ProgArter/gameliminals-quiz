import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grand Line Quiz | One Piece Trivia Battle",
  description: "Set sail on the Grand Line! A real-time One Piece trivia quiz for 300+ pirates. Choose your Devil Fruit, battle through questions, and claim the title of Pirate King!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#0a0e1a" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
