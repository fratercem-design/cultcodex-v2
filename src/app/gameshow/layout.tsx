/** The game show keeps the dark palette its artwork is drawn for. */
export default function GameShowLayout({ children }: { children: React.ReactNode }) {
  return <div className="night bg-void">{children}</div>;
}
