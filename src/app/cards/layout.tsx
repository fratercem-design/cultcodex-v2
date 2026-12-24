/** Every card room is dark: the card art is drawn for a black ground. */
export default function CardsLayout({ children }: { children: React.ReactNode }) {
  return <div className="night bg-void">{children}</div>;
}
