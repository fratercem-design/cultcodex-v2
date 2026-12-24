/** The hidden cat page stays dark. */
export default function MeowLayout({ children }: { children: React.ReactNode }) {
  return <div className="night bg-void">{children}</div>;
}
